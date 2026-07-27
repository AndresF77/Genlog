from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.models import CarrierSearchRequest, CarrierSearchResponse, HealthResponse
from app.services.carrier_service import search_carriers

app = FastAPI(
    title="Genlogs Portal API",
    description="Carrier search API for the Genlogs portal simulation",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(status="ok")


@app.post("/api/carriers/search", response_model=CarrierSearchResponse)
def carrier_search(request: CarrierSearchRequest) -> CarrierSearchResponse:
    from_city = request.from_city.strip()
    to_city = request.to_city.strip()

    if not from_city or not to_city:
        raise HTTPException(status_code=400, detail="Both from_city and to_city are required")

    normalized_from, normalized_to, carriers = search_carriers(from_city, to_city)

    return CarrierSearchResponse(
        from_city=normalized_from,
        to_city=normalized_to,
        carriers=carriers,
    )
