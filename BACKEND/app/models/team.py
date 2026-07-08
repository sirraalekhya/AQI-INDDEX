from sqlalchemy import Column, DateTime, Integer, String
from sqlalchemy.sql import func

from app.database.base import Base


class MunicipalTeam(Base):
    __tablename__ = "municipal_teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    specialty = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
