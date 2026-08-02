from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models import EventStatus
from app.services.categories import MIN_DESCRIPTION, normalize

# Wishlist — un elemento è un'idea regalo: categorie + racconto
class WishlistIdeaBase(BaseModel):
    description: str
    categories: list[str] = Field(min_length=1)

    @field_validator("description")
    @classmethod
    def _check_description(cls, value: str) -> str:
        # Si misura la stringa ripulita: cinquanta spazi non sono un'idea.
        cleaned = value.strip()
        if len(cleaned) < MIN_DESCRIPTION:
            raise ValueError(
                f"Racconta almeno {MIN_DESCRIPTION} caratteri: al momento sono {len(cleaned)}"
            )
        return cleaned

    @field_validator("categories")
    @classmethod
    def _check_categories(cls, value: list[str]) -> list[str]:
        return normalize(value)

class WishlistIdeaCreate(WishlistIdeaBase):
    pass

class WishlistIdeaUpdate(WishlistIdeaBase):
    """Aggiornamento completo: descrizione e categorie sono entrambe obbligatorie,
    quindi non esiste un aggiornamento parziale che lasci l'idea valida."""

class WishlistItemOut(BaseModel):
    id: str
    description: str
    categories: list[str]

    @classmethod
    def from_item(cls, item) -> "WishlistItemOut":
        return cls(
            id=item.id,
            description=item.description,
            categories=[c.category for c in item.categories],
        )

# Participant
class ParticipantOut(BaseModel):
    id: str
    name: str
    wishlist_items: list[WishlistItemOut] = []

    @classmethod
    def from_participant(cls, participant) -> "ParticipantOut":
        return cls(
            id=participant.id,
            name=participant.name,
            wishlist_items=[WishlistItemOut.from_item(w) for w in participant.wishlist_items],
        )

# Event
class EventCreate(BaseModel):
    name: str
    host_name: str
    budget: Optional[int] = None
    event_date: Optional[str] = None

class EventPublicOut(BaseModel):
    id: str
    name: str
    host_name: str
    status: EventStatus
    budget: Optional[int]
    event_date: Optional[str]
    participant_count: int
    join_token: Optional[str] = None
    model_config = {"from_attributes": True}

    @classmethod
    def from_event(cls, event, *, include_join_token: bool = False) -> "EventPublicOut":
        """Il join_token viene esposto solo all'organizzatore."""
        return cls(
            id=event.id,
            name=event.name,
            host_name=event.host_name,
            status=event.status,
            budget=event.budget,
            event_date=event.event_date,
            participant_count=len(event.participants),
            join_token=event.join_token if include_join_token else None,
        )

class EventCreateOut(BaseModel):
    id: str
    name: str
    host_token: str
    join_token: str
    model_config = {"from_attributes": True}

class CategorySuggestionsOut(BaseModel):
    """Categorie già in uso nell'evento più i suggerimenti di partenza."""
    used: list[str]
    suggested: list[str]

# Assignment
class AssignmentPair(BaseModel):
    giver_id: str
    receiver_id: str

class AssignmentManual(BaseModel):
    assignments: list[AssignmentPair]

class AssignmentOut(BaseModel):
    giver_id: str
    giver_name: str
    receiver_id: str
    receiver_name: str

    @classmethod
    def from_assignment(cls, assignment) -> "AssignmentOut":
        return cls(
            giver_id=assignment.giver_id,
            giver_name=assignment.giver.name,
            receiver_id=assignment.receiver_id,
            receiver_name=assignment.receiver.name,
        )

# Host dashboard
class HostDashboardOut(BaseModel):
    event: EventPublicOut
    participants: list[ParticipantOut]
    assignments: list[AssignmentOut]

# Me (participant view)
class ReceiverInfo(BaseModel):
    name: str
    wishlist_items: list[WishlistItemOut]

class MeOut(BaseModel):
    participant_id: str
    name: str
    event_name: str
    event_status: EventStatus
    budget: Optional[int]
    event_date: Optional[str]
    wishlist_items: list[WishlistItemOut]
    receiver: Optional[ReceiverInfo] = None

# Accesso
class JoinRequest(BaseModel):
    """Il nome arriva solo al secondo passo, per le email mai viste prima."""
    email: EmailStr
    display_name: Optional[str] = Field(default=None, max_length=60)

class JoinOut(BaseModel):
    status: Literal["joined", "needs_name"]
    participant_token: Optional[str] = None
    email: Optional[EmailStr] = None
    name: Optional[str] = None

    @classmethod
    def joined(cls, participant) -> "JoinOut":
        return cls(
            status="joined",
            participant_token=participant.participant_token,
            email=participant.user.email,
            name=participant.user.display_name,
        )

    @classmethod
    def needs_name(cls, email: str) -> "JoinOut":
        return cls(status="needs_name", email=email)
