from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.sql import func
import uuid

Base = declarative_base()

def gen_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id         = Column(String, primary_key=True, default=gen_uuid)
    email      = Column(String, unique=True, nullable=False)
    name       = Column(String, nullable=False)
    password   = Column(String, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    sessions      = relationship("Session", back_populates="user", cascade="all, delete")
    mood_logs     = relationship("MoodLog", back_populates="user", cascade="all, delete")
    crisis_events = relationship("CrisisEvent", back_populates="user", cascade="all, delete")

class Session(Base):
    __tablename__ = "sessions"
    id         = Column(String, primary_key=True, default=gen_uuid)
    user_id    = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title      = Column(String, default="New session")
    started_at = Column(DateTime, server_default=func.now())
    ended_at   = Column(DateTime, nullable=True)

    user     = relationship("User", back_populates="sessions")
    messages = relationship("Message", back_populates="session", cascade="all, delete")

class Message(Base):
    __tablename__ = "messages"
    id         = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False)
    role       = Column(String, nullable=False)   # "user" | "assistant"
    content    = Column(Text, nullable=False)
    mood_score = Column(Float, nullable=True)     # AI-inferred -1.0 to 1.0
    created_at = Column(DateTime, server_default=func.now())

    session       = relationship("Session", back_populates="messages")
    crisis_events = relationship("CrisisEvent", back_populates="message", cascade="all, delete")

class MoodLog(Base):
    __tablename__ = "mood_logs"
    id        = Column(String, primary_key=True, default=gen_uuid)
    user_id   = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    score     = Column(Integer, nullable=False)   # 1–10 self-reported
    ai_score  = Column(Float, nullable=True)      # AI inferred from messages
    note      = Column(Text, nullable=True)
    logged_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="mood_logs")

class CrisisEvent(Base):
    __tablename__ = "crisis_events"
    id           = Column(String, primary_key=True, default=gen_uuid)
    user_id      = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message_id   = Column(String, ForeignKey("messages.id", ondelete="CASCADE"), nullable=False)
    risk_level   = Column(String, nullable=False)   # "low" | "medium" | "high"
    triggered_at = Column(DateTime, server_default=func.now())

    user    = relationship("User", back_populates="crisis_events")
    message = relationship("Message", back_populates="crisis_events")
