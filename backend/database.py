import os
from pathlib import Path

import bcrypt
import psycopg2
from dotenv import load_dotenv
from psycopg2.extras import RealDictCursor

load_dotenv(Path(__file__).resolve().parent / ".env")


def get_db_connection():
    database_url = os.getenv("DATABASE_URL")
    if database_url:
        return psycopg2.connect(database_url, cursor_factory=RealDictCursor)

    return psycopg2.connect(
        host=os.getenv("PGHOST", "localhost"),
        port=os.getenv("PGPORT", "5432"),
        dbname=os.getenv("PGDATABASE", "dmla_db"),
        user=os.getenv("PGUSER", "postgres"),
        password=os.getenv("PGPASSWORD", "postgres"),
        cursor_factory=RealDictCursor,
    )


def ensure_default_admin():
    """Insert default admin only if no user matches username admin (case-insensitive)."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT 1 FROM users WHERE LOWER(username) = LOWER(%s)",
        ("admin",),
    )
    if cursor.fetchone():
        conn.close()
        return

    password = "admin123"
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cursor.execute(
        """
        INSERT INTO users (username, password, email, full_name, phone, dob, address,
                           license_number, license_type, license_expiry)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            "admin",
            hashed,
            "admin@dmla.local",
            "admin",
            "",
            "1990-01-01",
            "",
            "",
            "",
            "",
        ),
    )
    conn.commit()
    conn.close()
    print("Default admin ready: username admin, password admin123.")


def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            full_name TEXT,
            phone TEXT,
            dob TEXT,
            address TEXT,
            license_number TEXT,
            license_type TEXT,
            license_expiry TEXT,
            status TEXT DEFAULT 'active'
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS licenses (
            id SERIAL PRIMARY KEY,
            username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
            license_type TEXT,
            expiry_date TEXT,
            status TEXT DEFAULT 'Pending'
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS vehicles (
            id SERIAL PRIMARY KEY,
            username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
            registration_number TEXT NOT NULL,
            make TEXT,
            model TEXT,
            year INTEGER,
            color TEXT,
            transfer_to TEXT,
            transfer_status TEXT,
            mot_status TEXT DEFAULT 'Pending',
            approval_status TEXT DEFAULT 'Pending',
            tax_amount INTEGER,
            transaction_id TEXT,
            tax_status TEXT DEFAULT 'Unpaid'
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS audit_logs (
            id SERIAL PRIMARY KEY,
            action TEXT,
            details TEXT,
            timestamp TEXT
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS email_otp (
            email TEXT NOT NULL,
            purpose TEXT NOT NULL,
            code TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            signup_username TEXT,
            PRIMARY KEY (email, purpose)
        )
        """
    )
    cursor.execute(
        "ALTER TABLE email_otp ADD COLUMN IF NOT EXISTS signup_username TEXT"
    )

    conn.commit()
    conn.close()
    print("PostgreSQL database initialized with users, licenses, vehicles, audit_logs, and email_otp tables.")
    ensure_default_admin()


if __name__ == "__main__":
    init_db()
