from pydantic import BaseModel


class PredictionRequest(BaseModel):
    historical_aqi: list[float]
    weather: dict[str, float]
    citizen_reports: int
    sensor_data: dict[str, float]
    horizon_hours: int = 6


class PredictionResponse(BaseModel):
    horizon_hours: int
    predicted_aqi: float
    confidence: float
    trend: str
    explanation: str
    feature_importance: dict[str, float]
    risk_explanation: str
