from flask import Flask
from flask_cors import CORS
from routes.auth import auth_bp
from api.courses import courses_bp
from api.students import students_bp
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)


app.register_blueprint(auth_bp)
app.register_blueprint(courses_bp)
app.register_blueprint(students_bp)
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True) 