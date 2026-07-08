import enum
from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String, Text, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.base import Base


class PollutionCategory(str, enum.Enum):
    smoke = "smoke"
    dust = "dust"
    garbage_fire = "garbage_fire"
    construction_dust = "construction_dust"
    industrial_pollution = "industrial_pollution"


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(Enum(PollutionCategory), nullable=False)
    severity_score = Column(Float, default=0.0)
    estimated_aqi_impact = Column(Float, default=0.0)
    status = Column(String(50), default="pending")
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    user = relationship("User", back_populates="reports")
    location = relationship("Location", back_populates="reports")
    images = relationship("Image", back_populates="report")
