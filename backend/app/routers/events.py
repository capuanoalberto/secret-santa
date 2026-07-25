from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_event_by_join_token
from app.models import Event
from app.schemas import EventCreate, EventCreateOut, EventPublicOut

router = APIRouter()


@router.post("", response_model=EventCreateOut, status_code=201)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    # id, host_token e join_token sono generati dai default del modello.
    event = Event(
        name=payload.name,
        host_name=payload.host_name,
        budget=payload.budget,
        event_date=payload.event_date,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.get("/{join_token}", response_model=EventPublicOut)
def get_event(event: Event = Depends(get_event_by_join_token)):
    return EventPublicOut.from_event(event)
