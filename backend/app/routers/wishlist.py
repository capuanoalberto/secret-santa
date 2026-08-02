from collections import Counter

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_participant_by_token
from app.models import Participant, WishlistItem, WishlistItemCategory
from app.schemas import (
    CategorySuggestionsOut,
    WishlistIdeaCreate,
    WishlistIdeaUpdate,
    WishlistItemOut,
)
from app.services.categories import SUGGESTED

router = APIRouter()


@router.get("/{participant_token}/categories", response_model=CategorySuggestionsOut)
def category_suggestions(participant: Participant = Depends(get_participant_by_token)):
    """Categorie già usate nell'evento, dalla più frequente.

    Sta sotto il token del partecipante e non sotto quello d'invito: chi compila
    la propria lista è già autenticato, e il join token non ha motivo di
    circolare nella pagina personale.
    """
    counter = Counter(
        category.category
        for other in participant.event.participants
        for item in other.wishlist_items
        for category in item.categories
    )
    used = [category for category, _ in counter.most_common()]
    return CategorySuggestionsOut(
        used=used,
        suggested=[s for s in SUGGESTED if s not in used],
    )


def _get_owned_item(item_id: str, participant: Participant, db: Session) -> WishlistItem:
    """Recupera un elemento verificando che appartenga al partecipante."""
    item = db.query(WishlistItem).filter(
        WishlistItem.id == item_id,
        WishlistItem.participant_id == participant.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Idea non trovata")
    return item


def _set_categories(item: WishlistItem, categories: list[str]) -> None:
    """Le categorie arrivano già normalizzate dallo schema, nell'ordine scelto."""
    item.categories = [
        WishlistItemCategory(category=c, position=index)
        for index, c in enumerate(categories)
    ]


@router.post("/{participant_token}/wishlist", response_model=WishlistItemOut, status_code=201)
def add_item(
    payload: WishlistIdeaCreate,
    participant: Participant = Depends(get_participant_by_token),
    db: Session = Depends(get_db),
):
    item = WishlistItem(participant_id=participant.id, description=payload.description)
    _set_categories(item, payload.categories)
    db.add(item)
    db.commit()
    db.refresh(item)
    return WishlistItemOut.from_item(item)


@router.put("/{participant_token}/wishlist/{item_id}", response_model=WishlistItemOut)
def update_item(
    item_id: str,
    payload: WishlistIdeaUpdate,
    participant: Participant = Depends(get_participant_by_token),
    db: Session = Depends(get_db),
):
    item = _get_owned_item(item_id, participant, db)
    item.description = payload.description
    _set_categories(item, payload.categories)
    db.commit()
    db.refresh(item)
    return WishlistItemOut.from_item(item)


@router.delete("/{participant_token}/wishlist/{item_id}", status_code=204)
def delete_item(
    item_id: str,
    participant: Participant = Depends(get_participant_by_token),
    db: Session = Depends(get_db),
):
    db.delete(_get_owned_item(item_id, participant, db))
    db.commit()
