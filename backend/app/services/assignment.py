import random
from typing import TypeVar

T = TypeVar("T")

def generate_random_assignments(participants: list) -> list[tuple]:
    """
    Generates a derangement (no one is assigned to themselves).
    Retries until a valid permutation is found — statistically fast for n >= 2.
    """
    if len(participants) < 2:
        raise ValueError("Servono almeno 2 partecipanti")
    for _ in range(1000):
        shuffled = participants[:]
        random.shuffle(shuffled)
        if all(a.id != b.id for a, b in zip(participants, shuffled)):
            return list(zip(participants, shuffled))
    raise RuntimeError("Impossibile generare assegnazioni valide")
