import pyodbc
from app.config import Config
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_db_connection():
    try:
        connection_string = (
            f'DRIVER={{SQL Server}};'
            f'SERVER={Config.DB_SERVER};'
            f'DATABASE={Config.DB_DATABASE};'
            f'UID={Config.DB_USERNAME};'
            f'PWD={Config.DB_PASSWORD};'
            'TrustServerCertificate=yes;'
        )
        
        logger.info(f"Attempting to connect to database on server: {Config.DB_SERVER}")
        conn = pyodbc.connect(connection_string)
        logger.info("Database connection successful")
        return conn
    except pyodbc.Error as e:
        error_msg = f"Database connection failed: {str(e)}"
        logger.error(error_msg)
        raise Exception(error_msg)
    except Exception as e:
        error_msg = f"Unexpected error during database connection: {str(e)}"
        logger.error(error_msg)
        raise Exception(error_msg)