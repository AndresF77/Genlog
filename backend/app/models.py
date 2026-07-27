from pydantic import BaseModel, Field


class CarrierSearchRequest(BaseModel):
    from_city: str = Field(..., min_length=1, description="Origin city name")
    to_city: str = Field(..., min_length=1, description="Destination city name")


class Carrier(BaseModel):
    name: str
    trucks_per_day: int


class CarrierSearchResponse(BaseModel):
    from_city: str
    to_city: str
    carriers: list[Carrier]


class HealthResponse(BaseModel):
    status: str
