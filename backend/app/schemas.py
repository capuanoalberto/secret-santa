from pydantic import BaseModel, EmailStr
from typing import Optional
from app.models import EventStatus

# Wishlist
class WishlistItemCreate(BaseModel):
    title: str
    description: Optional[str] = None
    theme: Optional[str] = None

class WishlistItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    theme: Optional[str] = None

class WishlistItemOut(BaseModel):
    id: str
    title: str
    description: Optional[str]
    theme: Optional[str]
    model_config = {"from_attributes": True}

# Participant
class ParticipantOut(BaseModel):
    id: str
    name: str
    wishlist_items: list[WishlistItemOut] = []
    model_config = {"from_attributes": True}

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
    model_config = {"from_attributes": True}

class MeOut(BaseModel):
    participant_id: str
    name: str
    event_name: str
    event_status: EventStatus
    budget: Optional[int]
    event_date: Optional[str]
    wishlist_items: list[WishlistItemOut]
    receiver: Optional[ReceiverInfo] = None

class JoinRequest(BaseModel):
    name: str
    email: EmailStr

class JoinOut(BaseModel):
    participant_token: str
    participant_id: str
    name: str
    email: EmailStr

    @classmethod
    def from_participant(cls, participant) -> "JoinOut":
        return cls(
            participant_token=participant.participant_token,
            participant_id=participant.id,
            name=participant.name,
            email=participant.email,
        )
