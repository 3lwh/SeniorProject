from flask import Blueprint, request, jsonify
from ..db import get_db
import jwt
from datetime import datetime, timedelta
from app.config import Config

bp = Blueprint('auth', __name__)

@bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data or 'bannerId' not in data or 'password' not in data:
            return jsonify({"error": "Missing credentials"}), 400
            
        banner_id = data['bannerId']
        password = data['password']
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Execute login stored procedure
        cursor.execute("""
            EXEC dbo.sp_Login 
            @BannerID = ?,
            @Password = ?
        """, (banner_id, password))
        
        result = cursor.fetchone()
        
        if not result:
            return jsonify({"error": "Invalid credentials"}), 401
            
        # Convert row to dictionary
        columns = [column[0] for column in cursor.description]
        user_data = dict(zip(columns, result))
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user_data['UserID'],
            'banner_id': user_data['BannerID'],
            'role': user_data['Role'],
            'exp': datetime.utcnow() + timedelta(seconds=Config.JWT_ACCESS_TOKEN_EXPIRES)
        }, Config.SECRET_KEY, algorithm='HS256')
        
        return jsonify({
            "token": token,
            "user": {
                "bannerId": user_data['BannerID'],
                "firstName": user_data['FirstName'],
                "lastName": user_data['LastName'],
                "email": user_data['Email'],
                "role": user_data['Role']
            }
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@bp.route('/register', methods=['POST'])
def register():
    conn = None
    try:
        data = request.get_json()
        required_fields = ['bannerId', 'password', 'firstName', 'lastName', 'email']
        
        # Validate required fields
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Missing required field: {field}"}), 400
                
        conn = get_db()
        cursor = conn.cursor()
        
        # Check if user already exists
        cursor.execute("SELECT BannerID FROM dbo.Login WHERE BannerID = ?", (data['bannerId'],))
        if cursor.fetchone():
            return jsonify({"error": "User already exists"}), 400
            
        # Execute register stored procedure
        cursor.execute("""
            EXEC dbo.RegisterUser
            @BannerID = ?,
            @Password = ?,
            @FirstName = ?,
            @LastName = ?,
            @Email = ?,
            @Role = ?
        """, (
            data['bannerId'],
            data['password'],
            data['firstName'],
            data['lastName'],
            data['email'],
            'student'  # Default role for new registrations
        ))
        
        conn.commit()
        
        return jsonify({"message": "User registered successfully"}), 201
        
    except Exception as e:
        if conn is not None:
            conn.rollback()
        return jsonify({"error": str(e)}), 500 