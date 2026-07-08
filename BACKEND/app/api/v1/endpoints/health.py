from fastapi import APIRouter

from app.schemas.health import HealthAdviceResponse

router = APIRouter()


@router.get("/advisory", response_model=HealthAdviceResponse, summary="Get health advisory for AQI")
def get_health_advisory(aqi: float) -> HealthAdviceResponse:
    return HealthAdviceResponse(
        aqi_value=aqi,
        advisory="Limit prolonged outdoor activity." if aqi > 100 else "Air quality is acceptable.",
        mask_recommendation="N95 mask recommended" if aqi > 150 else "Mask optional",
        outdoor_advice="Avoid strenuous exercise outdoors" if aqi > 120 else "Enjoy outdoor activities with caution",
        children_warning=aqi > 120,
        senior_warning=aqi > 140,
        asthma_warning=aqi > 100,
    )
