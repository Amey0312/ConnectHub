from flask import Blueprint, request, jsonify
from utils.extensions import db
from models.db_models import User, Contact, SpamReport
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_

data_bp = Blueprint('data', __name__)

# ==========================================
# HELPER: SPAM ALGORITHM
# ==========================================
def calculate_spam_score(phone_number):
    """
    Algorithm to calculate Spam Likelihood.
    Logic: Aggregates all 'votes' against a specific phone number 
    from the global community.
    """
    # 1. Count unique reports for this number
    report_count = SpamReport.query.filter_by(phone_number=phone_number).count()
    
    # 2. Determine a 'Status' for UI display
    status = "Safe"
    if report_count > 10:
        status = "High Risk"
    elif report_count > 0:
        status = "Warning"
        
    return {
        "score": report_count,
        "status": status
    }

# ==========================================
# ROUTE 1: TOGGLE SPAM VOTE (Mark/Unmark)
# ==========================================
@data_bp.route('/mark-spam', methods=['POST'])
@jwt_required()
def toggle_spam_vote():
    """
    Allows a user to Vote (Mark) or Retract Vote (Unmark) for a number.
    Updates the global spam score dynamically.
    """
    current_user_id = get_jwt_identity()
    data = request.get_json()
    phone = data.get('phone_number')

    if not phone:
        return jsonify({"error": "Phone number is required"}), 400

    # Check if this user has ALREADY voted for this number
    existing_report = SpamReport.query.filter_by(
        reporter_id=current_user_id, 
        phone_number=phone
    ).first()

    if existing_report:
        # User is retracting their vote (Unmarking)
        db.session.delete(existing_report)
        action = "unmarked"
    else:
        # User is casting a new vote (Marking)
        new_report = SpamReport(reporter_id=current_user_id, phone_number=phone)
        db.session.add(new_report)
        action = "marked"

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error"}), 500
    
    # Return the new calculated score immediately for real-time UI update
    new_stats = calculate_spam_score(phone)
    
    return jsonify({
        "message": f"Number {action} as spam", 
        "action": action,
        "new_stats": new_stats
    }), 200

# ==========================================
# ROUTE 2: GLOBAL SEARCH
# ==========================================
@data_bp.route('/search', methods=['GET'])
@jwt_required()
def search_global():
    """
    Search by Name or Phone in the Global Database.
    Requirements:
    1. Sort order: Names starting with query first, then containing it.
    2. Display Name, Phone, and Spam Likelihood.
    """
    query_str = request.args.get('query', '').strip()
    search_type = request.args.get('type', 'name') # 'name' or 'phone'

    if not query_str:
        return jsonify([])

    raw_results = []

    # --- SEARCH LOGIC ---
    if search_type == 'name':
        # 1. Search in Registered Users
        users = User.query.filter(User.name.ilike(f"%{query_str}%")).all()
        # 2. Search in Personal Contacts (Global view)
        contacts = Contact.query.filter(Contact.name.ilike(f"%{query_str}%")).all()
        
        # Merge results
        for u in users:
            raw_results.append({'name': u.name, 'phone_number': u.phone_number, 'source': 'Registered User'})
        for c in contacts:
            raw_results.append({'name': c.name, 'phone_number': c.phone_number, 'source': 'Contact Book'})

    else: # Search by Phone
        # Requirement: "There can be multiple names for a particular phone number"
        users = User.query.filter(User.phone_number.ilike(f"%{query_str}%")).all()
        contacts = Contact.query.filter(Contact.phone_number.ilike(f"%{query_str}%")).all()
        
        for u in users:
            raw_results.append({'name': u.name, 'phone_number': u.phone_number, 'source': 'Registered User'})
        for c in contacts:
            raw_results.append({'name': c.name, 'phone_number': c.phone_number, 'source': 'Contact Book'})

    # --- PROCESSING & SORTING ---
    processed_results = []
    seen_entries = set() # To avoid exact duplicates if needed

    for item in raw_results:
        # Create a unique key to prevent exact duplicates in display if desired
        # (Optional, but good for UI cleanliness)
        key = f"{item['name']}-{item['phone_number']}"
        if key in seen_entries:
            continue
        seen_entries.add(key)

        # Calculate Spam Score per result
        spam_stats = calculate_spam_score(item['phone_number'])
        
        entry = {
            "name": item['name'],
            "phone_number": item['phone_number'],
            "spam_likelihood": spam_stats['score'], # The integer count
            "source": item['source']
        }
        processed_results.append(entry)

    # SORTING ALGORITHM:
    # 1. Matches starting with query (True/False) -> True comes first (False in negation)
    # 2. Alphabetical by Name
    processed_results.sort(key=lambda x: (
        not x['name'].lower().startswith(query_str.lower()), 
        x['name']
    ))

    return jsonify(processed_results), 200

# ==========================================
# ROUTE 3: PERSON DETAILS (Privacy)
# ==========================================
@data_bp.route('/person/<phone_number>', methods=['GET'])
@jwt_required()
def get_person_details(phone_number):
    """
    Get details of a specific person.
    Privacy Requirement: Show email ONLY if searcher is in the person's contact list.
    """
    current_user_id = int(get_jwt_identity())
    
    # 1. Run the Spam Algorithm
    spam_stats = calculate_spam_score(phone_number)
    
    # 2. Check if the CURRENT user has voted (for button state)
    user_has_voted = SpamReport.query.filter_by(
        reporter_id=current_user_id, 
        phone_number=phone_number
    ).first() is not None

    # 3. Fetch Person Details (Checking Registered Users first)
    target_user = User.query.filter_by(phone_number=phone_number).first()
    
    response_data = {
        "name": "",
        "phone_number": phone_number,
        "spam_score": spam_stats['score'],     
        "spam_status": spam_stats['status'],   
        "user_voted": user_has_voted,          
        "email": None, # Hidden by default
    }

    if target_user:
        response_data['name'] = target_user.name
        
        # --- PRIVACY ALGORITHM ---
        # Requirement: "The person's email is only displayed if... the user who is searching is in the person's contact list."
        
        # We need the searcher's phone number to check the target's contact book.
        current_user_obj = User.query.get(current_user_id)
        
        if current_user_obj:
            # Look inside 'target_user's' contacts for 'current_user's' phone number
            is_trusted = Contact.query.filter_by(
                user_id=target_user.id, 
                phone_number=current_user_obj.phone_number
            ).first()
            
            if is_trusted:
                response_data['email'] = target_user.email
    else:
        # If not a registered user, find their name from the Contacts table
        # We pick the first one found (as per aggregating logic)
        contact_entry = Contact.query.filter_by(phone_number=phone_number).first()
        if contact_entry:
            response_data['name'] = contact_entry.name

    return jsonify(response_data), 200