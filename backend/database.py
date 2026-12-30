# SQLite helpers for backend
# Database and names.json paths are relative to this file so that the app runs the same locally as it does on Render.

import json
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "swiper.db"
NAMES_PATH = BASE_DIR / "data" / "names.json"

def get_database_connection():
    # row_factory lets us read columns by their name: row["name"]
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def init_database():
    # Create tables if they don't already exist
    connection = get_database_connection()

    # NAME TABLE
    connection.execute("""
        CREATE TABLE IF NOT EXISTS name (
            name_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            gender TEXT NOT NULL
        )
    """)
    # SESSION TABLE
    connection.execute("""
        CREATE TABLE IF NOT EXISTS session (
            session_id INTEGER PRIMARY KEY,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    # SWIPE TABLE
    connection.execute("""
        CREATE TABLE IF NOT EXISTS swipe (
            swipe_id INTEGER PRIMARY KEY,
            session_id INTEGER NOT NULL REFERENCES session(session_id),
            player_number INTEGER NOT NULL CHECK (player_number BETWEEN 1 AND 2),
            name_id INTEGER NOT NULL REFERENCES name(name_id),
            liked BOOLEAN NOT NULL CHECK (liked BETWEEN 0 AND 1),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            -- One swipe per player per name per session
            UNIQUE(session_id, player_number, name_id)
        )
    """)

    count = connection.execute("SELECT COUNT(*) FROM name").fetchone()[0]
    if count == 0:
        with open(NAMES_PATH) as file:
            names = json.load(file)
        for entry in names:
            connection.execute(
                "INSERT INTO name (name_id, name, gender) VALUES (?, ?, ?)",
                (entry["id"], entry["name"], entry["gender"])
            )

    connection.commit()
    connection.close()