import os
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

# config
from config import config

from utils.extensions import db, mail
# routes
from routes.auth_route import main_bp
from routes.data_routes import data_bp

def create_app(config_name='default'):
    """
    Application Factory Pattern for production readiness.
    """
    app = Flask(__name__)

    # 1. Load Configuration
    # We load the config based on the FLASK_ENV environment variable, 
    # defaulting to 'development' (which uses the 'default' key in config.py)
    env_name = os.getenv('FLASK_CONFIG', 'default')
    app.config.from_object(config[env_name])

    # 2. Initialize Extensions
    # CORS allows the React frontend to communicate with this API
    CORS(app) 
    
    # Initialize Database and Mail from extensions.py
    db.init_app(app)
    mail.init_app(app)
    
    # Initialize JWT Manager for handling Authentication tokens
    jwt = JWTManager(app)

    # CONFIG FOR UPLOADS
    UPLOAD_FOLDER = os.path.join(app.root_path, 'static/uploads')
    os.makedirs(UPLOAD_FOLDER, exist_ok=True) # Create folder if not exists
    app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
    
    # 3. Register Blueprints
    # This connects the routes defined in routes.py to the main app
    app.register_blueprint(main_bp)
    app.register_blueprint(data_bp)

    # 4. Create Database Tables
    # This checks models.py and creates tables if they don't exist yet
    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    # Run the application
    app = create_app()
    app.run(debug=True)