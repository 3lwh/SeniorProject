from flask import Blueprint, request, jsonify
from database.db import get_db_connection
from functools import wraps
import jwt
import os

courses_bp = Blueprint('courses', __name__)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        
        try:
            data = jwt.decode(token, os.getenv('JWT_SECRET_KEY'), algorithms=["HS256"])
            current_user = data
        except:
            return jsonify({'message': 'Token is invalid'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

@courses_bp.route('/api/courses', methods=['GET'])
@token_required
def get_courses(current_user):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("EXEC sp_GetAllCourses")
        courses = cursor.fetchall()
        
        course_list = []
        for course in courses:
            course_list.append({
                'CourseID': course.CourseID,
                'CourseCode': course.CourseCode,
                'CourseName': course.CourseName,
                'Credits': course.Credits,
                'Department': course.Department,
                'Description': course.Description,
                'Status': course.Status
            })
        
        return jsonify(course_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@courses_bp.route('/api/courses/<int:course_id>', methods=['GET'])
@token_required
def get_course(current_user, course_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("EXEC sp_GetCourseByID @CourseID=?", course_id)
        course = cursor.fetchone()
        
        if course:
            return jsonify({
                'CourseID': course.CourseID,
                'CourseCode': course.CourseCode,
                'CourseName': course.CourseName,
                'Credits': course.Credits,
                'Department': course.Department,
                'Description': course.Description,
                'Status': course.Status
            })
        return jsonify({'message': 'Course not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@courses_bp.route('/api/courses', methods=['POST'])
@token_required
def add_course(current_user):
    try:
        data = request.get_json()
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            EXEC sp_AddCourse 
            @CourseCode=?, @CourseName=?, @Credits=?, @Department=?, @Description=?, @Status=?
        """, (
            data['courseCode'], data['courseName'], data['credits'],
            data['department'], data['description'], data['status']
        ))
        
        conn.commit()
        return jsonify({'message': 'Course added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@courses_bp.route('/api/courses/<int:course_id>', methods=['PUT'])
@token_required
def update_course(current_user, course_id):
    try:
        data = request.get_json()
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            EXEC sp_UpdateCourse 
            @CourseID=?, @CourseCode=?, @CourseName=?, @Credits=?, @Department=?, @Description=?, @Status=?
        """, (
            course_id, data['courseCode'], data['courseName'],
            data['credits'], data['department'], data['description'],
            data['status']
        ))
        
        conn.commit()
        return jsonify({'message': 'Course updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@courses_bp.route('/api/courses/<int:course_id>', methods=['DELETE'])
@token_required
def delete_course(current_user, course_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("EXEC sp_DeleteCourse @CourseID=?", course_id)
        conn.commit()
        
        return jsonify({'message': 'Course deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close() 