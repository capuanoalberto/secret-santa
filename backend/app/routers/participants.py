from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_event_by_join_token, get_participant_by_token
from app.models import Event, EventStatus, Participant
from app.schemas import JoinOut, JoinRequest, MeOut, ReceiverInfo, WishlistItemOut

router = APIRouter()


@router.post("/join/{join_token}", response_model=JoinOut, status_code=201)
def join_event(
    payload: JoinRequest,
    event: Event = Depends(get_event_by_join_token),
    db: Session = Depends(get_db),
):
    name = payload.name.strip()
    email = payload.email.strip().lower()
    if not name:
        raise HTTPException(status_code=400, detail="Il nome non può essere vuoto")

    # L'email fa da identità leggera: chi rientra con la stessa email
    # riprende il proprio token invece di creare un doppione.
    existing = db.query(Participant).filter(
        Participant.event_id == event.id,
        Participant.email == email,
    ).first()

    if existing:
        if existing.name != name:
            existing.name = name
            db.commit()
            db.refresh(existing)
        return JoinOut.from_participant(existing)

    participant = Participant(event_id=event.id, name=name, email=email)
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return JoinOut.from_participant(participant)


@router.get("/{participant_token}", response_model=MeOut)
def get_me(participant: Participant = Depends(get_participant_by_token)):
    event = participant.event
    receiver_info = None
    if event.status == EventStatus.LOCKED and participant.given_assignment:
        receiver_info = ReceiverInfo.model_validate(participant.given_assignment.receiver)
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
