import urllib.parse

def amazon_search_link(theme: str, budget: int | None = None) -> str:
    query = theme
    if budget:
        query += f" sotto {budget} euro"
    params = urllib.parse.urlencode({"k": query})
    return f"https://www.amazon.it/s?{params}"
