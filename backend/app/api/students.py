from flask import Blueprint, request, jsonify
from ..db import get_db  # Updated to match courses.py
from ..auth import admin_required, jwt_required, get_jwt_identity
import pyodbc
import logging
from datetime import datetime
from app.config import Config
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
import base64
from email.mime.text import MIMEText
import os.path

bp = Blueprint('students', __name__)

# Configure logging to match courses.py
logging.basicConfig(level=logging.DEBUG)

# Gmail API setup
SCOPES = ['https://www.googleapis.com/auth/gmail.send']
# Use the absolute path you provided
CREDENTIALS_FILE = r'C:\Users\AFH-J\OneDrive\Desktop\University\FALL2425\SENIOR PROJECT\PMU\backend\app\api\client_secret_170212784773-2bt00bknjs78beofl5oo3uf59h0f5ne4.apps.googleusercontent.com.json'
TOKEN_FILE = r'C:\Users\AFH-J\OneDrive\Desktop\University\FALL2425\SENIOR PROJECT\PMU\backend\app\api\token.json'  # Store token in the same directory

def get_gmail_service():
    creds = None
    if os.path.exists(TOKEN_FILE):
        creds = Credentials.from_authorized_user_file(TOKEN_FILE, SCOPES)
    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(CREDENTIALS_FILE, SCOPES)
        creds = flow.run_local_server(port=0)
        with open(TOKEN_FILE, 'w') as token:
            token.write(creds.to_json())
    return build('gmail', 'v1', credentials=creds)


def send_email(service, to, subject, message_text):
    message = MIMEText(message_text)
    message['to'] = to
    message['from'] = 'wajid342.msrsw@gmail.com'
    message['subject'] = subject
    raw = base64.urlsafe_b64encode(message.as_bytes()).decode()
    body = {'raw': raw}
    try:
        message = service.users().messages().send(userId='me', body=body).execute()
        print(f"Email sent successfully: {message['id']}")
        return message
    except HttpError as error:
        print(f"Error sending email: {error}")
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
        print("SQL Result:", result)

        if result is None:
            return jsonify({"status": "error", "error": "Stored procedure returned no data"}), 500

        # Extract StudentId, Password, and Email from the result
        student_id = result.StudentId if hasattr(result, 'StudentId') else None
        password = result.Password if hasattr(result, 'Password') else None
        email = result.Email if hasattr(result, 'Email') else data['email']

        print("Extracted Student ID:", student_id)
        print("Generated Password:", password)

        if not student_id:
            return jsonify({"status": "error", "error": "Failed to retrieve Student ID"}), 500
        
        if not password:
            return jsonify({"status": "error", "error": "Failed to retrieve generated password"}), 500

        db.commit()
        cursor.close()

        # Send email notification with the password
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

# Test email functionality
if __name__ == "__main__":
    service = get_gmail_service()
    send_email(service, "test@example.com", "Test Email", "This is a test email from Gmail API.")

    