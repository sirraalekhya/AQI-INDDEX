from sqlalchemy import Column, Float, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.base import Base


class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    address = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    description = Column(Text, nullable=True)

    reports = relationship("Report", back_populates="location")
