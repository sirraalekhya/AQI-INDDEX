from sqlalchemy import Column, DateTime, Float, Integer, String
from sqlalchemy.sql import func

from app.database.base import Base


class SensorData(Base):
    __tablename__ = "sensor_data"

    id = Column(Integer, primary_key=True, index=True)
    station_name = Column(String(255), nullable=False)
    pm25 = Column(Float, default=0.0)
    pm10 = Column(Float, default=0.0)
    co = Column(Float, default=0.0)
    no2 = Column(Float, default=0.0)
    so2 = Column(Float, default=0.0)
    o3 = Column(Float, default=0.0)
    aqi = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
