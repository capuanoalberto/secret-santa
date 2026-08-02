"""Normalizzazione delle categorie delle idee regalo.

Le categorie sono testo libero: le voci sotto sono suggerimenti, non un elenco
chiuso. Proprio perché sono libere vanno normalizzate, altrimenti "Libri",
"libri" e " Libri " diventano tre etichette distinte e l'elenco dell'evento si
riempie di sinonimi invece di aiutare a orientarsi.
"""
import re

MAX_CATEGORIES = 5
MAX_LENGTH = 30
MIN_DESCRIPTION = 50

# Suggerimenti di partenza. L'emoji fa da decoro, il resto da etichetta.
SUGGESTED = [
    "📚 Libri",
    "🎮 Tech & Gaming",
    "🍳 Cucina",
    "👗 Moda",
    "🎨 Arte",
    "🌿 Benessere",
    "🏋️ Sport",
    "🎵 Musica",
    "🧸 Giochi",
    "✈️ Viaggi",
]


def _label(category: str) -> str:
    """La parte testuale, senza l'eventuale emoji iniziale."""
    parts = category.strip().split(" ", 1)
    if len(parts) == 2 and not parts[0][:1].isalnum():
        return parts[1]
    return category.strip()


def _key(category: str) -> str:
    """Chiave di confronto: senza emoji, minuscola, spazi compattati."""
    return re.sub(r"\s+", " ", _label(category)).strip().casefold()


# "libri" e "📚 Libri" devono ricondurre alla stessa voce canonica.
_CANONICAL = {_key(s): s for s in SUGGESTED}


class TooManyCategories(ValueError):
    pass


class CategoryTooLong(ValueError):
    pass


def normalize(raw: list[str]) -> list[str]:
    """Ripulisce, deduplica e riconduce ai suggerimenti quando coincidono.

    Solleva se i limiti vengono superati: silenziosamente troncare significa
    salvare qualcosa di diverso da quello che la persona ha scritto.
    """
    seen: dict[str, str] = {}

    for item in raw:
        cleaned = re.sub(r"\s+", " ", (item or "").strip())
        if not cleaned:
            continue
        if len(cleaned) > MAX_LENGTH:
            raise CategoryTooLong(f"«{cleaned}» supera i {MAX_LENGTH} caratteri")

        key = _key(cleaned)
        if not key:
            continue
        # Il primo vince; una corrispondenza con un suggerimento lo sostituisce.
        seen.setdefault(key, _CANONICAL.get(key, cleaned))

    if not seen:
        raise ValueError("Serve almeno una categoria")
    if len(seen) > MAX_CATEGORIES:
        raise TooManyCategories(f"Massimo {MAX_CATEGORIES} categorie per idea")

    return list(seen.values())
