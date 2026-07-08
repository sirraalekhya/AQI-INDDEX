from app.schemas.prediction import PredictionRequest, PredictionResponse


class AIService:
    def analyze_image(self, image_path: str) -> dict:
        return {
            "detected_category": "smoke",
            "confidence": 0.91,
            "severity_score": 0.78,
            "estimated_aqi_impact": 54.2,
            "bounding_boxes": [{"x": 10, "y": 20, "width": 120, "height": 90}],
            "annotated_image_url": f"/uploads/{image_path}",
        }

    def predict_aqi(self, payload: PredictionRequest) -> PredictionResponse:
        base = sum(payload.historical_aqi[-3:]) / max(len(payload.historical_aqi), 1)
        predicted = base + payload.weather.get("temperature", 0) * 0.1 + payload.citizen_reports * 0.5
        return PredictionResponse(
            horizon_hours=payload.horizon_hours,
            predicted_aqi=round(predicted, 2),
            confidence=0.86,
            trend="rising",
            explanation="Model combines AQI history, weather, and citizen signals.",
            feature_importance={"historical_aqi": 0.45, "weather": 0.25, "citizen_reports": 0.2, "sensor_data": 0.1},
            risk_explanation="Elevated smoke activity and high temperature increase exposure risk.",
        )
