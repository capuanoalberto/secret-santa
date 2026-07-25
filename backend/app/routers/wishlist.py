from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_participant_by_token
from app.models import Participant, WishlistItem
from app.schemas import WishlistItemCreate, WishlistItemOut, WishlistItemUpdate

router = APIRouter()


def _get_owned_item(item_id: str, participant: Participant, db: Session) -> WishlistItem:
    """Recupera un elemento verificando che appartenga al partecipante."""
    item = db.query(WishlistItem).filter(
        WishlistItem.id == item_id,
        WishlistItem.participant_id == participant.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Elemento non trovato")
    return item


@router.post("/{participant_token}/wishlist", response_model=WishlistItemOut, status_code=201)
def add_item(
    payload: WishlistItemCreate,
    participant: Participant = Depends(get_participant_by_token),
    db: Session = Depends(get_db),
):
    item = WishlistItem(participant_id=participant.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{participant_token}/wishlist/{item_id}", response_model=WishlistItemOut)
def update_item(
    item_id: str,
    payload: WishlistItemUpdate,
    participant: Participant = Depends(get_participant_by_token),
    db: Session = Depends(get_db),
):
    item = _get_owned_item(item_id, participant, db)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{participant_token}/wishlist/{item_id}", status_code=204)
def delete_item(
    item_id: str,
    participant: Participant = Depends(get_participant_by_token),
    db: Session = Depends(get_db),
):
    db.delete(_get_owned_item(item_id, participant, db))
    db.commit()
