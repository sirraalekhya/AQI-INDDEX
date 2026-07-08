from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.sql import func

from app.database.base import Base


class SatelliteData(Base):
    __tablename__ = "satellite_data"

    id = Column(Integer, primary_key=True, index=True)
    scene_id = Column(String(255), nullable=False)
    metadata_text = Column(Text, nullable=True)
    detected_burn_area = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
