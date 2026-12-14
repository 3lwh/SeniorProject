from flask import g

from app.config import Config, connection_string


def get_db():
    """Return a per-request SQL Server connection (opened lazily)."""
    if "db" not in g:
        import pyodbc  # imported lazily so the app (and tests) load without an ODBC driver

        g.db = pyodbc.connect(connection_string(Config))
    return g.db


def close_db(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_app(app):
    app.teardown_appcontext(close_db)
