from flask import Blueprint

bp = Blueprint('api', __name__)

# Import routes
from . import auth, courses

# Register routes explicitly
bp.add_url_rule('/login', 'login', auth.login, methods=['POST'])
bp.add_url_rule('/register', 'register', auth.register, methods=['POST'])

# Import all routes from courses blueprint
for route in courses.bp.deferred_functions:
    bp.deferred_functions.append(route)