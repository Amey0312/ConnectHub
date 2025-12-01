import os
import secrets
from flask import Blueprint, request, jsonify, current_app
from utils.extensions import db, mail
from models.db_models import User, Contact
from utils.utils import generate_otp, send_otp_email
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename

main_bp = Blueprint('auth', __name__)

# ==========================================
# HELPER: SAVE IMAGE
# ==========================================
def save_picture(form_picture):
    """
    Saves the uploaded image with a secure, random filename.
    Returns the new filename.
    """
    random_hex = secrets.token_hex(8)
    _, f_ext = os.path.splitext(form_picture.filename)
    picture_fn = random_hex + f_ext
    picture_path = os.path.join(current_app.config['UPLOAD_FOLDER'], picture_fn)
    
    # Save the file to the configured upload folder
    form_picture.save(picture_path)
    return picture_fn


# ==========================================
# AUTHENTICATION ROUTES
# ==========================================

@main_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Validation: Phone Number Unique
    if User.query.filter_by(phone_number=data['phone_number']).first():
        return jsonify({"error": "Phone number already registered"}), 400

    hashed_pw = generate_password_hash(data['password'])
    otp = generate_otp()

    new_user = User(
        name=data['name'],
        phone_number=data['phone_number'],
        email=data['email'],
        password_hash=hashed_pw,
        city=data.get('city'),
        country=data.get('country'),
        otp_code=otp,
        is_verified=False,
        profile_image='default.png' # Default avatar
    )

    db.session.add(new_user)
    db.session.commit()

    # Send OTP
    send_otp_email(data['email'], otp)
    
    return jsonify({"message": "Registration successful. Please verify OTP."}), 201

@main_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    data = request.get_json()
    user = User.query.filter_by(phone_number=data.get('phone_number')).first()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.otp_code == data.get('otp'):
        user.is_verified = True
        user.otp_code = None 
        db.session.commit()
        return jsonify({"message": "Account verified."}), 200
    
    return jsonify({"error": "Invalid OTP"}), 400

@main_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(phone_number=data.get('phone_number')).first()

    if not user or not check_password_hash(user.password_hash, data.get('password')):
        return jsonify({"error": "Invalid credentials"}), 401

    if not user.is_verified:
        return jsonify({"error": "Account not verified."}), 403

    access_token = create_access_token(identity=str(user.id))
    
    return jsonify({
        "message": "Login successful", 
        "access_token": access_token,
        "user": user.to_dict() # Includes profile_image URL
    }), 200


# ==========================================
# USER PROFILE MANAGEMENT
# ==========================================

@main_bp.route('/update-profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """
    Updates user info AND profile picture.
    Expects 'multipart/form-data'.
    """
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404

    # 1. Update Text Fields (From request.form)
    name = request.form.get('name')
    email = request.form.get('email')
    city = request.form.get('city')
    country = request.form.get('country')

    if name: user.name = name
    if email: user.email = email
    if city: user.city = city
    if country: user.country = country

    # 2. Update Profile Picture (From request.files)
    if 'profile_image' in request.files:
        file = request.files['profile_image']
        if file and file.filename != '':
            filename = save_picture(file)
            user.profile_image = filename

    db.session.commit()
    return jsonify({"message": "Profile updated successfully", "user": user.to_dict()}), 200


# ==========================================
# CONTACT MANAGEMENT ROUTES (CRUD)
# ==========================================

@main_bp.route('/contacts', methods=['POST'])
@jwt_required()
def add_contact():
    current_user_id = int(get_jwt_identity())
    data = request.get_json()

    new_contact = Contact(
        user_id=current_user_id,
        name=data['name'],
        phone_number=data['phone_number']
    )
    db.session.add(new_contact)
    db.session.commit()
    return jsonify({"message": "Contact added"}), 201

@main_bp.route('/contacts', methods=['GET'])
@jwt_required()
def get_contacts():
    """
    Fetches contacts and enriches them with Profile Images
    if the contact happens to be a registered user.
    """
    current_user_id = int(get_jwt_identity())
    contacts = Contact.query.filter_by(user_id=current_user_id).all()
    
    results = []
    for c in contacts:
        contact_data = c.to_dict()
        
        # INTELLIGENT LOOKUP: 
        # Check if this phone number belongs to a registered user
        registered_user = User.query.filter_by(phone_number=c.phone_number).first()
        
        if registered_user and registered_user.profile_image:
            # Construct full URL for the image
            image_url = f"http://localhost:5000/static/uploads/{registered_user.profile_image}"
            contact_data['profile_image'] = image_url
        else:
            # Fallback placeholder or None
            contact_data['profile_image'] = None
            
        results.append(contact_data)
    
    return jsonify(results), 200

@main_bp.route('/contacts/<int:contact_id>', methods=['PUT'])
@jwt_required()
def update_contact(contact_id):
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user_id).first()
    
    if not contact:
        return jsonify({"error": "Contact not found"}), 404
        
    if 'name' in data: contact.name = data['name']
    if 'phone_number' in data: contact.phone_number = data['phone_number']
    
    db.session.commit()
    return jsonify({"message": "Contact updated"}), 200

@main_bp.route('/contacts/<int:contact_id>', methods=['DELETE'])
@jwt_required()
def delete_contact(contact_id):
    current_user_id = int(get_jwt_identity())
    
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user_id).first()
    
    if not contact:
        return jsonify({"error": "Contact not found"}), 404
        
    db.session.delete(contact)
    db.session.commit()
    return jsonify({"message": "Contact deleted"}), 200