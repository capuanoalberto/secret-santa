import random

MAX_SHUFFLE_ATTEMPTS = 1000


def generate_random_assignments(participants: list) -> list[tuple]:
    """
    Genera un derangement (nessuno viene assegnato a sé stesso).
    Rimescola finché non trova una permutazione valida — statisticamente
    veloce per n >= 2 (probabilità di successo ~1/e a ogni tentativo).
    """
    if len(participants) < 2:
        raise ValueError("Servono almeno 2 partecipanti")
    for _ in range(MAX_SHUFFLE_ATTEMPTS):
        shuffled = participants[:]
        random.shuffle(shuffled)
        if all(a.id != b.id for a, b in zip(participants, shuffled)):
            return list(zip(participants, shuffled))
    raise RuntimeError("Impossibile generare assegnazioni valide")
