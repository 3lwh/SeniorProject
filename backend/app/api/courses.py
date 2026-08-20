from flask import Blueprint, jsonify, request , current_app
from ..db import get_db
from ..auth import admin_required, jwt_required, get_jwt_identity
import pyodbc
import logging
from functools import wraps
import jwt
from app.config import Config

bp = Blueprint('courses', __name__)
logging.basicConfig(level=logging.DEBUG)


@bp.route('/courses', methods=['GET'])
@jwt_required
def get_courses(current_user):
    logging.debug("GET /courses endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        # Call your stored proc for listing
        cursor.execute("EXEC dbo.GetAllCourses")
        cols = [col[0] for col in cursor.description]
        rows = cursor.fetchall()
        cursor.close()

        courses = [dict(zip(cols, row)) for row in rows]
        return jsonify({
            "status": "success",
            "data": courses
        }), 200

    except Exception as e:
        logging.error(f"Error in get_courses: {e}")
        return jsonify({"status": "error", "error": str(e)}), 500


@bp.route('/courses/<int:course_id>', methods=['GET'])
@jwt_required
def get_course_details(current_user, course_id):
    logging.debug(f"GET /courses/{course_id} endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        # Call your detail stored proc
        cursor.execute("EXEC dbo.sp_GetCourseDetails @CourseID = ?", course_id)

        # 1️⃣ Course
        cols = [c[0] for c in cursor.description]
        course_row = cursor.fetchone()
        if not course_row:
            return jsonify({"status": "error", "error": "Course not found"}), 404
        course = dict(zip(cols, course_row))

        # 2️⃣ Sections
        cursor.nextset()
        sec_cols = [c[0] for c in cursor.description]
        sec_rows = cursor.fetchall()
        sections = [dict(zip(sec_cols, r)) for r in sec_rows]

        # 3️⃣ Prerequisites
        cursor.nextset()
        pre_cols = [c[0] for c in cursor.description]
        pre_rows = cursor.fetchall()
        prerequisites = [dict(zip(pre_cols, r)) for r in pre_rows]

        cursor.close()
        return jsonify({
            "status": "success",
            "data": {
                "course": course,
                "sections": sections,
                "prerequisites": prerequisites
            }
        }), 200

    except Exception as e:
        logging.error(f"Error in get_course_details: {e}")
        return jsonify({"status": "error", "error": str(e)}), 500


@bp.route('/add-course', methods=['POST'])
@admin_required
def add_course():
    print("POST /add-course endpoint called")
    print(f"Headers: {request.headers}")
    print(f"Data: {request.get_json()}")
    
    try:
        data = request.get_json()
        
        # Check for required fields
        required_fields = ['courseCode', 'courseName', 'department', 'semester', 
                         'credits', 'capacity', 'description', 'prerequisites',
                         'instructor', 'schedule', 'room']
                         
        for field in required_fields:
            if field not in data:
                return jsonify({"status": "error", "error": f"Missing required field: {field}"}), 400
        
        db = get_db()
        cursor = db.cursor()
        
        try:
            # Execute the stored procedure
            cursor.execute("""
                EXEC [dbo].[AddCourse]
                    @CourseCode = ?,
                    @CourseName = ?,
                    @Department = ?,
                    @Semester = ?,
                    @Credits = ?,
                    @Capacity = ?,
                    @Description = ?,
                    @Prerequisites = ?,
                    @Instructor = ?,
                    @Schedule = ?,
                    @Room = ?
            """, (
                data['courseCode'],
                data['courseName'],
                data['department'],
                data['semester'],
                data['credits'],
                data['capacity'],
                data['description'],
                data['prerequisites'],
                data['instructor'],
                data['schedule'],
                data['room']
            ))
            
            # Fetch the result (CourseID)
            result = cursor.fetchone()
            db.commit()
            
            if result:
                course_id = int(result[0])
                return jsonify({
                    "status": "success",
                    "data": {"courseId": course_id},
                    "message": "Course added successfully"
                }), 201
                
        except pyodbc.Error as e:
            db.rollback()
            error_msg = str(e.args[1]) if len(e.args) > 1 else str(e)
            print(f"Database error in add_course: {error_msg}")
            return jsonify({
                "status": "error",
                "error": error_msg,
                "message": "Failed to add course due to database error"
            }), 400
        finally:
            cursor.close()
            
    except Exception as e:
        print(f"Unexpected error in add_course: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
    
    
@bp.route('/courses/<int:course_id>', methods=['PUT'])
@admin_required
def update_course(course_id):
    print(f"PUT /courses/{course_id} endpoint called")
    print(f"Headers: {request.headers}")
    print(f"Data: {request.get_json()}")
    
    try:
        data = request.get_json()
        if not data:
            return jsonify({"status": "error", "error": "No data provided"}), 400
        
        # Fetch existing course to fill in missing fields
        db = get_db()
        cursor = db.cursor()
        cursor.execute("SELECT * FROM dbo.Courses WHERE CourseID = ?", (course_id,))
        existing_course = cursor.fetchone()
        
        if not existing_course:
            cursor.close()
            return jsonify({"status": "error", "error": "Course not found"}), 404
        
        columns = [column[0] for column in cursor.description]
        existing_course_dict = dict(zip(columns, existing_course))
        
        # Prepare parameters with existing values if not provided
        params = {
            'courseCode': data.get('courseCode', existing_course_dict['CourseCode']),
            'courseName': data.get('courseName', existing_course_dict['CourseName']),
            'department': data.get('department', existing_course_dict['Department']),
            'semester': data.get('semester', existing_course_dict['Semester']),
            'credits': data.get('credits', existing_course_dict['Credits']),
            'capacity': data.get('capacity', existing_course_dict['Capacity']),
            'description': data.get('description', existing_course_dict['Description']),
            'prerequisites': data.get('prerequisites', existing_course_dict['Prerequisites']),
            'instructor': data.get('instructor', existing_course_dict['Instructor']),
            'schedule': data.get('schedule', existing_course_dict['Schedule']),
            'room': data.get('room', existing_course_dict['Room'])
        }
        
        # Execute the UpdateCourse stored procedure
        cursor.execute("""
            EXEC [dbo].[UpdateCourse]
                @CourseID = ?,
                @CourseCode = ?,
                @CourseName = ?,
                @Department = ?,
                @Semester = ?,
                @Credits = ?,
                @Capacity = ?,
                @Description = ?,
                @Prerequisites = ?,
                @Instructor = ?,
                @Schedule = ?,
                @Room = ?
        """, (
            course_id,
            params['courseCode'],
            params['courseName'],
            params['department'],
            params['semester'],
            params['credits'],
            params['capacity'],
            params['description'],
            params['prerequisites'],
            params['instructor'],
            params['schedule'],
            params['room']
        ))
        
        # Fetch the returned CourseID
        result = cursor.fetchone()
        db.commit()
        cursor.close()
        
        if result:
            updated_course_id = int(result[0])
            return jsonify({
                "status": "success",
                "data": {
                    "courseId": updated_course_id,
                    "updatedFields": list(data.keys())
                },
                "message": "Course updated successfully"
            }), 200
        else:
            return jsonify({"status": "error", "error": "Failed to update course"}), 500
            
    except pyodbc.Error as e:
        db.rollback()
        error_msg = str(e)
        print(f"Database error in update_course: {error_msg}")
        return jsonify({"status": "error", "error": error_msg}), 400
    except Exception as e:
        db.rollback()
        print(f"Error in update_course: {str(e)}")
        return jsonify({"status": "error", "error": str(e)}), 500
@bp.route('/courses/<int:course_id>', methods=['DELETE'])
@admin_required
def delete_course(course_id):
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Check if course exists
        cursor.execute("SELECT CourseID FROM dbo.Courses WHERE CourseID = ?", (course_id,))
        if not cursor.fetchone():
            return jsonify({
                "status": "error",
                "error": "Course not found"
            }), 404
            
        cursor.execute("DELETE FROM dbo.Courses WHERE CourseID = ?", (course_id,))
        conn.commit()
        
        return jsonify({
            "status": "success",
            "data": {
                "courseId": course_id
            },
            "message": "Course deleted successfully"
        }), 200
    except Exception as e:
        conn.rollback()
        return jsonify({
            "status": "error",
            "error": str(e)
        }), 500

@bp.route('/courses/registered', methods=['GET'])
@jwt_required
def get_registered_courses():
    print("GET /courses/registered endpoint called")
    try:
        db = get_db()
        cursor = db.cursor()
        
        # Get the user's ID from the JWT token
        user_id = get_jwt_identity()
        if not user_id:
            return jsonify({"error": "User not found in token"}), 401
        
        print(f"Fetching registered courses for user {user_id}")  # Debug log
        
        # Query to get registered courses with their details
        cursor.execute('''
            SELECT c.*, r.Status as RegistrationStatus
            FROM Courses c
            INNER JOIN Registrations r ON c.CourseID = r.CourseID
            WHERE r.UserID = ?
            ORDER BY r.CreatedAt DESC
        ''', (user_id,))
        
        # Get column names from cursor description
        columns = [column[0] for column in cursor.description]
        courses = cursor.fetchall()
        cursor.close()
        
        course_list = []
        for course in courses:
            # Create a dictionary using column names
            course_dict = dict(zip(columns, course))
            # Transform keys to match frontend expectations
            transformed_dict = {
                'courseId': course_dict['CourseID'],
                'courseCode': course_dict['CourseCode'],
                'courseName': course_dict['CourseName'],
                'department': course_dict['Department'],
                'semester': course_dict['Semester'],
                'credits': course_dict['Credits'],
                'instructor': course_dict['Instructor'],
                'schedule': course_dict['Schedule'],
                'room': course_dict['Room'],
                'registrationStatus': course_dict['RegistrationStatus']
            }
            course_list.append(transformed_dict)
            
        print("Returning registered courses:", course_list)  # Debug log
        return jsonify(course_list), 200
        
    except Exception as e:
        print(f"Error in get_registered_courses: {str(e)}")
        return jsonify({"error": str(e)}), 500 