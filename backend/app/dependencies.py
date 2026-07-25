"""Dipendenze FastAPI condivise: risoluzione delle entità a partire dai token."""
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event, Participant


def get_event_by_join_token(join_token: str, db: Session = Depends(get_db)) -> Event:
    event = db.query(Event).filter(Event.join_token == join_token).first()
    if not event:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    return event


def get_event_by_host_token(host_token: str, db: Session = Depends(get_db)) -> Event:
    event = db.query(Event).filter(Event.host_token == host_token).first()
    if not event:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    return event


def get_participant_by_token(participant_token: str, db: Session = Depends(get_db)) -> Participant:
    participant = db.query(Participant).filter(
        Participant.participant_token == participant_token
    ).first()
    if not participant:
        raise HTTPException(status_code=404, detail="Partecipante non trovato")
    return participant
