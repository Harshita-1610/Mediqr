# ============================================================
# MediQR - Flask Backend
# Member 2: Backend + API Development
# Member 3: Oracle Database
# ============================================================


# ============================================================
# 1. IMPORT REQUIRED LIBRARIES
# ============================================================

from flask import Flask, request, jsonify, send_from_directory
import oracledb
from flask_cors import CORS
from db import get_connection
import os


# ============================================================
# 2. CREATE FLASK APPLICATION
# ============================================================

app = Flask(__name__)

# Allows frontend JavaScript to communicate with Flask
CORS(app)


# ============================================================
# 3. FRONTEND FOLDER LOCATION
# ============================================================

# Project structure:
#
# MeDiqr/
#   ├── backend/
#   │     └── app.py
#   │
#   └── frontend/
#         ├── login.html
#         ├── register.html
#         ├── login.css
#         ├── register.css
#         ├── login.js
#         ├── register.js
#         └── images...
#

FRONTEND_FOLDER = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "frontend"
)
print("FRONTEND FOLDER:", FRONTEND_FOLDER)

# ============================================================
# 4. HOME PAGE
# ============================================================

# When we open:
#
# http://127.0.0.1:5000/
#
# Flask displays login.html.

@app.route("/")
def home():

    return send_from_directory(
        FRONTEND_FOLDER,
        "login.html"
    )

@app.route("/login.html")
def login_page():
    return send_from_directory(FRONTEND_FOLDER, "login.html")
# ============================================================
# 5. SERVE FRONTEND FILES
# ============================================================

# This allows Flask to serve:
#
# HTML
# CSS
# JavaScript
# Images
#
# from the frontend folder.

@app.route("/<path:filename>")
def frontend_files(filename):

    return send_from_directory(
        FRONTEND_FOLDER,
        filename
    )


# ============================================================
# 6. LOGIN API
# ============================================================

# Frontend sends:
#
# POST /api/login
#
# Example:
#
# {
#     "email": "patient@gmail.com",
#     "password": "123456",
#     "role": "patient"
# }
#
# Currently this API does NOT check Oracle.
# It only receives the login information.
#
# Later:
#
# Flask → Oracle → Check email/password → Login


@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "No login data received"
        }), 400

    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    if not email or not password or not role:
        return jsonify({
            "success": False,
            "message": "Email, password and role are required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        # Patient login
        if role == "patient":

            cursor.execute("""
                SELECT patient_id, patient_code, patient_name,
                       email, password_hash
                FROM patients
                WHERE email = :email
            """, {
                "email": email
            })

            patient = cursor.fetchone()

            if not patient:
                return jsonify({
                    "success": False,
                    "message": "Patient not found"
                }), 401

            patient_id = patient[0]
            patient_code = patient[1]
            patient_name = patient[2]
            db_email = patient[3]
            db_password = patient[4]

            # Temporary password comparison
            if db_password != password:

                return jsonify({
                    "success": False,
                    "message": "Incorrect password"
                }), 401

            return jsonify({
                "success": True,
                "message": "Patient login successful",
                "role": "patient",
                "patient_id": patient_id,
                "patient_code": patient_code,
                "patient_name": patient_name,
                "email": db_email
            })

        # Doctor login
               # Doctor login
        elif role == "doctor":

            cursor.execute("""
                SELECT doctor_id, doctor_name, email, password_hash
                FROM doctors
                WHERE email = :email
            """, {
                "email": email
            })

            doctor = cursor.fetchone()

            if not doctor:
                return jsonify({
                    "success": False,
                    "message": "Doctor not found"
                }), 401

            doctor_id = doctor[0]
            doctor_name = doctor[1]
            db_email = doctor[2]
            db_password = doctor[3]

            if db_password != password:
                return jsonify({
                    "success": False,
                    "message": "Incorrect password"
                }), 401

            return jsonify({
                "success": True,
                "message": "Doctor login successful",
                "role": "doctor",
                "doctor_id": doctor_id,
                "doctor_name": doctor_name,
                "email": db_email
            })

        else:

            return jsonify({
                "success": False,
                "message": "Invalid role"
            }), 400

    except Exception as e:

        print("LOGIN ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Login failed",
            "error": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()
# ============================================================
# 7. PATIENT REGISTRATION API
# ============================================================

# Frontend sends:
#
# POST /api/register
#
# The registration page sends patient information here.
#
# Currently we only RECEIVE the data.
#
# We are NOT saving it into Oracle yet.
#
# Member 3 will handle Oracle database integration.


@app.route("/api/register", methods=["POST"])
def register():

    # Get JSON data from frontend
    data = request.get_json()

    # Check whether data was received

    if not data:

        return jsonify({
            "success": False,
            "message": "No registration data received"
        }), 400

    # Get registration fields

    full_name = data.get("full_name")
    date_of_birth = data.get("date_of_birth")
    gender = data.get("gender")
    blood_group = data.get("blood_group")
    mobile = data.get("mobile")
    email = data.get("email")
    password = data.get("password")
    height = data.get("height")
    weight = data.get("weight")
    allergies = data.get("allergies")
    emergency_name = data.get("emergency_name")
    emergency_phone = data.get("emergency_phone")
    address = data.get("address")


    # ========================================================
    # PRINT DATA FOR TESTING
    # ========================================================

    print("================================")
    print("REGISTRATION REQUEST RECEIVED")

    print("Name:", full_name)
    print("Date of Birth:", date_of_birth)
    print("Gender:", gender)
    print("Blood Group:", blood_group)
    print("Mobile:", mobile)
    print("Email:", email)
    print("Height:", height)
    print("Weight:", weight)
    print("Allergies:", allergies)
    print("Emergency Name:", emergency_name)
    print("Emergency Phone:", emergency_phone)
    print("Address:", address)

    print("================================")


    # ========================================================
    # CHECK REQUIRED FIELDS
    # ========================================================

    if not full_name or not email or not password:

        return jsonify({
            "success": False,
            "message": "Full name, email and password are required"
        }), 400


    # ========================================================
    # TEMPORARY RESPONSE
    # ========================================================

    # IMPORTANT:
    #
    # We are NOT saving data into Oracle yet.
    #
    # Later:
    #
    # Frontend
    #     ↓
    # /api/register
    #     ↓
    # Flask
    #     ↓
    # Oracle Database
    #     ↓
    # Patient table
    #
    # Member 3 will provide the Oracle database details.

    return jsonify({

        "success": True,

        "message": "Registration request received successfully"

    })


# ============================================================
# 8. PATIENT PROFILE API
# ============================================================

# GET /api/profile
#
# Currently this returns sample data.
#
# Later the information will come from Oracle.


@app.route("/api/profile", methods=["GET"])
def profile():

    patient_code = request.args.get("patient_code")

    if not patient_code:
        return jsonify({
            "success": False,
            "message": "Patient code is required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                patient_code,
                patient_name,
                status,
                date_of_birth,
                gender,
                phone,
                email,
                blood_group,
                height,
                weight,
                allergy,
                existing_disease,
                emergency_contact_name,
                emergency_contact_relation,
                emergency_contact_phone,
                state,
                city,
                address
            FROM patients
            WHERE patient_code = :patient_code
        """, {
            "patient_code": patient_code
        })

        row = cursor.fetchone()

        if not row:
            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404

        patient = {
            "name": row[1],
            "patient_id": row[0],
            "status": row[2],
            "date_of_birth": row[3].strftime("%d/%m/%Y") if row[3] else "--",
            "gender": row[4] or "--",
            "phone": row[5] or "--",
            "email": row[6] or "--",
            "blood_group": row[7] or "--",
            "height": f"{row[8]} cm" if row[8] is not None else "--",
            "weight": f"{row[9]} kg" if row[9] is not None else "--",
            "allergies": row[10] or "None",
            "chronic_disease": row[11] or "None",
            "emergency_name": row[12] or "--",
            "emergency_relation": row[13] or "--",
            "emergency_phone": row[14] or "--",
            "state": row[15] or "--",
            "city": row[16] or "--",
            "address": row[17] or "--"
        }

        return jsonify({
            "success": True,
            "patient": patient
        })

    except Exception as e:

        print("PROFILE API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to fetch profile",
            "error": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()

@app.route("/api/update-profile", methods=["PUT"])
def update_profile():

    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "No profile data received"
        }), 400

    patient_code = data.get("patient_code")

    if not patient_code:
        return jsonify({
            "success": False,
            "message": "Patient code is required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE patients
            SET
                patient_name = :patient_name,
                phone = :phone,
                email = :email,
                height = :height,
                weight = :weight,
                allergy = :allergy,
                address = :address
            WHERE patient_code = :patient_code
        """, {
            "patient_name": data.get("name"),
            "phone": data.get("phone"),
            "email": data.get("email"),
            "height": data.get("height"),
            "weight": data.get("weight"),
            "allergy": data.get("allergies"),
            "address": data.get("address"),
            "patient_code": patient_code
        })

        if cursor.rowcount == 0:
            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Profile updated successfully"
        })

    except Exception as e:

        if conn:
            conn.rollback()

        print("UPDATE PROFILE ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to update profile",
            "error": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()



@app.route("/api/change-password", methods=["PUT"])
def change_password():
    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "Password data is required"
        }), 400

    patient_code = data.get("patient_code")
    current_password = data.get("current_password")
    new_password = data.get("new_password")

    if not patient_code or not current_password or not new_password:
        return jsonify({
            "success": False,
            "message": "All fields are required"
        }), 400

    if len(new_password) < 8:
        return jsonify({
            "success": False,
            "message": "New password must contain at least 8 characters"
        }), 400

    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT password_hash
            FROM patients
            WHERE patient_code = :patient_code
        """, {"patient_code": patient_code})

        row = cursor.fetchone()

        if not row:
            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404

        # Existing login currently compares the stored value directly.
        if row[0] != current_password:
            return jsonify({
                "success": False,
                "message": "Current password is incorrect"
            }), 400

        cursor.execute("""
            UPDATE patients
            SET password_hash = :new_password
            WHERE patient_code = :patient_code
        """, {
            "new_password": new_password,
            "patient_code": patient_code
        })

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Password changed successfully"
        })

    except Exception as e:
        if conn:
            conn.rollback()

        print("CHANGE PASSWORD ERROR:", e)

        return jsonify({
            "success": False,
            "message": "Unable to change password"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

# ============================================================
# 10. HEALTH CHECK API
# ============================================================

# This API checks whether Flask backend is running.
#
# Open:
#
# http://127.0.0.1:5000/api/health
#
# Expected response:
#
# {
#     "success": true,
#     "message": "MediQR backend is running"
# }



# Medical History API
@app.route("/api/medical-history", methods=["GET"])
def medical_history():
    patient_code = request.args.get("patient_code")

    if not patient_code:
        return jsonify({
            "success": False,
            "message": "patient_code is required"
        }), 400

    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                mr.record_id,
                TO_CHAR(mr.record_date, 'DD Mon YYYY'),
                mr.diagnosis,
                mr.treatment,
                d.doctor_name,
                d.specialization,
                d.hospital_name,
                rep.report_name,
                pr.prescription_id,
                p.patient_name
            FROM medical_records mr
            JOIN patients p
                ON mr.patient_id = p.patient_id
            LEFT JOIN doctors d
                ON mr.doctor_id = d.doctor_id
            LEFT JOIN medical_reports rep
                ON mr.record_id = rep.record_id
            LEFT JOIN prescriptions pr
                ON mr.record_id = pr.record_id
            WHERE p.patient_code = :patient_code
            ORDER BY mr.record_date DESC, mr.record_id DESC
        """, {
            "patient_code": patient_code
        })

        rows = cursor.fetchall()

        records = []

        for row in rows:
            records.append({
                "record_id": row[0],
                "date": row[1],
                "diagnosis": row[2],
                "treatment": row[3],
                "doctor_name": row[4],
                "specialization": row[5],
                "hospital_name": row[6],
                "report": row[7],
                "prescription": row[8]
            })

        patient_name = None

        if rows:
            patient_name = rows[0][9]

        return jsonify({
            "success": True,
            "patient_code": patient_code,
            "patient_name": patient_name,
            "count": len(records),
            "records": records
        })

    except Exception as e:
        print("MEDICAL HISTORY API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to fetch medical history",
            "error": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({

        "success": True,

        "message": "MediQR backend is running"

    })














@app.route("/api/dashboard-stats", methods=["GET"])
def dashboard_stats():
    conn = None
    cursor = None

    try:
        patient_code = request.args.get("patient_code")

        if not patient_code:
            return jsonify({
                "success": False,
                "message": "Patient code is required."
            }), 400

        conn = get_connection()
        cursor = conn.cursor()

        # Find patient
        cursor.execute("""
            SELECT patient_id
            FROM patients
            WHERE UPPER(TRIM(patient_code)) = UPPER(TRIM(:patient_code))
              AND UPPER(TRIM(status)) = 'ACTIVE'
        """, {"patient_code": patient_code})

        patient = cursor.fetchone()

        if not patient:
            return jsonify({
                "success": False,
                "message": "Patient not found."
            }), 404

        patient_id = patient[0]

        # Total active patients
        cursor.execute("""
            SELECT COUNT(*)
            FROM patients
            WHERE UPPER(TRIM(status)) = 'ACTIVE'
        """)

        total_patients = cursor.fetchone()[0]

        # Total visits
        cursor.execute("""
            SELECT COUNT(*)
            FROM medical_records
            WHERE patient_id = :patient_id
        """, {"patient_id": patient_id})

        total_visits = cursor.fetchone()[0]

        # Total prescriptions
        cursor.execute("""
            SELECT COUNT(*)
            FROM prescriptions
            WHERE patient_id = :patient_id
        """, {"patient_id": patient_id})

        total_prescriptions = cursor.fetchone()[0]

        # Total medicines
        cursor.execute("""
            SELECT COUNT(*)
            FROM prescription_medicines pm
            JOIN prescriptions p
              ON p.prescription_id = pm.prescription_id
            WHERE p.patient_id = :patient_id
        """, {"patient_id": patient_id})

        total_medicines = cursor.fetchone()[0]

        # Total medical records
        cursor.execute("""
            SELECT COUNT(*)
            FROM medical_records
            WHERE patient_id = :patient_id
        """, {"patient_id": patient_id})

        total_records = cursor.fetchone()[0]

        # Total medical reports
        cursor.execute("""
            SELECT COUNT(*)
            FROM medical_reports
            WHERE patient_id = :patient_id
        """, {"patient_id": patient_id})

        total_reports = cursor.fetchone()[0]

        # Medical timeline
        cursor.execute("""
            SELECT record_date, diagnosis, treatment
            FROM medical_records
            WHERE patient_id = :patient_id
            ORDER BY record_date DESC
        """, {"patient_id": patient_id})

        records = cursor.fetchall()
        medical_records = []

        for record in records:
            record_date = (
                record[0].strftime("%d %b %Y")
                if record[0] else "Date unavailable"
            )

            diagnosis = record[1] or "No diagnosis"
            treatment = record[2] or "No treatment details"

            medical_records.append(
                f"{record_date} - {diagnosis} - {treatment}"
            )

        # Project demonstration score.
        # This measures record completeness, NOT actual health.
        score = 0

        if total_records > 0:
            score += 50

        if total_reports > 0:
            score += 25

        if total_prescriptions > 0:
            score += 25

        # Return dashboard statistics
        return jsonify({
            "success": True,
            "total_patients": total_patients,
            "total_visits": total_visits,
            "total_prescriptions": total_prescriptions,
            "total_medicines": total_medicines,
            "total_records": total_records,
            "total_reports": total_reports,
            "medical_records": medical_records,
            "health_score": score
        }), 200

    except Exception as e:
        print("DASHBOARD STATS ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Unable to fetch dashboard statistics."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()

@app.route("/api/recent-reports", methods=["GET"])
def recent_reports():
    conn = None
    cursor = None

    try:
        patient_code = request.args.get("patient_code")

        if not patient_code:
            return jsonify({
                "success": False,
                "message": "Patient code is required."
            }), 400

        conn = get_connection()
        cursor = conn.cursor()

        # Find patient ID
        cursor.execute("""
            SELECT patient_id
            FROM patients
            WHERE UPPER(TRIM(patient_code)) = UPPER(TRIM(:patient_code))
              AND UPPER(TRIM(status)) = 'ACTIVE'
        """, {"patient_code": patient_code})

        patient = cursor.fetchone()

        if not patient:
            return jsonify({
                "success": False,
                "message": "Patient not found."
            }), 404

        patient_id = patient[0]

        # Fetch recent medical reports and their status
        cursor.execute("""
            SELECT
                mr.report_date,
                mr.report_name,
                d.doctor_name,
                mr.status
            FROM medical_reports mr
            LEFT JOIN medical_records rec
                ON mr.record_id = rec.record_id
            LEFT JOIN doctors d
                ON rec.doctor_id = d.doctor_id
            WHERE mr.patient_id = :patient_id
            ORDER BY mr.report_date DESC
        """, {"patient_id": patient_id})

        rows = cursor.fetchall()
        reports = []

        for row in rows:
            reports.append({
                "date": row[0].strftime("%d %b %Y") if row[0] else "Date unavailable",
                "report_name": row[1] or "Unnamed report",
                "doctor_name": row[2] or "Not available",
                "status": row[3] or "Pending"
            })

        return jsonify({
            "success": True,
            "reports": reports
        }), 200

    except Exception as e:
        print("RECENT REPORTS API ERROR:", e)

        return jsonify({
            "success": False,
            "message": "Unable to fetch recent reports."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()
#=====================================
# 11. START FLASK SERVER
# ============================================================



# ============================================================
# QR CODE API
# ============================================================

@app.route("/api/qr", methods=["GET"])
def get_qr():

    patient_code = request.args.get("patient_code")

    if not patient_code:
        return jsonify({
            "success": False,
            "message": "Patient code is required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        # ----------------------------------------------------
        # 1. Get patient ID
        # ----------------------------------------------------

        cursor.execute("""
            SELECT patient_id
            FROM patients
            WHERE patient_code = :patient_code
        """, {
            "patient_code": patient_code
        })

        patient = cursor.fetchone()

        if not patient:
            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404

        patient_id = patient[0]

        # ----------------------------------------------------
        # 2. Check whether QR already exists
        # ----------------------------------------------------

        cursor.execute("""
            SELECT
                qr_id,
                qr_data,
                generated_at,
                status
            FROM qr_codes
            WHERE patient_id = :patient_id
        """, {
            "patient_id": patient_id
        })

        qr = cursor.fetchone()

        # ----------------------------------------------------
        # 3. If QR does not exist, create it
        # ----------------------------------------------------

        if not qr:

            qr_data = patient_code

            cursor.execute("""
                INSERT INTO qr_codes (
                    patient_id,
                    qr_data,
                    status
                )
                VALUES (
                    :patient_id,
                    :qr_data,
                    'Active'
                )
            """, {
                "patient_id": patient_id,
                "qr_data": qr_data
            })

            conn.commit()

            # Get newly created QR
            cursor.execute("""
                SELECT
                    qr_id,
                    qr_data,
                    generated_at,
                    status
                FROM qr_codes
                WHERE patient_id = :patient_id
            """, {
                "patient_id": patient_id
            })

            qr = cursor.fetchone()

        # ----------------------------------------------------
        # 4. Return QR information
        # ----------------------------------------------------

        return jsonify({
            "success": True,
            "qr": {
                "qr_id": qr[0],
                "qr_data": qr[1],
                "generated_at": (
                    qr[2].strftime("%d/%m/%Y")
                    if qr[2]
                    else "--"
                ),
                "status": qr[3]
            }
        })

    except Exception as e:

        if conn:
            conn.rollback()

        print("QR API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to generate QR",
            "error": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()








# ============================================================
# SCAN QR - GET PATIENT INFORMATION
# ============================================================

@app.route("/api/scan-qr", methods=["GET"])
def scan_qr():

    qr_data = request.args.get("qr_data")

    if not qr_data:
        return jsonify({
            "success": False,
            "message": "QR data is required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        # ----------------------------------------------------
        # 1. Find patient using QR data
        # ----------------------------------------------------

        cursor.execute("""
            SELECT
                p.patient_id,
                p.patient_code,
                p.patient_name,
                p.date_of_birth,
                p.gender,
                p.blood_group,
                p.phone,
                p.email,
                p.height,
                p.weight,
                p.allergy,
                p.existing_disease,
                p.emergency_contact_name,
                p.emergency_contact_phone,
                p.address,
                p.city,
                p.state,
                p.status
            FROM patients p
            JOIN qr_codes q
                ON p.patient_id = q.patient_id
            WHERE q.qr_data = :qr_data
              AND q.status = 'Active'
        """, {
            "qr_data": qr_data
        })

        patient = cursor.fetchone()

        if not patient:

            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404


        # ----------------------------------------------------
        # 2. Return patient information
        # ----------------------------------------------------

        return jsonify({

            "success": True,

            "patient": {

                "patient_id": patient[0],
                "patient_code": patient[1],
                "name": patient[2],

                "date_of_birth":
                    patient[3].strftime("%d/%m/%Y")
                    if patient[3] else None,

                "gender": patient[4],
                "blood_group": patient[5],
                "phone": patient[6],
                "email": patient[7],

                "height": patient[8],
                "weight": patient[9],

                "allergy": patient[10],
                "existing_disease": patient[11],

                "emergency_name": patient[12],
                "emergency_phone": patient[13],

                "address": patient[14],
                "city": patient[15],
                "state": patient[16],

                "status": patient[17]
            }

        })


    except Exception as e:

        print("SCAN QR API ERROR:")
        print(e)

        return jsonify({

            "success": False,
            "message": "Failed to scan QR",

            "error": str(e)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()

            


# ============================================================
# DOCTOR DASHBOARD - GET ALL PATIENTS
# ============================================================

@app.route("/api/doctor/patients", methods=["GET"])
def get_doctor_patients():

    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
    patient_id,
    patient_code,
    patient_name,
    date_of_birth,
    gender,
    phone,
    email,
    blood_group,
    status
FROM patients
WHERE UPPER(TRIM(status)) = 'ACTIVE'
ORDER BY created_at DESC
        """)

        rows = cursor.fetchall()

        patients_list = []

        for row in rows:

            age = None

            if row[3]:
                from datetime import date

                today = date.today()
                dob = row[3].date() if hasattr(row[3], "date") else row[3]

                age = (
                    today.year - dob.year
                    - ((today.month, today.day) < (dob.month, dob.day))
                )

            patients_list.append({
                "id": row[1],
                "patient_id": row[0],
                "patient_code": row[1],
                "name": row[2],
                "age": age if age is not None else "--",
                "gender": row[4] or "--",
                "phone": row[5] or "--",
                "email": row[6] or "--",
                "blood_group": row[7] or "--",
                "status": row[8] or "--"
            })

        return jsonify({
            "success": True,
            "count": len(patients_list),
            "patients": patients_list
        })

    except Exception as e:

        print("DOCTOR PATIENTS API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to fetch patients",
            "error": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()




@app.route("/api/doctor/patients/<patient_code>", methods=["DELETE"])
def delete_doctor_patient(patient_code):

    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT patient_id, status
            FROM patients
            WHERE UPPER(TRIM(patient_code)) = UPPER(:patient_code)
        """, {
            "patient_code": patient_code.strip()
        })

        patient = cursor.fetchone()

        if not patient:
            return jsonify({
                "success": False,
                "message": "Patient not found."
            }), 404

        if str(patient[1] or "").strip().upper() == "INACTIVE":
            return jsonify({
                "success": False,
                "message": "Patient is already inactive."
            }), 400

        cursor.execute("""
    UPDATE patients
    SET status = 'Inactive'
    WHERE patient_id = :patient_id
""", {"patient_id": patient[0]})

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Patient removed successfully."
        }), 200

    except Exception as e:
        if conn:
            conn.rollback()

        print("DELETE PATIENT ERROR:", e)

        return jsonify({
            "success": False,
            "message": "Unable to remove patient."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()






@app.route("/api/doctor/patients", methods=["POST"])
def add_doctor_patient():

    conn = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        patient_code = str(
            data.get("patient_code", "")
        ).strip()

        if not patient_code:
            return jsonify({
                "success": False,
                "message": "Please enter a valid Patient Code."
            }), 400

        conn = get_connection()
        cursor = conn.cursor()

        # Check whether the patient has a registered account.
        cursor.execute("""
            SELECT
                patient_id,
                patient_code,
                patient_name,
                password_hash,
                status
            FROM patients
            WHERE UPPER(TRIM(patient_code)) = UPPER(:patient_code)
        """, {
            "patient_code": patient_code
        })

        patient = cursor.fetchone()

        # Reject patients who do not exist.
        if not patient:
            return jsonify({
                "success": False,
                "message": "Invalid or unavailable patient."
            }), 404

        patient_id = patient[0]
        registered_patient_code = patient[1]
        patient_name = patient[2]
        password_hash = patient[3]
        status = patient[4]

        # Reject patients who have not completed registration.
        if not password_hash or not str(password_hash).strip():
            return jsonify({
                "success": False,
                "message": "Invalid or unavailable patient. The patient account is not registered."
            }), 403

        # Only active patient accounts are allowed.
        if not status or status.strip().upper() != "ACTIVE":
            return jsonify({
                "success": False,
                "message": "Invalid or unavailable patient. The patient account is inactive."
            }), 403

        # The patient already exists in the database.
        # Do not insert a duplicate patient record.
        return jsonify({
            "success": True,
            "message": "Registered patient verified successfully.",
            "patient": {
                "patient_id": patient_id,
                "patient_code": registered_patient_code,
                "patient_name": patient_name
            }
        }), 200

    except Exception as e:

        print("ADD PATIENT API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Unable to verify patient. Please try again."
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()




@app.route("/api/prescriptions", methods=["POST"])
def save_prescription():

    data = request.get_json(silent=True) or {}

    patient_code = data.get("patient_code")
    doctor_id = data.get("doctor_id")
    medicines = data.get("medicines")
    doctor_notes = data.get("doctor_notes", "")

    if (
        not patient_code
        or not isinstance(medicines, list)
        or not medicines
    ):
        return jsonify({
            "success": False,
            "message": "Patient code and medicines are required"
        }), 400

    try:
        doctor_id = int(doctor_id)
    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "A valid doctor ID is required"
        }), 400

    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT patient_id
            FROM patients
            WHERE patient_code = :patient_code
        """, {"patient_code": patient_code})

        patient = cursor.fetchone()

        if not patient:
            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404

        cursor.execute("""
            SELECT doctor_id
            FROM doctors
            WHERE doctor_id = :doctor_id
        """, {"doctor_id": doctor_id})

        if not cursor.fetchone():
            return jsonify({
                "success": False,
                "message": "Doctor not found"
            }), 404

        prescription_id_var = cursor.var(oracledb.NUMBER)

        cursor.execute("""
            INSERT INTO prescriptions (
                patient_id,
                doctor_id,
                doctor_notes
            )
            VALUES (
                :patient_id,
                :doctor_id,
                :doctor_notes
            )
            RETURNING prescription_id INTO :prescription_id
        """, {
            "patient_id": patient[0],
            "doctor_id": doctor_id,
            "doctor_notes": doctor_notes or None,
            "prescription_id": prescription_id_var
        })

        prescription_id = int(
            prescription_id_var.getvalue()[0]
        )

        for medicine in medicines:

            if not isinstance(medicine, dict):
                raise ValueError("Invalid medicine data")

            medicine_name = medicine.get("medicine_name")
            dosage = medicine.get("dosage")
            duration = medicine.get("duration")

            if not medicine_name or not dosage or not duration:
                raise ValueError(
                    "Medicine name, dosage, and duration are required"
                )

            cursor.execute("""
                INSERT INTO prescription_medicines (
                    prescription_id,
                    medicine_name,
                    dosage,
                    morning,
                    afternoon,
                    night,
                    duration,
                    instruction
                )
                VALUES (
                    :prescription_id,
                    :medicine_name,
                    :dosage,
                    :morning,
                    :afternoon,
                    :night,
                    :duration,
                    :instruction
                )
            """, {
                "prescription_id": prescription_id,
                "medicine_name": medicine_name,
                "dosage": dosage,
                "morning": int(medicine.get("morning", 0)),
                "afternoon": int(medicine.get("afternoon", 0)),
                "night": int(medicine.get("night", 0)),
                "duration": duration,
                "instruction": medicine.get("instruction") or None
            })

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Prescription saved successfully",
            "prescription_id": prescription_id
        }), 201

    except Exception as e:

        if conn:
            conn.rollback()

        print("SAVE PRESCRIPTION API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to save prescription"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()


            
@app.route("/api/prescriptions", methods=["GET"])
def get_prescriptions():

    patient_code = request.args.get("patient_code")

    if not patient_code:
        return jsonify({
            "success": False,
            "message": "Patient code is required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        # Get patient ID
        cursor.execute("""
            SELECT patient_id
            FROM patients
            WHERE patient_code = :patient_code
        """, {
            "patient_code": patient_code
        })

        patient = cursor.fetchone()

        if not patient:
            return jsonify({
                "success": False,
                "message": "Patient not found"
            }), 404

        patient_id = patient[0]

        # Get prescriptions
        cursor.execute("""
            SELECT
                p.prescription_id,
                p.prescription_date,
                p.status,
                p.doctor_notes,
                d.doctor_name,
                d.hospital_name
            FROM prescriptions p
            JOIN doctors d
                ON p.doctor_id = d.doctor_id
            WHERE p.patient_id = :patient_id
            ORDER BY p.prescription_date DESC
        """, {
            "patient_id": patient_id
        })

        prescription_rows = cursor.fetchall()

        prescriptions = []

        for row in prescription_rows:

            prescription_id = row[0]

            # Get medicines for this prescription
            cursor.execute("""
                SELECT
                    medicine_name,
                    dosage,
                    morning,
                    afternoon,
                    night,
                    duration,
                    instruction
                FROM prescription_medicines
                WHERE prescription_id = :prescription_id
            """, {
                "prescription_id": prescription_id
            })

            medicine_rows = cursor.fetchall()

            medicines = []

            for medicine in medicine_rows:

                medicines.append({
                    "medicine_name": medicine[0],
                    "dosage": medicine[1],
                    "morning": medicine[2],
                    "afternoon": medicine[3],
                    "night": medicine[4],
                    "duration": medicine[5],
                    "instruction": medicine[6]
                })

            prescriptions.append({
                "prescription_id": prescription_id,
                "date": row[1].strftime("%d/%m/%Y") if row[1] else "--",
                "status": row[2],
                "doctor_notes": row[3] or "--",
                "doctor_name": row[4],
                "hospital_name": row[5] or "--",
                "medicines": medicines
            })

        return jsonify({
            "success": True,
            "prescriptions": prescriptions
        })

    except Exception as e:

        print("PRESCRIPTION API ERROR:")
        print(e)

        return jsonify({
            "success": False,
            "message": "Failed to fetch prescriptions",
            "error": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


if __name__ == "__main__":

   app.run(
    host="0.0.0.0",
    port=5000,
    debug=True
)