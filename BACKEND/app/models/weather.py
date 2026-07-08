from sqlalchemy import Column, DateTime, Float, Integer, String
from sqlalchemy.sql import func

from app.database.base import Base


class WeatherSnapshot(Base):
    __tablename__ = "weather_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    city = Column(String(255), nullable=False)
    temperature_c = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    pressure_hpa = Column(Float, nullable=False)
    rainfall_mm = Column(Float, default=0.0)
    wind_speed_kmh = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
