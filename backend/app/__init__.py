from flask import Flask
from flask_cors import CORS
from config import Config
from app.api import bp as api_bp


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    
    # Enable CORS
    CORS(app, resources={
        r"/*": {
            "origins": ["http://localhost:3000"], 
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Initialize database
    from . import db
    db.init_app(app)
    
    # Register blueprints
    from .api.auth import bp as auth_bp
    from .api.courses import bp as courses_bp
    from .api.students import bp as students_bp
    from .api.registrations import bp as registrations_bp  # Corrected typo
    from .api.student_registrations import bp as student_registrations_bp

    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(courses_bp, url_prefix='/api')
    app.register_blueprint(students_bp, url_prefix='/api')
    app.register_blueprint(registrations_bp, url_prefix='/api')  # Corrected typo
    app.register_blueprint(student_registrations_bp, url_prefix='/api')
    # Register error handlers
    @app.errorhandler(404)
    def not_found_error(error):
        return {"error": "Not found"}, 404

    @app.errorhandler(500)
    def internal_error(error):
        return {"error": "Internal server error"}, 500
        
    return app
def create_app():
    app = Flask(__name__)
    # … your other setup (config, CORS, etc.)
    app.register_blueprint(api_bp)   # no url_prefix, so /login is live
    return app