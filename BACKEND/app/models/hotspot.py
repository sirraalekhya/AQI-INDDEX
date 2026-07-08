from sqlalchemy import Column, DateTime, Float, Integer, String
from sqlalchemy.sql import func

from app.database.base import Base


class Hotspot(Base):
    __tablename__ = "hotspots"

    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    radius_km = Column(Float, default=1.0)
    priority_score = Column(Float, default=0.0)
    population_impact = Column(Integer, default=0)
    risk_level = Column(String(50), default="moderate")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
