from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Enum, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import uuid
import enum

def gen_uuid():
    return str(uuid.uuid4())

class EventStatus(str, enum.Enum):
    OPEN = "OPEN"
    LOCKED = "LOCKED"

class Event(Base):
    __tablename__ = "events"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    host_name = Column(String, nullable=False)
    host_token = Column(String, unique=True, nullable=False, default=gen_uuid)
    join_token = Column(String, unique=True, nullable=False, default=gen_uuid)
    status = Column(Enum(EventStatus), default=EventStatus.OPEN, nullable=False)
    budget = Column(Integer, nullable=True)
    event_date = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    participants = relationship("Participant", back_populates="event", cascade="all, delete-orphan")
    assignments = relationship("Assignment", back_populates="event", cascade="all, delete-orphan")

class Participant(Base):
    __tablename__ = "participants"
    # L'email identifica il partecipante all'interno di un evento (login leggero).
    __table_args__ = (UniqueConstraint("event_id", "email", name="uq_participant_event_email"),)

    id = Column(String, primary_key=True, default=gen_uuid)
    event_id = Column(String, ForeignKey("events.id"), nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    participant_token = Column(String, unique=True, nullable=False, default=gen_uuid)
    joined_at = Column(DateTime(timezone=True), server_default=func.now())

    event = relationship("Event", back_populates="participants")
    wishlist_items = relationship("WishlistItem", back_populates="participant", cascade="all, delete-orphan")
    given_assignment = relationship("Assignment", foreign_keys="Assignment.giver_id", back_populates="giver", uselist=False)
    received_assignment = relationship("Assignment", foreign_keys="Assignment.receiver_id", back_populates="receiver", uselist=False)

class WishlistItem(Base):
    __tablename__ = "wishlist_items"

    id = Column(String, primary_key=True, default=gen_uuid)
    participant_id = Column(String, ForeignKey("participants.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    theme = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    participant = relationship("Participant", back_populates="wishlist_items")

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(String, primary_key=True, default=gen_uuid)
    event_id = Column(String, ForeignKey("events.id"), nullable=False)
    giver_id = Column(String, ForeignKey("participants.id"), nullable=False)
    receiver_id = Column(String, ForeignKey("participants.id"), nullable=False)

    event = relationship("Event", back_populates="assignments")
    giver = relationship("Participant", foreign_keys=[giver_id], back_populates="given_assignment")
    receiver = relationship("Participant", foreign_keys=[receiver_id], back_populates="received_assignment")
