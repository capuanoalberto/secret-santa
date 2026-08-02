from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_event_by_host_token
from app.models import Assignment, Event, EventStatus
from app.schemas import (
    AssignmentManual,
    AssignmentOut,
    EventPublicOut,
    HostDashboardOut,
    ParticipantOut,
)
from app.services.assignment import generate_random_assignments

router = APIRouter()


def _clear_assignments(event: Event, db: Session) -> None:
    db.query(Assignment).filter(Assignment.event_id == event.id).delete()


def _save_assignments(event: Event, pairs: list[tuple[str, str]], db: Session) -> None:
    """Sostituisce le assegnazioni dell'evento e lo blocca."""
    _clear_assignments(event, db)
    for giver_id, receiver_id in pairs:
        db.add(Assignment(event_id=event.id, giver_id=giver_id, receiver_id=receiver_id))
    event.status = EventStatus.LOCKED
    db.commit()


@router.get("/{host_token}", response_model=HostDashboardOut)
def host_dashboard(event: Event = Depends(get_event_by_host_token)):
    return HostDashboardOut(
        event=EventPublicOut.from_event(event, include_join_token=True),
        participants=[ParticipantOut.from_participant(p) for p in event.participants],
        assignments=[AssignmentOut.from_assignment(a) for a in event.assignments],
    )


@router.post("/{host_token}/assign/random", status_code=200)
def assign_random(event: Event = Depends(get_event_by_host_token), db: Session = Depends(get_db)):
    if len(event.participants) < 2:
        raise HTTPException(status_code=400, detail="Servono almeno 2 partecipanti")
    pairs = generate_random_assignments(event.participants)
    _save_assignments(event, [(g.id, r.id) for g, r in pairs], db)
    return {"message": "Assegnazioni generate con successo"}


@router.post("/{host_token}/assign/manual", status_code=200)
def assign_manual(
    payload: AssignmentManual,
    event: Event = Depends(get_event_by_host_token),
    db: Session = Depends(get_db),
):
    participant_ids = {p.id for p in event.participants}
    givers: set[str] = set()
    receivers: set[str] = set()

    for pair in payload.assignments:
        if pair.giver_id not in participant_ids or pair.receiver_id not in participant_ids:
            raise HTTPException(status_code=400, detail="Partecipante non valido")
        if pair.giver_id == pair.receiver_id:
            raise HTTPException(
                status_code=400,
                detail="Un partecipante non può fare il regalo a sé stesso",
            )
        if pair.giver_id in givers:
            raise HTTPException(
                status_code=400, detail="Un partecipante non può comparire due volte come mittente"
            )
        if pair.receiver_id in receivers:
            raise HTTPException(
                status_code=400, detail="Un partecipante non può ricevere due regali"
            )
        givers.add(pair.giver_id)
        receivers.add(pair.receiver_id)

    _save_assignments(event, [(p.giver_id, p.receiver_id) for p in payload.assignments], db)
    return {"message": "Assegnazioni manuali salvate"}


@router.patch("/{host_token}/status")
def set_status(
    status: EventStatus,
    event: Event = Depends(get_event_by_host_token),
    db: Session = Depends(get_db),
):
    if status == EventStatus.OPEN:
        _clear_assignments(event, db)
    event.status = status
    db.commit()
    return {"status": event.status}


@router.delete("/{host_token}/assignments")
def reset_assignments(
    event: Event = Depends(get_event_by_host_token), db: Session = Depends(get_db)
):
    _clear_assignments(event, db)
    event.status = EventStatus.OPEN
    db.commit()
    return {"message": "Assegnazioni resettate"}
