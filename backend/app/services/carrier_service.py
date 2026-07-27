from app.models import Carrier

CITY_ALIASES: dict[str, str] = {
    "nyc": "New York City",
    "new york": "New York City",
    "new york city": "New York City",
    "washington": "Washington DC",
    "washington dc": "Washington DC",
    "washington d.c.": "Washington DC",
    "washington d.c": "Washington DC",
    "sf": "San Francisco",
    "san francisco": "San Francisco",
    "la": "Los Angeles",
    "los angeles": "Los Angeles",
}

ROUTE_CARRIERS: dict[tuple[str, str], list[Carrier]] = {
    ("New York City", "Washington DC"): [
        Carrier(name="Knight-Swift Transport Services", trucks_per_day=10),
        Carrier(name="J.B. Hunt Transport Services Inc", trucks_per_day=7),
        Carrier(name="YRC Worldwide", trucks_per_day=5),
    ],
    ("San Francisco", "Los Angeles"): [
        Carrier(name="XPO Logistics", trucks_per_day=9),
        Carrier(name="Schneider", trucks_per_day=6),
        Carrier(name="Landstar Systems", trucks_per_day=2),
    ],
}

DEFAULT_CARRIERS: list[Carrier] = [
    Carrier(name="UPS Inc.", trucks_per_day=11),
    Carrier(name="FedEx Corp", trucks_per_day=9),
]


def normalize_city(city: str) -> str:
    """Normalize city name using alias map; return title-cased input if no alias."""
    key = city.strip().lower()
    return CITY_ALIASES.get(key, city.strip())


def search_carriers(from_city: str, to_city: str) -> tuple[str, str, list[Carrier]]:
    """Return normalized cities and matching carrier list for the route."""
    normalized_from = normalize_city(from_city)
    normalized_to = normalize_city(to_city)

    route_key = (normalized_from, normalized_to)
    reverse_key = (normalized_to, normalized_from)

    if route_key in ROUTE_CARRIERS:
        carriers = ROUTE_CARRIERS[route_key]
    elif reverse_key in ROUTE_CARRIERS:
        carriers = ROUTE_CARRIERS[reverse_key]
    else:
        carriers = DEFAULT_CARRIERS

    return normalized_from, normalized_to, list(carriers)
