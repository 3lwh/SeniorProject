from flask import Blueprint, request, jsonify
from ..db import get_db  # Updated to match courses.py
from ..auth import admin_required, jwt_required, get_jwt_identity
import pyodbc
import logging
from datetime import datetime
from app.config import Config
import base64
from email.mime.text import MIMEText
import os.path

bp = Blueprint('students', __name__)

# Configure logging to match courses.py
logging.basicConfig(level=logging.DEBUG)

# --- Optional Gmail API welcome e-mail -------------------------------------
# Configure GMAIL_CREDENTIALS_FILE / GMAIL_TOKEN_FILE / MAIL_SENDER in .env to enable.
# When not configured, student creation still works and the e-mail is skipped.
SCOPES = ['https://www.googleapis.com/auth/gmail.send']


def email_enabled():
    return bool(Config.GMAIL_CREDENTIALS_FILE and os.path.exists(Config.GMAIL_CREDENTIALS_FILE))


def get_gmail_service():
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = None
    if os.path.exists(Config.GMAIL_TOKEN_FILE):
        creds = Credentials.from_authorized_user_file(Config.GMAIL_TOKEN_FILE, SCOPES)
    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(Config.GMAIL_CREDENTIALS_FILE, SCOPES)
        creds = flow.run_local_server(port=0)
        with open(Config.GMAIL_TOKEN_FILE, 'w') as token:
            token.write(creds.to_json())
    return build('gmail', 'v1', credentials=creds)


def send_email(service, to, subject, message_text):
    from googleapiclient.errors import HttpError

    message = MIMEText(message_text)
    message['to'] = to
    if Config.MAIL_SENDER:
        message['from'] = Config.MAIL_SENDER
    message['subject'] = subject
    raw = base64.urlsafe_b64encode(message.as_bytes()).decode()
    try:
        sent = service.users().messages().send(userId='me', body={'raw': raw}).execute()
        logging.info("Welcome e-mail sent: %s", sent['id'])
        return sent
    except HttpError as error:
        logging.error("Error sending email: %s", error)
        return None


@bp.route('/students', methods=['GET'])
@jwt_required
def get_students():
    print("GET /students endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        cursor.execute("EXEC sp_GetAllStudents")
        students = cursor.fetchall()
        
        student_list = []
        for student in students:
            # Handle EnrollmentDate as a string
            enrollment_date = student.EnrollmentDate
            if enrollment_date and isinstance(enrollment_date, str):
                enrollment_date = datetime.strptime(enrollment_date, '%Y-%m-%d').strftime('%Y-%m-%d')
            else:
                enrollment_date = None if not enrollment_date else enrollment_date.strftime('%Y-%m-%d')
            
            student_list.append({
                'studentId': student.StudentID,
                'firstName': student.FirstName,
                'lastName': student.LastName,
                'email': student.Email,
                'phoneNumber': student.PhoneNumber,
                'department': student.Department,
                'major': student.Major,
                'enrollmentDate': enrollment_date,
                'status': student.Status,
                'semester': student.Semester  # Added Semester
            })
        
        print("Returning students:", student_list)
        return jsonify({"status": "success", "data": student_list}), 200
    except Exception as e:
        print(f"Error in get_students: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500

@bp.route('/students/<int:student_id>', methods=['GET'])
@jwt_required
def get_student(student_id):
    print(f"GET /students/{student_id} endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        cursor.execute("EXEC sp_GetStudentByID @StudentID=?", student_id)
        student = cursor.fetchone()
        
        if student:
            student_data = {
                'studentId': student.StudentID,
                'firstName': student.FirstName,
                'lastName': student.LastName,
                'email': student.Email,
                'phoneNumber': student.PhoneNumber,
                'department': student.Department,
                'major': student.Major,
                'enrollmentDate': student.EnrollmentDate.strftime('%Y-%m-%d') if student.EnrollmentDate else None,
                'status': student.Status,
                'semester': student.Semester  # Added Semester
            }
            print("Returning student:", student_data)
            return jsonify({"status": "success", "data": student_data, "message": "Student retrieved successfully"}), 200
        return jsonify({"status": "error", "message": "Student not found"}), 404
    except Exception as e:
        print(f"Error in get_student: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500

@bp.route('/students', methods=['POST'])
@admin_required
def add_student():
    print("POST /students endpoint called")
    print(f"Headers: {request.headers}")
    print(f"Data: {request.get_json()}")

    try:
        data = request.get_json()
        required_fields = ['firstName', 'lastName', 'email', 'phoneNumber', 'department', 'major', 'enrollmentDate', 'status']
        for field in required_fields:
            if field not in data:
                return jsonify({"status": "error", "error": f"Missing required field: {field}"}), 400

        db = get_db()
        cursor = db.cursor()

        # Execute stored procedure to add the student
        cursor.execute("""
            EXEC sp_AddStudent 
            @FirstName=?, @LastName=?, @Email=?, @PhoneNumber=?,
            @Department=?, @Major=?, @EnrollmentDate=?, @Status=?, @Semester=?
        """, (
            data['firstName'], data['lastName'], data['email'],
            data['phoneNumber'], data['department'], data['major'],
            data['enrollmentDate'], data['status'], data.get('semester')
        ))

        # Fetch the result (StudentId, Password, Email)
        result = cursor.fetchone()

        if result is None:
            return jsonify({"status": "error", "error": "Stored procedure returned no data"}), 500

        # Extract StudentId, Password, and Email from the result
        student_id = result.StudentId if hasattr(result, 'StudentId') else None
        password = result.Password if hasattr(result, 'Password') else None
        email = result.Email if hasattr(result, 'Email') else data['email']


        if not student_id:
            return jsonify({"status": "error", "error": "Failed to retrieve Student ID"}), 500
        
        if not password:
            return jsonify({"status": "error", "error": "Failed to retrieve generated password"}), 500

        db.commit()
        cursor.close()

        # Optionally e-mail the new student their credentials
        if email_enabled():
            gmail_service = get_gmail_service()
            email_subject = "Welcome to the University!"
            email_body = (
                f"Dear {data['firstName']} {data['lastName']},\n\n"
                f"You have been successfully enrolled!\n"
                f"Student ID: {student_id}\n"
                f"Email: {data['email']}\n"
                f"Password: {password}\n"
                f"Department: {data['department']}\n"
                f"Major: {data['major']}\n"
                f"Enrollment Date: {data['enrollmentDate']}\n"
                f"Status: {data['status']}\n\n"
                f"Please log in with your email and password to access your account.\n"
                f"Welcome aboard!"
            )
            send_email(gmail_service, data['email'], email_subject, email_body)

        return jsonify({"status": "success", "message": "Student added successfully", "studentId": student_id}), 201

    except Exception as e:
        print(f"Error in add_student: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500

@bp.route('/students/<int:student_id>', methods=['PUT'])
@admin_required
def update_student(student_id):
    print(f"PUT /students/{student_id} endpoint called")
    try:
        data = request.get_json()
        required_fields = ['firstName', 'lastName', 'email', 'phoneNumber', 'department', 'major', 'enrollmentDate', 'status']
        for field in required_fields:
            if field not in data:
                return jsonify({"status": "error", "error": f"Missing required field: {field}"}), 400
        
        db = get_db()
        cursor = db.cursor()
        cursor.execute("""
            EXEC sp_UpdateStudent 
            @StudentID=?, @FirstName=?, @LastName=?, @Email=?,
            @PhoneNumber=?, @Department=?, @Major=?, @EnrollmentDate=?, @Status=?, @Semester=?
        """, (
            student_id, data['firstName'], data['lastName'],
            data['email'], data['phoneNumber'], data['department'],
            data['major'], data['enrollmentDate'], data['status'], data.get('semester')  # Semester is optional
        ))
        db.commit()
        cursor.close()
        return jsonify({"status": "success", "message": "Student updated successfully"}), 200
    except Exception as e:
        db.rollback()
        print(f"Error in update_student: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500

@bp.route('/students/<int:student_id>', methods=['DELETE'])
@admin_required
def delete_student(student_id):
    print(f"DELETE /students/{student_id} endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        cursor.execute("EXEC sp_DeleteStudent @StudentID=?", student_id)
        db.commit()
        cursor.close()
        return jsonify({"status": "success", "message": "Student deleted successfully"}), 200
    except Exception as e:
        db.rollback()
        print(f"Error in delete_student: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500

@bp.route('/students/registrations', methods=['GET'])
@jwt_required
def get_student_registrations():
    print("GET /students/registrations endpoint called")
    try:
        student_id = get_jwt_identity()
        db = get_db()
        cursor = db.cursor()
        cursor.execute("""
            SELECT c.*, r.Status as RegistrationStatus
            FROM Courses c
            INNER JOIN Registrations r ON c.CourseID = r.CourseID
            WHERE r.UserID = ?
        """, (student_id,))
        columns = [column[0] for column in cursor.description]
        courses = cursor.fetchall()
        cursor.close()
        
        course_list = [
            {
                'courseId': course.CourseID,
                'courseCode': course.CourseCode,
                'courseName': course.CourseName,
                'department': course.Department,
                'semester': course.Semester,
                'credits': course.Credits,
                'instructor': course.Instructor,
                'schedule': course.Schedule,
                'room': course.Room,
                'registrationStatus': course.RegistrationStatus
            } for course in courses
        ]
        print("Returning registered courses:", course_list)
        return jsonify({"status": "success", "data": course_list}), 200
    except Exception as e:
        print(f"Error in get_student_registrations: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
