from fastapi import APIRouter, UploadFile, File

from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.services.ai_service import AIService

router = APIRouter()


@router.post("/image-analysis", summary="Analyze uploaded pollution image")
async def analyze_image(file: UploadFile = File(...)) -> dict:
    service = AIService()
    return service.analyze_image(file.filename)


@router.post("/predict-aqi", response_model=PredictionResponse, summary="Predict AQI for a future horizon")
def predict_aqi(payload: PredictionRequest) -> PredictionResponse:
    service = AIService()
    return service.predict_aqi(payload)
