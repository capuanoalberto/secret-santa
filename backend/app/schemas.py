from pydantic import BaseModel, HttpUrl
from typing import Optional
from datetime import datetime
from app.models import EventStatus

# Wishlist
class WishlistItemCreate(BaseModel):
    title: str
    description: Optional[str] = None
    url: Optional[str] = None
    theme: Optional[str] = None

class WishlistItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    url: Optional[str] = None
    theme: Optional[str] = None

class WishlistItemOut(BaseModel):
    id: str
    title: str
    description: Optional[str]
    url: Optional[str]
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

class EventCreateOut(BaseModel):
    id: str
    name: str
    host_token: str
    join_token: str
    model_config = {"from_attributes": True}

# Assignment
class AssignmentManual(BaseModel):
    assignments: list[dict]  # [{giver_id, receiver_id}]

class AssignmentOut(BaseModel):
    giver_id: str
    giver_name: str
    receiver_id: str
    receiver_name: str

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

class JoinRequest(BaseModel):
    name: str

class JoinOut(BaseModel):
    participant_token: str
    participant_id: str
    name: str
