from sqlalchemy import create_engine, Column, String, Integer, Float, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
import uuid, datetime

DATABASE_URL = "sqlite:///./jobs.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class Job(Base):
    __tablename__ = "jobs"
    id             = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company        = Column(String, nullable=False)
    role           = Column(String, nullable=False)
    jd_text        = Column(Text)
    source         = Column(String)
    applied_on     = Column(String)
    current_status = Column(String, default="applied")
    effort_minutes = Column(Integer, default=0)
    match_score    = Column(Float, default=0.0)
    created_at     = Column(DateTime, default=datetime.datetime.utcnow)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()