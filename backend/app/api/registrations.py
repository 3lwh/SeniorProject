from flask import Blueprint, request, jsonify
from ..db import get_db
from ..auth import admin_required, jwt_required, get_jwt_identity
import pyodbc
import logging
from datetime import datetime
from app.config import Config

bp = Blueprint('registrations', __name__)

# Configure logging to match courses.py
logging.basicConfig(level=logging.DEBUG)
# Admin endpoint to get all registrations (no token required)
@bp.route('/registrations', methods=['GET'])
def get_all_registrations():
    print("GET /registrations endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        cursor.execute("EXEC [dbo].[sp_GetAllRegistrations]")
        registrations = cursor.fetchall()
        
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
                'droptill': droptill,
                'capacity': reg.Capacity,
                'currentRegistrations': reg.CurrentRegistrations,
                'availableSeats': reg.AvailableSeats
            })
        
        print("Returning registrations:", registration_list)
        return jsonify({"status": "success", "data": registration_list}), 200
    except Exception as e:
        print(f"Error in get_all_registrations: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500


@bp.route('/registrations/matching-semesters', methods=['GET'])
@admin_required
def get_matching_semester_registrations():
    print("GET /registrations/matching-semesters endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        
        cursor.execute("""
            SELECT 
                s.StudentID, s.FirstName, s.LastName, s.Semester AS StudentSemester,
                c.CourseID, c.CourseCode, c.CourseName, c.Semester AS CourseSemester
            FROM [dbo].[Students] s
            CROSS JOIN [dbo].[Courses] c
            WHERE s.Semester = c.Semester
            AND s.Status = 'Active'
        """)
        
        matches = []
        for row in cursor.fetchall():
            matches.append({
                'studentId': row.StudentID,
                'firstName': row.FirstName,
                'lastName': row.LastName,
                'studentSemester': row.StudentSemester,
                'courseId': row.CourseID,
                'courseCode': row.CourseCode,
                'courseName': row.CourseName,
                'courseSemester': row.CourseSemester
            })
        
        print("Matching semester registrations:", matches)
        return jsonify({"status": "success", "data": matches}), 200
    except Exception as e:
        print(f"Error in get_matching_semester_registrations: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
    finally:
        cursor.close()
        db.close()

@bp.route('/registrations/process-automatic', methods=['POST'])
@admin_required
def process_automatic_registrations():
    print("POST /registrations/process-automatic endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        
        cursor.execute("EXEC [dbo].[sp_ProcessAutomaticRegistrations]")
        processed_count = cursor.fetchone()[0]
        db.commit()
        
        print(f"Processed {processed_count} automatic registrations")
        return jsonify({
            "status": "success",
            "message": f"Processed {processed_count} automatic registrations",
            "processedCount": processed_count
        }), 200
    except Exception as e:
        db.rollback()
        print(f"Error in process_automatic_registrations: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
    finally:
        cursor.close()
        db.close()