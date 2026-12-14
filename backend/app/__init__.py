from flask import Flask, jsonify
from flask_cors import CORS

from app.config import Config


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, resources={r"/api/*": {
        "origins": config_class.CORS_ORIGINS,
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
    }})

    from . import db
    db.init_app(app)

    from .api.auth import bp as auth_bp
    from .api.courses import bp as courses_bp
    from .api.students import bp as students_bp
    from .api.registrations import bp as registrations_bp
    from .api.student_registrations import bp as student_registrations_bp

    for bp in (auth_bp, courses_bp, students_bp, registrations_bp, student_registrations_bp):
        app.register_blueprint(bp, url_prefix="/api")

    @app.get("/api/health")
    def health():
        return jsonify(status="ok")

    @app.get("/api/health/db")
    def health_db():
        try:
            cur = db.get_db().cursor()
            cur.execute("SELECT 1")
            return jsonify(db_alive=cur.fetchone()[0] == 1)
        except Exception as e:  # pragma: no cover - needs a live database
            return jsonify(db_alive=False, error=str(e)), 503

    @app.errorhandler(404)
    def not_found_error(error):
        return jsonify(error="Not found"), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify(error="Internal server error"), 500

    return app
