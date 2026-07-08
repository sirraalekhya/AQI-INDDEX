from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

from app.models.report import PollutionCategory


class ReportBase(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    description: Optional[str] = None
    category: PollutionCategory
    severity_score: float = 0.0
    estimated_aqi_impact: float = 0.0


class ReportCreate(ReportBase):
    latitude: float
    longitude: float
    address: Optional[str] = None


class ReportRead(ReportBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
