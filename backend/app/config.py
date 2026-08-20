import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    # Database configuration
    DB_SERVER = os.getenv("DB_SERVER", "(localdb)\\MSSQLLocalDB")
    DB_NAME   = os.getenv("DB_NAME", "PMU")
    DB_DATABASE = os.getenv('DB_DATABASE', 'PMU')
    DB_USERNAME = os.getenv('DB_USERNAME', 'sa')
    DB_PASSWORD = os.getenv('DB_PASSWORD', 'your_password')
    
    # JWT configuration
    SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-secret-key-here')
    JWT_ACCESS_TOKEN_EXPIRES = 3600  # 1 hour
    
    # CORS configuration
    CORS_ORIGINS = ['http://localhost:3000']  # Add your frontend URL here
    
    # Other configurations
    DEBUG = os.getenv('FLASK_DEBUG', 'False').lower() == 'true' 