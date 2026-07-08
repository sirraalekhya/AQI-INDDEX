from sqlalchemy import Column, DateTime, Float, Integer, String, Text, Boolean
from sqlalchemy.sql import func

from app.database.base import Base


class HealthAdvisory(Base):
    __tablename__ = "health_advisories"

    id = Column(Integer, primary_key=True, index=True)
    aqi_value = Column(Float, nullable=False)
    advice = Column(Text, nullable=False)
    mask_recommendation = Column(String(100), nullable=True)
    children_warning = Column(Boolean, default=False)
    senior_warning = Column(Boolean, default=False)
    asthma_warning = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
