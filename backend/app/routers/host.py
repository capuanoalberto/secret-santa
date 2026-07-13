from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Event, EventStatus, Assignment, Participant
from app.schemas import HostDashboardOut, EventPublicOut, ParticipantOut, AssignmentOut, AssignmentManual
from app.services.assignment import generate_random_assignments
import uuid

router = APIRouter()

def get_event_by_host_token(host_token: str, db: Session) -> Event:
    event = db.query(Event).filter(Event.host_token == host_token).first()
    if not event:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    return event

@router.get("/{host_token}", response_model=HostDashboardOut)
def host_dashboard(host_token: str, db: Session = Depends(get_db)):
    event = get_event_by_host_token(host_token, db)
    assignments_out = [
        AssignmentOut(
            giver_id=a.giver_id,
            giver_name=a.giver.name,
            receiver_id=a.receiver_id,
            receiver_name=a.receiver.name,
        )
        for a in event.assignments
    ]
    return HostDashboardOut(
        event=EventPublicOut(
            id=event.id,
            name=event.name,
            host_name=event.host_name,
            status=event.status,
            budget=event.budget,
            event_date=event.event_date,
            participant_count=len(event.participants),
            join_token=event.join_token,
        ),
        participants=[ParticipantOut.model_validate(p) for p in event.participants],
        assignments=assignments_out,
    )

@router.post("/{host_token}/assign/random", status_code=200)
def assign_random(host_token: str, db: Session = Depends(get_db)):
    event = get_event_by_host_token(host_token, db)
    if len(event.participants) < 2:
        raise HTTPException(status_code=400, detail="Servono almeno 2 partecipanti")
    # Clear existing
    db.query(Assignment).filter(Assignment.event_id == event.id).delete()
    pairs = generate_random_assignments(event.participants)
    for giver, receiver in pairs:
        db.add(Assignment(
            id=str(uuid.uuid4()),
            event_id=event.id,
            giver_id=giver.id,
            receiver_id=receiver.id,
        ))
    event.status = EventStatus.LOCKED
    db.commit()
    return {"message": "Assegnazioni generate con successo"}

@router.post("/{host_token}/assign/manual", status_code=200)
def assign_manual(host_token: str, payload: AssignmentManual, db: Session = Depends(get_db)):
    event = get_event_by_host_token(host_token, db)
    participant_ids = {p.id for p in event.participants}
    for a in payload.assignments:
        if a["giver_id"] not in participant_ids or a["receiver_id"] not in participant_ids:
            raise HTTPException(status_code=400, detail="Partecipante non valido")
        if a["giver_id"] == a["receiver_id"]:
            raise HTTPException(status_code=400, detail="Un partecipante non può fare il regalo a sé stesso")
    db.query(Assignment).filter(Assignment.event_id == event.id).delete()
    for a in payload.assignments:
        db.add(Assignment(
            id=str(uuid.uuid4()),
            event_id=event.id,
            giver_id=a["giver_id"],
            receiver_id=a["receiver_id"],
        ))
    event.status = EventStatus.LOCKED
    db.commit()
    return {"message": "Assegnazioni manuali salvate"}

@router.patch("/{host_token}/status")
def set_status(host_token: str, status: EventStatus, db: Session = Depends(get_db)):
    event = get_event_by_host_token(host_token, db)
    if status == EventStatus.OPEN:
        db.query(Assignment).filter(Assignment.event_id == event.id).delete()
    event.status = status
    db.commit()
    return {"status": event.status}

@router.delete("/{host_token}/assignments")
def reset_assignments(host_token: str, db: Session = Depends(get_db)):
    event = get_event_by_host_token(host_token, db)
    db.query(Assignment).filter(Assignment.event_id == event.id).delete()
    event.status = EventStatus.OPEN
    db.commit()
    return {"message": "Assegnazioni resettate"}
