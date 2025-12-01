import random
import string
from flask_mail import Message
from flask import current_app
from utils.extensions import mail

def generate_otp(length=6):
    """
    Generates a secure numeric OTP of a given length.
    """
    # Use secrets module (Python 3.6+) for cryptographically strong random numbers
    # fallback to random if needed, but secrets is preferred for auth
    try:
        import secrets
        digits = string.digits
        return ''.join(secrets.choice(digits) for i in range(length))
    except ImportError:
        return ''.join(random.choices(string.digits, k=length))

def send_otp_email(to_email, otp):
    """
    Sends the OTP to the user's email address.
    Returns True if successful, False otherwise.
    """
    subject = "Verify your Global Directory Account"
    
    # Simple plain text body. For production, you might want HTML templates.
    body = f"""
    Hello,

    Thank you for registering. Please use the following One-Time Password (OTP) 
    to verify your account:

    {otp}

    This code is valid for 10 minutes.

    Regards,
    Global Directory Team
    """

    msg = Message(
        subject=subject,
        recipients=[to_email],
        body=body,
        # sender is pulled from MAIL_DEFAULT_SENDER in config.py
    )

    try:
        # Check if we are in a request context (required for sending)
        if current_app:
            mail.send(msg)
        return True
    except Exception as e:
        # Log the error in a real production app
        print(f"Error sending email: {e}")
        return False