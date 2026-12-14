from flask import Blueprint

# Each module defines its own blueprint; they are registered in app/__init__.py
bp = Blueprint("api", __name__)
