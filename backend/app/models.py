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

class User(Base):
    """Un account, identificato dall'email.

    L'email è la chiave d'accesso: chi torna con lo stesso indirizzo ritrova sé
    stesso, in questo evento e in tutti gli altri. Il nome si sceglie al primo
    accesso e non cambia più — prima veniva sovrascritto a ogni join, così chi
    digitava il proprio nome in modo diverso si rinominava senza accorgersene.
    L'`id` separato esiste solo perché correggere un indirizzo non debba
    comportare la riscrittura delle chiavi esterne.
    """
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, nullable=False, index=True)
    display_name = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    participants = relationship("Participant", back_populates="user")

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
    """La presenza di un account dentro un evento."""
    __tablename__ = "participants"
    __table_args__ = (UniqueConstraint("event_id", "user_id", name="uq_participant_event_user"),)

    id = Column(String, primary_key=True, default=gen_uuid)
    event_id = Column(String, ForeignKey("events.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    participant_token = Column(String, unique=True, nullable=False, default=gen_uuid)
    joined_at = Column(DateTime(timezone=True), server_default=func.now())

    event = relationship("Event", back_populates="participants")
    user = relationship("User", back_populates="participants")
    wishlist_items = relationship("WishlistItem", back_populates="participant", cascade="all, delete-orphan")
    given_assignment = relationship("Assignment", foreign_keys="Assignment.giver_id", back_populates="giver", uselist=False)
    received_assignment = relationship("Assignment", foreign_keys="Assignment.receiver_id", back_populates="receiver", uselist=False)

    @property
    def name(self) -> str:
        """Il nome mostrato vive sull'account, non sulla partecipazione."""
        return self.user.display_name

class WishlistItem(Base):
    """Un'idea regalo: delle categorie e il racconto di cosa si vorrebbe.

    Niente titolo: la descrizione *è* l'idea. Il minimo di 50 caratteri esiste
    perché la lista serva davvero a chi compra — voci come "libro" o "niente"
    non aiutano nessuno.
    """
    __tablename__ = "wishlist_items"

    id = Column(String, primary_key=True, default=gen_uuid)
    participant_id = Column(String, ForeignKey("participants.id"), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    participant = relationship("Participant", back_populates="wishlist_items")
    categories = relationship(
        "WishlistItemCategory",
        back_populates="item",
        cascade="all, delete-orphan",
        order_by="WishlistItemCategory.position",
    )

class WishlistItemCategory(Base):
    """Categoria di un'idea. Testo libero: le voci note sono suggerimenti."""
    __tablename__ = "wishlist_item_categories"

    item_id = Column(String, ForeignKey("wishlist_items.id"), primary_key=True)
    category = Column(String, primary_key=True)
    # Conserva l'ordine di scelta: ordinare per testo metterebbe prima le
    # categorie senza emoji, che in Unicode precedono i pittogrammi.
    position = Column(Integer, nullable=False, default=0)

    item = relationship("WishlistItem", back_populates="categories")

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(String, primary_key=True, default=gen_uuid)
    event_id = Column(String, ForeignKey("events.id"), nullable=False)
    giver_id = Column(String, ForeignKey("participants.id"), nullable=False)
    receiver_id = Column(String, ForeignKey("participants.id"), nullable=False)

    event = relationship("Event", back_populates="assignments")
    giver = relationship("Participant", foreign_keys=[giver_id], back_populates="given_assignment")
    receiver = relationship("Participant", foreign_keys=[receiver_id], back_populates="received_assignment")
