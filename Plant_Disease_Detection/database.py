"""
SQLite Database Module for AI-Based Plant Disease Detection System.
Handles parameterized CRUD operations for prediction_history and optional users table.
"""

from __future__ import annotations

import hashlib
import os
import secrets
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent
DB_DIR = BASE_DIR / "database"
DB_PATH = DB_DIR / "plant_disease.db"


def get_connection() -> sqlite3.Connection:
    """Create and return a SQLite connection with row dictionary access."""
    DB_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initialize prediction_history and users tables if they do not exist."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS prediction_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                image_name TEXT NOT NULL,
                plant_name TEXT NOT NULL,
                disease_name TEXT NOT NULL,
                confidence REAL NOT NULL,
                prediction_status TEXT NOT NULL,
                prediction_date TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def save_prediction(
    image_name: str,
    plant_name: str,
    disease_name: str,
    confidence: float,
    prediction_status: str,
    prediction_date: Optional[str] = None,
) -> int:
    """Save a prediction record using parameterized SQL and return its row ID."""
    init_db()
    timestamp = prediction_date or datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO prediction_history (
                image_name, plant_name, disease_name, confidence, prediction_status, prediction_date
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (image_name, plant_name, disease_name, round(float(confidence), 2), prediction_status, timestamp),
        )
        conn.commit()
        return int(cursor.lastrowid)


def get_prediction_history(
    search_query: str = "",
    plant_filter: str = "All",
    disease_filter: str = "All",
) -> List[Dict[str, Any]]:
    """Retrieve prediction history ordered newest-first with optional parameterized filters."""
    init_db()
    clauses: List[str] = []
    params: List[Any] = []

    if search_query.strip():
        like = f"%{search_query.strip()}%"
        clauses.append("(image_name LIKE ? OR plant_name LIKE ? OR disease_name LIKE ?)")
        params.extend([like, like, like])

    if plant_filter and plant_filter != "All":
        clauses.append("plant_name = ?")
        params.append(plant_filter)

    if disease_filter and disease_filter != "All":
        clauses.append("disease_name = ?")
        params.append(disease_filter)

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    query = f"""
        SELECT id, image_name, plant_name, disease_name, confidence, prediction_status, prediction_date
        FROM prediction_history
        {where_sql}
        ORDER BY id DESC
    """
    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
    return [dict(row) for row in rows]


def delete_prediction(record_id: int) -> bool:
    """Delete a single prediction record by ID."""
    init_db()
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM prediction_history WHERE id = ?", (record_id,))
        conn.commit()
        return cursor.rowcount > 0


def clear_prediction_history() -> int:
    """Clear all records from prediction_history and return number of deleted rows."""
    init_db()
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM prediction_history")
        conn.commit()
        return int(cursor.rowcount)


def get_prediction_counts() -> Tuple[int, int, int]:
    """Return (total_predictions, healthy_count, diseased_count)."""
    init_db()
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN prediction_status = 'Healthy' THEN 1 ELSE 0 END) AS healthy,
                SUM(CASE WHEN prediction_status != 'Healthy' THEN 1 ELSE 0 END) AS diseased
            FROM prediction_history
            """
        ).fetchone()
    if not row:
        return (0, 0, 0)
    return (int(row["total"] or 0), int(row["healthy"] or 0), int(row["diseased"] or 0))


def _hash_password(password: str) -> str:
    """Hash a password using PBKDF2-HMAC-SHA256 with a random 16-byte salt."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000).hex()
    return f"{salt}:{digest}"


def _verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against a stored salt:digest string."""
    try:
        salt, expected_digest = stored_hash.split(":", 1)
    except ValueError:
        return False
    computed = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000).hex()
    return secrets.compare_digest(computed, expected_digest)


def create_user(full_name: str, email: str, password: str) -> int:
    """Register a user with salted PBKDF2 password hash (never stores plain text)."""
    init_db()
    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    pw_hash = _hash_password(password)
    with get_connection() as conn:
        cursor = conn.execute(
            "INSERT INTO users (full_name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (full_name.strip(), email.strip().lower(), pw_hash, created_at),
        )
        conn.commit()
        return int(cursor.lastrowid)


def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    """Authenticate an optional user account by email and password."""
    init_db()
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = ?",
            (email.strip().lower(),),
        ).fetchone()
    if not row or not _verify_password(password, row["password_hash"]):
        return None
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "created_at": row["created_at"],
    }


if __name__ == "__main__":
    init_db()
    print(f"SQLite database initialized at: {os.fspath(DB_PATH)}")
