from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Participant, WishlistItem
from app.schemas import WishlistItemCreate, WishlistItemUpdate, WishlistItemOut
from app.services.links import amazon_search_link
import uuid

router = APIRouter()

def get_participant(token: str, db: Session) -> Participant:
    p = db.query(Participant).filter(Participant.participant_token == token).first()
    if not p:
        raise HTTPException(status_code=404, detail="Partecipante non trovato")
    return p

@router.post("/{participant_token}/wishlist", response_model=WishlistItemOut, status_code=201)
def add_item(participant_token: str, payload: WishlistItemCreate, db: Session = Depends(get_db)):
    participant = get_participant(participant_token, db)
    url = payload.url
    if not url and payload.theme:
        url = amazon_search_link(payload.theme, participant.event.budget)
    item = WishlistItem(
        id=str(uuid.uuid4()),
        participant_id=participant.id,
        title=payload.title,
        description=payload.description,
        url=url,
        theme=payload.theme,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{participant_token}/wishlist/{item_id}", response_model=WishlistItemOut)
def update_item(participant_token: str, item_id: str, payload: WishlistItemUpdate, db: Session = Depends(get_db)):
    participant = get_participant(participant_token, db)
    item = db.query(WishlistItem).filter(
        WishlistItem.id == item_id,
        WishlistItem.participant_id == participant.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Elemento non trovato")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    if not item.url and item.theme:
        item.url = amazon_search_link(item.theme, participant.event.budget)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{participant_token}/wishlist/{item_id}", status_code=204)
def delete_item(participant_token: str, item_id: str, db: Session = Depends(get_db)):
    participant = get_participant(participant_token, db)
    item = db.query(WishlistItem).filter(
        WishlistItem.id == item_id,
        WishlistItem.participant_id == participant.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Elemento non trovato")
    db.delete(item)
    db.commit()
