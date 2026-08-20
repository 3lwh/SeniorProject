from functools import wraps
from flask import request, jsonify, Blueprint
import jwt
from config import Config
from .db import get_db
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
    bp = Blueprint('auth', __name__, url_prefix='/api')
    # define your blueprint if you haven’t already
bp = Blueprint('auth', __name__, url_prefix='/api')

@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    banner_id = data.get('bannerId')
    password  = data.get('password')

    # 1) Verify credentials
    conn = get_db()
    cur  = conn.cursor()
    cur.execute(
        "SELECT UserID, Password, FirstName, LastName, Role "
        "FROM [dbo].[Login] WHERE BannerID = ?",
        (banner_id,)
    )
    row = cur.fetchone()
    if not row or row[1] != password:
        return jsonify(error="Invalid banner ID or password"), 401

    user_id, _, first, last, role = row

    # 2) Build token payload
    exp = datetime.utcnow() + timedelta(seconds=Config.JWT_ACCESS_TOKEN_EXPIRES)
    payload = {
        "user_id":    user_id,
        "banner_id":  banner_id,
        "first_name": first,
        "last_name":  last,
        "role":       role,
        "exp":        exp.timestamp()
    }

    # 3) Encode JWT
    token = jwt.encode(payload, Config.SECRET_KEY, algorithm='HS256')

    # 4) Return token + user info
    return jsonify(token=token, user=payload), 200


def register():
    data = request.get_json() or {}
    # pull out whatever fields you need, e.g. bannerId, password, email…
    banner_id = data.get('bannerId')
    password  = data.get('password')
    # … validate input, insert into your Login + Students tables …
    # for now, just echo back success
    return jsonify(message="Register endpoint not yet implemented"), 201