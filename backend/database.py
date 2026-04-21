import os

import aiosqlite
import databases

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./portfolio.db")
database = databases.Database(DATABASE_URL)

CREATE_COMMITS_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS commits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  repo TEXT NOT NULL,
  message TEXT NOT NULL,
  author TEXT NOT NULL,
  sha TEXT NOT NULL,
  url TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
"""


def _sqlite_path_from_url(database_url: str) -> str:
    if not database_url.startswith("sqlite:///"):
        raise ValueError("Only sqlite:/// URLs are supported in this project.")
    return database_url.replace("sqlite:///", "", 1)


async def init_db() -> None:
    db_path = _sqlite_path_from_url(DATABASE_URL)
    db_dir = os.path.dirname(db_path)
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)

    async with aiosqlite.connect(db_path) as conn:
        await conn.execute(CREATE_COMMITS_TABLE_SQL)
        await conn.commit()
