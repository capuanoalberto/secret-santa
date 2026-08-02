import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./secret_santa.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Migrazione leggera: colonne aggiunte dopo il primo rilascio, che
# `create_all` non applica ai database già esistenti.
# Vuota dopo il passaggio agli account: lo schema attuale nasce già completo da
# `create_all`. Il meccanismo resta per la prossima colonna aggiunta a caldo.
_ADDED_COLUMNS: list[tuple[str, str, str]] = []


def ensure_database_schema() -> None:
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())

    with engine.connect() as conn:
        for table, column, column_type in _ADDED_COLUMNS:
            if table not in tables:
                continue
            existing = {col["name"] for col in inspector.get_columns(table)}
            if column in existing:
                continue
            conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {column_type}"))
        conn.commit()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
