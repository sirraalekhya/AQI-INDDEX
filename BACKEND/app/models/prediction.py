from sqlalchemy import Column, DateTime, Float, Integer, String, Text
from sqlalchemy.sql import func

from app.database.base import Base


class AQIPrediction(Base):
    __tablename__ = "aqi_predictions"

    id = Column(Integer, primary_key=True, index=True)
    horizon_hours = Column(Integer, nullable=False)
    predicted_aqi = Column(Float, nullable=False)
    confidence = Column(Float, default=0.0)
    trend = Column(String(50), nullable=True)
    explanation = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
