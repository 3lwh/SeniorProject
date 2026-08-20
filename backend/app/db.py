import pyodbc
from flask import g
from app.config import Config

def get_db():
    if 'db' not in g:
        conn_str = (
            "DRIVER={ODBC Driver 18 for SQL Server};"
            f"SERVER=DESKTOP-LS6363T\SQLEXPRESS{Config.DB_SERVER};"
            f"DATABASE={Config.DB_NAME};"
            "Trusted_Connection=yes;"
            "TrustServerCertificate=yes;"
        )
        g.db = pyodbc.connect(conn_str)
    return g.db

def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()

def init_app(app):
    app.teardown_appcontext(close_db)
