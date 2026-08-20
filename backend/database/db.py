import pyodbc
import os

def get_db_connection():
    try:
        conn = pyodbc.connect(
            f"DRIVER={{SQL Server}};"
            f"SERVER={os.getenv('DB_SERVER', 'localhost')};"
            f"DATABASE={os.getenv('DB_NAME', 'PMU')};"
            f"UID={os.getenv('DB_USER', 'sa')};"
            f"PWD={os.getenv('DB_PASSWORD', 'your_password')};"
            "TrustServerCertificate=yes;"
        )
        return conn
    except Exception as e:
        raise Exception(f"Database connection failed: {str(e)}") 