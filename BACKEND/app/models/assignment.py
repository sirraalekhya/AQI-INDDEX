from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.sql import func

from app.database.base import Base


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    team_id = Column(Integer, ForeignKey("municipal_teams.id"), nullable=False)
    status = Column(String(50), default="assigned")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
