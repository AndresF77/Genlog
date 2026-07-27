import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.carrier_service import normalize_city, search_carriers

client = TestClient(app)


class TestNormalizeCity:
    @pytest.mark.parametrize(
        "input_city,expected",
        [
            ("NYC", "New York City"),
            ("New York", "New York City"),
            ("New York City", "New York City"),
            ("Washington", "Washington DC"),
            ("Washington DC", "Washington DC"),
            ("Washington D.C.", "Washington DC"),
            ("SF", "San Francisco"),
            ("San Francisco", "San Francisco"),
            ("LA", "Los Angeles"),
            ("Los Angeles", "Los Angeles"),
        ],
    )
    def test_alias_normalization(self, input_city: str, expected: str) -> None:
        assert normalize_city(input_city) == expected

    def test_unknown_city_passthrough(self) -> None:
        assert normalize_city("Chicago") == "Chicago"


class TestSearchCarriers:
    def test_nyc_to_washington_dc(self) -> None:
        from_city, to_city, carriers = search_carriers("NYC", "Washington DC")
        assert from_city == "New York City"
        assert to_city == "Washington DC"
        assert len(carriers) == 3
        assert carriers[0].name == "Knight-Swift Transport Services"
        assert carriers[0].trucks_per_day == 10

    def test_san_francisco_to_los_angeles(self) -> None:
        from_city, to_city, carriers = search_carriers("SF", "LA")
        assert from_city == "San Francisco"
        assert to_city == "Los Angeles"
        assert len(carriers) == 3
        assert carriers[0].name == "XPO Logistics"
        assert carriers[0].trucks_per_day == 9

    def test_default_route(self) -> None:
        _, _, carriers = search_carriers("Chicago", "Miami")
        assert len(carriers) == 2
        assert carriers[0].name == "UPS Inc."
        assert carriers[0].trucks_per_day == 11
        assert carriers[1].name == "FedEx Corp"
        assert carriers[1].trucks_per_day == 9

    def test_reverse_route_matches(self) -> None:
        _, _, carriers = search_carriers("Washington DC", "New York City")
        assert carriers[0].name == "Knight-Swift Transport Services"


class TestHealthEndpoint:
    def test_health_check(self) -> None:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestCarrierSearchEndpoint:
    def test_carrier_search_success(self) -> None:
        response = client.post(
            "/api/carriers/search",
            json={"from_city": "New York City", "to_city": "Washington DC"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["from_city"] == "New York City"
        assert data["to_city"] == "Washington DC"
        assert len(data["carriers"]) == 3

    def test_carrier_search_empty_fields(self) -> None:
        response = client.post(
            "/api/carriers/search",
            json={"from_city": "  ", "to_city": "Washington DC"},
        )
        assert response.status_code == 400
