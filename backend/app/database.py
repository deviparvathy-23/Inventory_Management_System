from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

# Create engine to establish connection pool to Supabase PostgreSQL
# pool_pre_ping=True checks for stale database connections and recycles them
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)

# Session factory for generating db sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Declarative base class for models
Base = declarative_base()

# FastAPI Dependency for database sessions
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
