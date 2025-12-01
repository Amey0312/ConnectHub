from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail

# Initialize plugins (unbound)
db = SQLAlchemy()
mail = Mail()