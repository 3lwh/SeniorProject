import os
from dotenv import load_dotenv

# Load environment variables from backend/.env if present
load_dotenv()


def _bool(name, default=False):
    return os.getenv(name, str(default)).strip().lower() in ("1", "true", "yes", "on")


class Config:
    # --- Database (SQL Server via ODBC) ---
    DB_DRIVER = os.getenv("DB_DRIVER", "ODBC Driver 18 for SQL Server")
    DB_SERVER = os.getenv("DB_SERVER", r"localhost\SQLEXPRESS")
    DB_NAME = os.getenv("DB_NAME", "PMU")
    # Windows auth by default; set DB_TRUSTED_CONNECTION=false to use DB_USERNAME/DB_PASSWORD
    DB_TRUSTED_CONNECTION = _bool("DB_TRUSTED_CONNECTION", True)
    DB_USERNAME = os.getenv("DB_USERNAME", "")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")

    # --- Auth ---
    SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-only-secret-change-me-in-production")
    JWT_ACCESS_TOKEN_EXPIRES = int(os.getenv("JWT_EXPIRES_SECONDS", "3600"))

    # --- CORS ---
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]

    # --- Optional welcome e-mail via Gmail API (skipped when not configured) ---
    GMAIL_CREDENTIALS_FILE = os.getenv("GMAIL_CREDENTIALS_FILE", "")
    GMAIL_TOKEN_FILE = os.getenv("GMAIL_TOKEN_FILE", "token.json")
    MAIL_SENDER = os.getenv("MAIL_SENDER", "")

    DEBUG = _bool("FLASK_DEBUG", False)


def connection_string(cfg=Config):
    parts = [
        f"DRIVER={{{cfg.DB_DRIVER}}}",
        f"SERVER={cfg.DB_SERVER}",
        f"DATABASE={cfg.DB_NAME}",
        "TrustServerCertificate=yes",
    ]
    if cfg.DB_TRUSTED_CONNECTION:
        parts.append("Trusted_Connection=yes")
    else:
        parts += [f"UID={cfg.DB_USERNAME}", f"PWD={cfg.DB_PASSWORD}"]
    return ";".join(parts) + ";"
