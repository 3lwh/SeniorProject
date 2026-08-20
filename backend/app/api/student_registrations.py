from flask import Blueprint, jsonify, request
from ..db import get_db
from ..auth import jwt_required
import pyodbc
from datetime import datetime
import logging

bp = Blueprint('student_registrations', __name__)

# Configure logging
logging.basicConfig(level=logging.DEBUG)

@bp.route('/student-registrations', methods=['GET'])
@jwt_required
def get_student_registrations():
    print("GET /student-registrations endpoint called")
    db = None
    cursor = None
    try:
        # For a GET request, get student_id from query parameters instead of JSON body
        student_id = request.args.get('studentId')
        
        if not student_id:
            return jsonify({"status": "error", "error": "Student ID is required"}), 400

        db = get_db()
        cursor = db.cursor()
        
        # Execute the stored procedure with the student ID
        cursor.execute("EXEC [dbo].[sp_GetStudentRegistrations] @StudentID = ?", (student_id,))
        registrations = cursor.fetchall()

        if not registrations:
            return jsonify({"status": "success", "data": [], "message": "No registrations found for this student"}), 200

        registration_list = []
        for reg in registrations:
            # Handle RegisteredAt as a string or datetime
            registered_at = reg.RegisteredAt
            if registered_at and isinstance(registered_at, str):
                registered_at = datetime.strptime(registered_at, '%Y-%m-%d %H:%M:%S').strftime('%Y-%m-%d %H:%M:%S')
            else:
                registered_at = None if not registered_at else registered_at.strftime('%Y-%m-%d %H:%M:%S')
            
            # Handle droptill (DATE type, no time component)
            droptill = reg.droptill
            if droptill and isinstance(droptill, str):
                droptill = datetime.strptime(droptill, '%Y-%m-%d').strftime('%Y-%m-%d')
            else:
                droptill = None if not droptill else droptill.strftime('%Y-%m-%d')

            registration_list.append({
                'studentId': reg.StudentID,
                'studentname': reg.StudentName,
                'courseId': reg.CourseID,
                'courseCode': reg.CourseCode,
                'courseName': reg.CourseName,
                'department': reg.Department,
                'semester': reg.Semester,
                'credits': reg.Credits,
                'instructor': reg.Instructor,
                'schedule': reg.Schedule,
                'room': reg.Room,
                'registrationStatus': reg.RegistrationStatus,
                'registeredAt': registered_at,
                'droptill': droptill
            })

        print("Returning student registrations:", registration_list)
        return jsonify({"status": "success", "data": registration_list}), 200

    except pyodbc.Error as e:
        error_msg = f"Database error: {str(e)}"
        print(error_msg)
        return jsonify({"status": "error", "error": error_msg}), 500
    except Exception as e:
        print(f"Error in get_student_registrations: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
    
@bp.route('/student-registrations/drop', methods=['POST'])
@jwt_required
def drop_student_registration():
    db = None
    cursor = None
    try:
        data = request.get_json()
        student_id = data.get('studentId')
        course_id = data.get('courseId')
        course_code = data.get('courseCode')

        print(f"Dropping course - StudentID: {student_id}, CourseID: {course_id}, CourseCode: {course_code}")

        if not student_id or not course_id:
            return jsonify({"status": "error", "error": "Student ID and Course ID are required"}), 400

        db = get_db()
        cursor = db.cursor()
        cursor.execute("""
            UPDATE [dbo].[automatic_registration]
            SET Status = 'Dropped', droppedat = GETDATE()
            WHERE StudentID = ? AND CourseID = ? AND Status IN ('Confirmed', 'Waitlisted')
        """, (student_id, course_id))
        db.commit()

        if cursor.rowcount == 0:
            return jsonify({"status": "error", "error": "Course not found or already dropped"}), 404

        return jsonify({"status": "success", "message": f"Course {course_code} dropped successfully"}), 200

    except pyodbc.Error as e:
        if db:
            db.rollback()
        error_msg = f"Database error: {str(e)}"
        print(error_msg)
        return jsonify({"status": "error", "error": error_msg}), 500
    except Exception as e:
        print(f"Error in drop_student_registration: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
    