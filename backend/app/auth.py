from functools import wraps
from flask import request, jsonify, Blueprint
import jwt
from app.config import Config
from datetime import datetime, timedelta




def jwt_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({"error": "No authorization token provided"}), 401
        
        try:
            # Remove 'Bearer ' from the header
            token = auth_header.split(' ')[1]
            # Decode the token
            payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
            
            # Add user info to request context
            request.user_id = payload.get('user_id')
            request.role = payload.get('role')
                
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
            
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({"error": "No authorization token provided"}), 401
        
        try:
            # Remove 'Bearer ' from the header
            token = auth_header.split(' ')[1]
            # Decode the token
            payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
            
            # Check if user is admin
            if payload.get('role', '').lower() != 'admin':
                return jsonify({"error": "Admin access required"}), 403
                
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
            
        return f(*args, **kwargs)
    return decorated_function

def get_jwt_identity():
    """Get user ID from JWT token in request"""
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return None
    
    try:
        token = auth_header.split(' ')[1]
        payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
        return payload.get('user_id')
    except:
        return None
