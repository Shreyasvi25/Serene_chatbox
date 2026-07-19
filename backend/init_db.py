"""
Run this once to create all tables in your PostgreSQL database.
Usage: python init_db.py
"""
from database import engine
from models import Base

def init():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Done! All tables created successfully.")

if __name__ == "__main__":
    init()
