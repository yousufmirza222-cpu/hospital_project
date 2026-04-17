from flask import Flask, redirect, url_for, Blueprint, render_template, request, session, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from database import query_db, insert_db
from models import init_db, seed_db

app = Flask(__name__)
app.secret_key = 'healthcore-dev-secret'

# Initialize database on startup
with app.app_context():
    init_db()
    seed_db()

# Blueprints
auth_bp = Blueprint('auth', __name__)
patient_bp = Blueprint('patient', __name__, url_prefix='/patient')
doctor_bp = Blueprint('doctor', __name__, url_prefix='/doctor')
admin_bp = Blueprint('admin', __name__, url_prefix='/admin')
shared_bp = Blueprint('shared', __name__)

# --- AUTH ROUTES ---
@auth_bp.route('/')
def index():
    return redirect(url_for('auth.login'))

@auth_bp.route('/login')
def login():
    return render_template('auth/login.html', hide_chrome=True)

@auth_bp.route('/login', methods=['POST'])
def login_post():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = query_db('SELECT * FROM users WHERE email = ?', (email,), one=True)

    if user and check_password_hash(user['password_hash'], password):
        session['user_id'] = user['id']
        session['user_name'] = user['name']
        session['user_role'] = user['role']

        role_routes = {
            'patient': '/patient/dashboard',
            'doctor': '/doctor/dashboard',
            'admin': '/admin/dashboard'
        }
        return jsonify({
            'success': True, 
            'redirect': role_routes[user['role']],
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'role': user['role']
            }
        })

    return jsonify({'success': False, 'message': 'Invalid email or password'})

@auth_bp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('auth.login'))

@auth_bp.route('/register')
def register():
    return render_template('auth/register.html', hide_chrome=True)

@auth_bp.route('/register', methods=['POST'])
def register_post():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'patient')
    dob = data.get('dob')
    age = data.get('age')
    gender = data.get('gender')
    specialty = data.get('specialty', 'General')

    # Check if email already exists
    existing = query_db('SELECT id FROM users WHERE email = ?', (email,), one=True)
    if existing:
        return jsonify({'success': False, 'message': 'Email already registered'})

    # Hash password and save user
    hashed = generate_password_hash(password)
    user_id = insert_db(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        (name, email, hashed, role)
    )

    # Save role specific profile
    if role == 'patient':
        insert_db(
            'INSERT INTO patients (user_id, dob, age, gender) VALUES (?, ?, ?, ?)',
            (user_id, dob, age, gender)
        )
    elif role == 'doctor':
        insert_db(
            'INSERT INTO doctors (user_id, specialty) VALUES (?, ?)',
            (user_id, specialty)
        )

    return jsonify({'success': True, 'message': 'Registration successful!'})

# --- PATIENT ROUTES ---
@patient_bp.route('/dashboard')
def dashboard():
    return render_template('patient/dashboard.html')

@patient_bp.route('/records')
def records():
    return render_template('patient/records.html')

@patient_bp.route('/appointments')
def appointments():
    return render_template('patient/appointments.html')

@patient_bp.route('/profile')
def profile():
    return render_template('patient/profile.html')

# --- DOCTOR ROUTES ---
@doctor_bp.route('/dashboard')
def dashboard():
    return render_template('doctor/dashboard.html')

@doctor_bp.route('/patients')
def patients():
    return render_template('doctor/patients.html')

@doctor_bp.route('/appointments')
def appointments():
    return render_template('doctor/appointments.html')

@doctor_bp.route('/records/<patient_id>')
def records(patient_id):
    return render_template('doctor/records.html', patient_id=patient_id)

# --- ADMIN ROUTES ---
@admin_bp.route('/dashboard')
def dashboard():
    return render_template('admin/dashboard.html')

@admin_bp.route('/users')
def users():
    return render_template('admin/users.html')

@admin_bp.route('/settings')
def settings():
    return render_template('admin/settings.html')

# --- SHARED ROUTES ---
@shared_bp.route('/analytics')
def analytics():
    return render_template('shared/analytics.html')

@shared_bp.route('/notifications')
def notifications():
    return render_template('shared/notifications.html')

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(patient_bp)
app.register_blueprint(doctor_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(shared_bp)

if __name__ == '__main__':
    app.run(debug=True)