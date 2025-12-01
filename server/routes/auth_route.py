from flask import Blueprint, request, jsonify
from utils.extensions import db
from models.db_models import User, Contact
from utils.utils import generate_otp, send_otp_email
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

main_bp = Blueprint('main', __name__)


# AUTHENTICATION ROUTES 


@main_bp.route('/register', methods=['POST'])
def register():
    """
    Step 1: Register a new user with Name, Phone, Email, etc. [cite: 9]
    Does not allow login until verified.
    """
    data = request.get_json()
    
    # Check if user already exists
    if User.query.filter_by(phone_number=data['phone_number']).first():
        return jsonify({"error": "Phone number already registered"}), 400

    # Securely hash the password
    hashed_pw = generate_password_hash(data['password'])
    
    # Generate OTP
    otp = generate_otp()

    new_user = User(
        name=data['name'],
        phone_number=data['phone_number'],
        email=data['email'],
        password_hash=hashed_pw,
        city=data.get('city'),
        country=data.get('country'),
        otp_code=otp,  # Store OTP temporarily
        is_verified=False
    )

    db.session.add(new_user)
    db.session.commit()

    # Send OTP via Email [cite: 10]
    email_sent = send_otp_email(data['email'], otp)
    
    if not email_sent:
        return jsonify({"message": "User registered, but failed to send OTP email."}), 500

    return jsonify({"message": "Registration successful. Please verify your OTP."}), 201


@main_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    """
    Step 2: Verify account using OTP sent to email. [cite: 10]
    Only after this can the user login. [cite: 11]
    """
    data = request.get_json()
    phone = data.get('phone_number')
    otp_input = data.get('otp')

    user = User.query.filter_by(phone_number=phone).first()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.otp_code == otp_input:
        user.is_verified = True
        user.otp_code = None  # Clear OTP after successful use for security
        db.session.commit()
        return jsonify({"message": "Account verified successfully."}), 200
    else:
        return jsonify({"error": "Invalid OTP"}), 400


@main_bp.route('/login', methods=['POST'])
def login():
    """
    Step 3: Login using Phone Number and Password.
    Returns a JWT token for authorization.
    """
    data = request.get_json()
    user = User.query.filter_by(phone_number=data.get('phone_number')).first()

    if not user or not check_password_hash(user.password_hash, data.get('password')):
        return jsonify({"error": "Invalid credentials"}), 401

    # Enforcement: Cannot login if not verified [cite: 11]
    if not user.is_verified:
        return jsonify({"error": "Account not verified. Please verify OTP first."}), 403

    # Generate JWT Token (Identity is user_id)
    access_token = create_access_token(identity=str(user.id))
    
    return jsonify({
        "message": "Login successful", 
        "access_token": access_token,
        "user": user.to_dict()
    }), 200


# ==========================================
# PERSONAL CONTACTS ROUTES (Task 1)
# ==========================================

@main_bp.route('/contacts', methods=['POST'])
@jwt_required()
def add_contact():
    """
    Add a personal contact (Name, Phone). 
    Logged-in user can add contacts that may or may not be registered. [cite: 13, 15]
    """
    current_user_id = get_jwt_identity()
    data = request.get_json()

    new_contact = Contact(
        user_id=current_user_id,
        name=data['name'],
        phone_number=data['phone_number']
    )

    db.session.add(new_contact)
    db.session.commit()

    return jsonify({"message": "Contact added successfully"}), 201


@main_bp.route('/contacts', methods=['GET'])
@jwt_required()
def get_contacts():
    """
    Get personal contacts list.
    Privacy: User sees ONLY their own contacts. 
    """
    current_user_id = get_jwt_identity()
    
    # Filter strictly by the logged-in user's ID
    contacts = Contact.query.filter_by(user_id=current_user_id).all()
    
    return jsonify([c.to_dict() for c in contacts]), 200

@main_bp.route('/contacts/<int:contact_id>', methods=['PUT'])
@jwt_required()
def update_contact(contact_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    # 1. Database Query: Find the contact that matches the ID AND belongs to the logged-in user
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user_id).first()
    
    if not contact:
        return jsonify({"error": "Contact not found or access denied"}), 404
        
    # 2. Update fields if they exist in the request
    if 'name' in data:
        contact.name = data['name']
    if 'phone_number' in data:
        contact.phone_number = data['phone_number']
    
    # 3. Commit changes to Database
    try:
        db.session.commit()
        return jsonify({"message": "Contact updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error"}), 500


# ==========================================
# DELETE CONTACT (DELETE)
# ==========================================
@main_bp.route('/contacts/<int:contact_id>', methods=['DELETE'])
@jwt_required()
def delete_contact(contact_id):
    current_user_id = get_jwt_identity()
    
    # 1. Database Query: Find the contact to ensure ownership
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user_id).first()
    
    if not contact:
        return jsonify({"error": "Contact not found or access denied"}), 404
        
    # 2. Delete from Database
    try:
        db.session.delete(contact)
        db.session.commit()
        return jsonify({"message": "Contact deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error"}), 500