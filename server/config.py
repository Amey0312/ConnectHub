import os
from datetime import timedelta

basedir = os.path.abspath(os.path.dirname(__file__))

class Config:
    """Base configuration."""
    # Security: Change this in production!
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-this-in-prod'
    
    # Database: Default to SQLite for dev, but allow override for Prod (e.g., MySQL)
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'app.db')
    
    # Performance: Disable modification tracking to save memory
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT Configuration (for Authentication)
    # Token expires in 1 day for convenience, shorten this for higher security
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'jwt-secret-key-change-this'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=1)

    # Email Configuration (Required for Task 1: OTP) [cite: 10]
    # We use Gmail as an example, but this works with any SMTP provider
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    
    
    MAIL_USERNAME = os.environ.get('MAIL_USER') 
    MAIL_PASSWORD = os.environ.get('MAIL_KEY')
    
    
    MAIL_DEFAULT_SENDER = os.environ.get('MAIL_USER') 

class DevelopmentConfig(Config):
    """Configuration for local development."""
    DEBUG = True
    
class ProductionConfig(Config):
    """Configuration for production deployment."""
    DEBUG = False
   

class TestingConfig(Config):
    """Configuration for testing."""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:' # Use in-memory DB for fast tests

# Dictionary to easily map environment names to classes
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}

