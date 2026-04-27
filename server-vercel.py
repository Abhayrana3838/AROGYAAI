import os
import sys
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv
import json
from datetime import datetime, timedelta

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "change-this-secret")

# Database configuration for Vercel
database_url = os.getenv("DATABASE_URL", "sqlite:///calorieapp.db")
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

app.config["SQLALCHEMY_DATABASE_URI"] = database_url
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# For Vercel serverless, we need to handle database initialization differently
is_vercel = os.getenv("VERCEL") == "1"

# Initialize extensions
db = SQLAlchemy(app)
migrate = Migrate(app, db)
login_manager = LoginManager(app)
login_manager.login_view = "login"

# Models (simplified for Vercel)
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128))
    profile = db.relationship('Profile', backref='user', uselist=False)

class Profile(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    name = db.Column(db.String(100))
    age = db.Column(db.Integer)
    sex = db.Column(db.String(10))
    height_cm = db.Column(db.Float)
    weight_kg = db.Column(db.Float)
    activity_level = db.Column(db.String(20), default='moderate')

class MealLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    total_calories = db.Column(db.Float, default=0.0)
    protein_g = db.Column(db.Float, default=0.0)
    fat_g = db.Column(db.Float, default=0.0)
    carbs_g = db.Column(db.Float, default=0.0)
    meal_type = db.Column(db.String(50))

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Initialize database for Vercel serverless environment
def init_db_if_needed():
    if is_vercel:
        with app.app_context():
            try:
                db.create_all()
                print("✅ Database initialized for Vercel")
            except Exception as e:
                print(f"❌ Database initialization error: {e}")

# Initialize database on first request
@app.before_request
def before_request():
    if is_vercel and not hasattr(app, '_db_initialized'):
        init_db_if_needed()
        app._db_initialized = True

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        
        user = User.query.filter_by(email=email).first()
        if user and check_password_hash(user.password_hash, password):
            login_user(user)
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid email or password')
    
    return render_template('login.html')

@app.route('/dashboard')
@login_required
def dashboard():
    # Get today's meals
    today = datetime.utcnow().date()
    today_logs = MealLog.query.filter(
        MealLog.user_id == current_user.id,
        MealLog.timestamp >= datetime.combine(today, datetime.min.time()),
        MealLog.timestamp < datetime.combine(today + timedelta(days=1), datetime.min.time())
    ).all()
    
    # Calculate totals
    today_total = sum(log.total_calories or 0 for log in today_logs)
    today_protein = sum(log.protein_g or 0 for log in today_logs)
    today_carbs = sum(log.carbs_g or 0 for log in today_logs)
    today_fat = sum(log.fat_g or 0 for log in today_logs)
    
    # Calculate macro targets (simplified)
    macro_targets = {"protein_g": 150, "carbs_g": 250, "fat_g": 65}
    
    return render_template('dashboard.html', 
                         logs=today_logs,
                         today_total=round(today_total),
                         today_protein=round(today_protein),
                         today_carbs=round(today_carbs),
                         today_fat=round(today_fat),
                         macro_targets=macro_targets)

@app.route('/rag_chat')
@login_required
def rag_chat():
    return render_template('rag_chat.html')

@app.route('/food_logging')
@login_required
def food_logging_page():
    return render_template('food_logging.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

# Simple API endpoint for testing
@app.route('/api/health')
def health_check():
    return jsonify({"status": "healthy", "timestamp": datetime.utcnow().isoformat()})

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5002)
