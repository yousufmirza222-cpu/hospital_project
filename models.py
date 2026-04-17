from werkzeug.security import generate_password_hash
from database import db_session

def init_db():
    print("Creating HealthCore tables...")
    with db_session() as conn:

        # 1. Users Table (login info for all roles)
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'patient',
                created_at TEXT DEFAULT (datetime('now'))
            )
        ''')

        # 2. Patients Table (patient profile info)
        conn.execute('''
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                dob TEXT,
                age INTEGER,
                gender TEXT,
                blood_group TEXT,
                phone TEXT,
                address TEXT,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        ''')

        # 3. Doctors Table (doctor profile info)
        conn.execute('''
            CREATE TABLE IF NOT EXISTS doctors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                specialty TEXT NOT NULL DEFAULT 'General',
                phone TEXT,
                available TEXT DEFAULT 'Yes',
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        ''')

        # 4. Appointments Table
        conn.execute('''
            CREATE TABLE IF NOT EXISTS appointments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL,
                doctor_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                status TEXT DEFAULT 'Scheduled',
                notes TEXT,
                FOREIGN KEY(patient_id) REFERENCES patients(id),
                FOREIGN KEY(doctor_id) REFERENCES doctors(id)
            )
        ''')

        # 5. Medical Records Table
        conn.execute('''
            CREATE TABLE IF NOT EXISTS records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL,
                doctor_id INTEGER NOT NULL,
                diagnosis TEXT NOT NULL,
                prescription TEXT,
                notes TEXT,
                date TEXT DEFAULT (datetime('now')),
                FOREIGN KEY(patient_id) REFERENCES patients(id),
                FOREIGN KEY(doctor_id) REFERENCES doctors(id)
            )
        ''')

    print("Tables created successfully!")


def seed_db():
    print("Adding test data...")
    with db_session() as conn:

        # Check if users already exist
        cur = conn.execute('SELECT COUNT(*) as count FROM users')
        if cur.fetchone()['count'] > 0:
            print("Data already exists. Skipping seed.")
            return

        # --- Create Test Users ---
        admin_hash = generate_password_hash('admin123')
        doctor_hash = generate_password_hash('doctor123')
        patient_hash = generate_password_hash('patient123')

        # Admin
        conn.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ("Admin User", "admin@healthcore.com", admin_hash, "admin")
        )

        # Doctor
        doctor_user_id = conn.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ("Dr. Sarah Ahmed", "doctor@healthcore.com", doctor_hash, "doctor")
        ).lastrowid

        # Patient
        patient_user_id = conn.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ("Ali Khan", "patient@healthcore.com", patient_hash, "patient")
        ).lastrowid

        # --- Create Doctor Profile ---
        doctor_id = conn.execute(
            'INSERT INTO doctors (user_id, specialty, phone) VALUES (?, ?, ?)',
            (doctor_user_id, "Cardiology", "0300-1234567")
        ).lastrowid

        # --- Create Patient Profile ---
        patient_id = conn.execute(
            'INSERT INTO patients (user_id, dob, age, gender, blood_group, phone) VALUES (?, ?, ?, ?, ?, ?)',
            (patient_user_id, "1995-05-15", 29, "Male", "B+", "0301-9876543")
        ).lastrowid

        # --- Create Test Appointment ---
        conn.execute(
            'INSERT INTO appointments (patient_id, doctor_id, date, time, status) VALUES (?, ?, ?, ?, ?)',
            (patient_id, doctor_id, "2026-04-20", "10:00 AM", "Scheduled")
        )

        # --- Create Test Medical Record ---
        conn.execute(
            'INSERT INTO records (patient_id, doctor_id, diagnosis, prescription, notes) VALUES (?, ?, ?, ?, ?)',
            (patient_id, doctor_id, "Hypertension", "Amlodipine 5mg daily", "Follow up in 2 weeks")
        )

    print("Test data added successfully!")


if __name__ == '__main__':
    init_db()
    seed_db()