import pyodbc
from config import Config

def get_db_connection():
    """Create and return a connection to SQL Server"""
    conn = pyodbc.connect(
        'DRIVER={SQL Server};'
        'SERVER=DESKTOP-570338L;'
        'DATABASE=PMU;'
        'Trusted_Connection=yes;'
    )
    return conn

def execute_stored_procedure(proc_name, params=None):
    """Execute a stored procedure and return results"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        if params:
            cursor.execute(f"EXEC {proc_name} {params}")
        else:
            cursor.execute(f"EXEC {proc_name}")
            
        # Get the results
        columns = [column[0] for column in cursor.description]
        results = []
        
        for row in cursor.fetchall():
            results.append(dict(zip(columns, row)))
            
        cursor.close()
        conn.commit()
        conn.close()
        
        return results[0] if results else None
        
    except Exception as e:
        print(f"Database error: {str(e)}")
        if 'conn' in locals():
            conn.close()
        raise e 