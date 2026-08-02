from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_event_by_join_token, get_participant_by_token
from app.models import Event, EventStatus, Participant, User
from app.schemas import JoinOut, JoinRequest, MeOut, ReceiverInfo, WishlistItemOut

router = APIRouter()


def _participate(event: Event, user: User, db: Session) -> Participant:
    """Aggancia l'account all'evento, o restituisce la presenza già esistente."""
    existing = db.query(Participant).filter(
        Participant.event_id == event.id,
        Participant.user_id == user.id,
    ).first()
    if existing:
        return existing

    participant = Participant(event_id=event.id, user_id=user.id)
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return participant


@router.post("/join/{join_token}", response_model=JoinOut)
def join_event(
    payload: JoinRequest,
    response: Response,
    event: Event = Depends(get_event_by_join_token),
    db: Session = Depends(get_db),
):
    """Accesso in due passi.

    Con la sola email: chi è già registrato entra subito, e il nome scelto a suo
    tempo resta intoccato. Chi non lo è riceve `needs_name` e viene richiamato
    con il nome da mostrare.
    """
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()

    if user is None:
        display_name = (payload.display_name or "").strip()
        if not display_name:
            return JoinOut.needs_name(email)

        user = User(email=email, display_name=display_name)
        db.add(user)
        try:
            db.commit()
        except IntegrityError:
            # Due schede aperte insieme sullo stesso indirizzo: la seconda
            # ricomincia invece di creare un secondo account.
            db.rollback()
            raise HTTPException(
                status_code=409,
                detail="Questa email è stata appena registrata: riprova a entrare.",
            )
        db.refresh(user)
        response.status_code = 201

    return JoinOut.joined(_participate(event, user, db))


@router.get("/{participant_token}", response_model=MeOut)
def get_me(participant: Participant = Depends(get_participant_by_token)):
    event = participant.event
    receiver_info = None
    if event.status == EventStatus.LOCKED and participant.given_assignment:
        receiver = participant.given_assignment.receiver
        receiver_info = ReceiverInfo(
            name=receiver.name,
            wishlist_items=[WishlistItemOut.from_item(w) for w in receiver.wishlist_items],
        )
    return MeOut(
        participant_id=participant.id,
        name=participant.name,
        event_name=event.name,
        event_status=event.status,
        budget=event.budget,
        event_date=event.event_date,
        wishlist_items=[WishlistItemOut.from_item(w) for w in participant.wishlist_items],
        receiver=receiver_info,
    )
