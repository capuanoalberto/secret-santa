from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Event, EventStatus
from app.schemas import EventCreate, EventCreateOut, EventPublicOut
import uuid

router = APIRouter()

@router.post("", response_model=EventCreateOut, status_code=201)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    event = Event(
        id=str(uuid.uuid4()),
        name=payload.name,
        host_name=payload.host_name,
        host_token=str(uuid.uuid4()),
        join_token=str(uuid.uuid4()),
        budget=payload.budget,
        event_date=payload.event_date,
        status=EventStatus.OPEN,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

@router.get("/{join_token}", response_model=EventPublicOut)
def get_event(join_token: str, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.join_token == join_token).first()
    if not event:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    return EventPublicOut(
        id=event.id,
        name=event.name,
        host_name=event.host_name,
        status=event.status,
        budget=event.budget,
        event_date=event.event_date,
        participant_count=len(event.participants),
    )
