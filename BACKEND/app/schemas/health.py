from pydantic import BaseModel


class HealthAdviceResponse(BaseModel):
    aqi_value: float
    advisory: str
    mask_recommendation: str
    outdoor_advice: str
    children_warning: bool
    senior_warning: bool
    asthma_warning: bool
