from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from utils.extensions import db
# db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    # Phone number is the unique identifier for login [cite: 9]
    phone_number = db.Column(db.String(20), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    city = db.Column(db.String(100))
    country = db.Column(db.String(100))
    otp_code = db.Column(db.String(6), nullable=True) # Temporary storage for OTP
    # User cannot login until this is True [cite: 11]
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    profile_image = db.Column(db.String(120), nullable=True, default='default.png')
    # Relationships
    contacts = db.relationship('Contact', backref='owner', lazy=True)
    spam_reports = db.relationship('SpamReport', backref='reporter', lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "phone_number": self.phone_number,
            "email": self.email,
            "city": self.city,
            "country": self.country,
            "profile_image": f"http://localhost:5000/static/uploads/{self.profile_image}" if self.profile_image else None
        }

class Contact(db.Model):
    __tablename__ = 'contacts'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    phone_number = db.Column(db.String(20), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "phone_number": self.phone_number
        }

class SpamReport(db.Model):
    __tablename__ = 'spam_reports'
    
    id = db.Column(db.Integer, primary_key=True)
    reporter_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    # The number being reported (can be a random number) [cite: 21]
    phone_number = db.Column(db.String(20), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Prevent duplicate reports from the same user for the same number
    __table_args__ = (db.UniqueConstraint('reporter_id', 'phone_number', name='_user_spam_uc'),)