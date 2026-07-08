from sqlalchemy.orm import Session

from app.models.location import Location
from app.models.report import Report


class ReportRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, *, user_id: int, title: str, description: str | None, category: str, severity_score: float, estimated_aqi_impact: float, latitude: float, longitude: float, address: str | None) -> Report:
        location = Location(latitude=latitude, longitude=longitude, address=address)
        self.db.add(location)
        self.db.commit()
        self.db.refresh(location)

        report = Report(
            title=title,
            description=description,
            category=category,
            severity_score=severity_score,
            estimated_aqi_impact=estimated_aqi_impact,
            user_id=user_id,
            location_id=location.id,
        )
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)
        return report

    def list_for_user(self, user_id: int) -> list[Report]:
        return self.db.query(Report).filter(Report.user_id == user_id).all()
