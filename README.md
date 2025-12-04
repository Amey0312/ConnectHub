# ConnectHub
A simple but precise contact management platform

A full-stack global phone directory application featuring secure authentication, personal contact management, and a crowdsourced spam detection system.

Built as a production-grade assignment for Spinnaker Corporate Advisors.

🚀 Features

1. Authentication & Security

Secure Registration: User verification via Email OTP (One-Time Password) is mandatory before login.

JWT Authorization: Secure session management using JSON Web Tokens.

Password Hashing: Passwords are encrypted using werkzeug.security.

2. Global Database & Search

Unified Search: Search for users by Name or Phone Number across the entire registered user base and personal contacts.

Smart Sorting: Search results prioritize names starting with the query over names containing the query.

Privacy-First: User email addresses are hidden by default and only revealed if the searching user is in the target person's contact list.

3. Spam Detection Algorithm

Crowdsourced Voting: Users can mark/unmark numbers as spam.

Normalization: The system aggregates votes based on the unique phone number, ignoring different names saved by different users.

Real-time Scoring:

Safe (Green): 0 Reports.

Warning (Yellow): 1-10 Reports.

High Risk (Red): 10+ Reports.

4. Personal Contact Management

Private Address Book: Users can add, edit, and delete personal contacts visible only to them.

Smart Enrichment: If a personal contact is also a registered user, their profile picture and global spam status are automatically linked.

🛠️ Tech Stack

Backend (Server)

Framework: Flask (Python)

Database: SQLite (SQLAlchemy ORM)

Authentication: Flask-JWT-Extended

Email Service: Flask-Mail (SMTP)

Image Handling: Werkzeug Utils

Frontend (Client)

Framework: React.js

Styling: Tailwind CSS

Routing: React Router DOM

HTTP Client: Axios

UI Components: Custom Sliders, Modals, and Responsive Cards.

⚙️ Installation & Setup

Follow these steps to run the project locally.

Prerequisites

Node.js & npm

Python 3.8+

Git

1. Clone the Repository

git clone [https://github.com/Amey0312/ConnectHub](https://github.com/Amey0312/ConnectHub)
cd ConnectHub


2. Backend Setup

Navigate to the server directory and set up the environment.

cd server

# Create virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# Create virtual environment (Mac/Linux)
# python3 -m venv venv
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt


Configuration:
Open config.py (or create a .env file) and ensure your Email/SMTP credentials are set up for OTP sending.
Note: If using Gmail, use an "App Password", not your login password.

# In config.py
MAIL_USERNAME = 'your-email@gmail.com'
MAIL_PASSWORD = 'your-app-password'


Run the Server:

# Initialize DB and start server
python app.py


The backend will run on http://localhost:5000

3. Frontend Setup

Open a new terminal, navigate to the frontend directory.

cd frontend

# Install dependencies
npm install

# Start React Dev Server
npm start


The frontend will launch on http://localhost:3000

🧪 Usage Guide

Register: Sign up with a valid email. Check your inbox (or console logs in dev mode) for the OTP.

Verify: Enter the OTP to activate your account.

Login: Use your phone number and password.

Dashboard:

Search: Type in the global search bar to find people.

Add Contact: Click "+ Add New" to save a private contact.

Edit Profile: Click your avatar in the sidebar to update your bio or upload a photo.

Spam Reporting: Search for a number, click the result, and use the "Mark as Spam" button to cast your vote.

📂 Project Structure

global-directory-app/
├── server/                 # Flask Backend
│   ├── routes/             # API Endpoints (Auth, Data)
│   ├── static/uploads/     # User Profile Images
│   ├── app.py              # Entry Point
│   ├── models.py           # Database Schema
│   └── requirements.txt    # Python Dependencies
│
└── frontend/               # React Frontend
    ├── src/
    │   ├── components/     # Reusable UI (Sidebar, Slider)
    │   ├── pages/          # Dashboard, Login, Details
    │   └── services/       # API Integration
    └── package.json        # JS Dependencies


🤝 Contributing

Fork the repository.

Create your feature branch (git checkout -b feature/AmazingFeature).

Commit your changes (`git commit -m 'Add