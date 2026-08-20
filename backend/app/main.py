from flask import Blueprint, jsonify

bp = Blueprint('main', __name__)

@bp.route('/')
def index():
    """Root endpoint that provides API information"""
    return jsonify({
        'name': 'PMU Course Registration API',
        'version': '1.0.0',
        'endpoints': {
            'auth': {
                'login': 'POST /api/login'
            },
            'users': {
                'get_all': 'GET /api/users',
                'get_one': 'GET /api/users/<id>',
                'create': 'POST /api/users',
                'update': 'PUT /api/users/<id>',
                'delete': 'DELETE /api/users/<id>'
            },
            'courses': {
                'get_all': 'GET /api/courses',
                'get_one': 'GET /api/courses/<id>',
                'create': 'POST /api/courses',
                'update': 'PUT /api/courses/<id>',
                'delete': 'DELETE /api/courses/<id>'
            },
            'registrations': {
                'get_all': 'GET /api/registrations',
                'create': 'POST /api/registrations',
                'delete': 'DELETE /api/registrations/<id>'
            }
        }
    }) 