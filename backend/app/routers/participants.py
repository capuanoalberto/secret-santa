from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Participant, Event, EventStatus
from app.schemas import JoinRequest, JoinOut, MeOut, ReceiverInfo, WishlistItemOut
import uuid

router = APIRouter()

@router.post("/join/{join_token}", response_model=JoinOut, status_code=201)
def join_event(join_token: str, payload: JoinRequest, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.join_token == join_token).first()
    if not event:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    name_stripped = payload.name.strip()
    if not name_stripped:
        raise HTTPException(status_code=400, detail="Il nome non può essere vuoto")
    existing = db.query(Participant).filter(
        Participant.event_id == event.id,
        Participant.name == name_stripped,
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="Nome già in uso in questo evento")
    participant = Participant(
        id=str(uuid.uuid4()),
        event_id=event.id,
        name=name_stripped,
        participant_token=str(uuid.uuid4()),
    )
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return JoinOut(
        participant_token=participant.participant_token,
        participant_id=participant.id,
        name=participant.name,
    )

@router.get("/{participant_token}", response_model=MeOut)
def get_me(participant_token: str, db: Session = Depends(get_db)):
    participant = db.query(Participant).filter(
        Participant.participant_token == participant_token
    ).first()
    if not participant:
        raise HTTPException(status_code=404, detail="Partecipante non trovato")
    event = participant.event
    receiver_info = None
    if event.status == EventStatus.LOCKED and participant.given_assignment:
        recv = participant.given_assignment.receiver
        receiver_info = ReceiverInfo(
            name=recv.name,
            wishlist_items=[WishlistItemOut.model_validate(w) for w in recv.wishlist_items],
        )
    return MeOut(
        participant_id=participant.id,
        name=participant.name,
        event_name=event.name,
        event_status=event.status,
        budget=event.budget,
        event_date=event.event_date,
        wishlist_items=[WishlistItemOut.model_validate(w) for w in participant.wishlist_items],
        receiver=receiver_info,
    )
