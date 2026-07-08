from app.repositories.report_repository import ReportRepository
from app.schemas.report import ReportCreate


class ReportService:
    def __init__(self, db):
        self.db = db
        self.report_repo = ReportRepository(db)

    def create_report(self, *, user_id: int, report_in: ReportCreate) -> dict:
        report = self.report_repo.create(
            user_id=user_id,
            title=report_in.title,
            description=report_in.description,
            category=report_in.category.value,
            severity_score=report_in.severity_score,
            estimated_aqi_impact=report_in.estimated_aqi_impact,
            latitude=report_in.latitude,
            longitude=report_in.longitude,
            address=report_in.address,
        )
        return {"id": report.id, "status": report.status}

    def get_my_reports(self, user_id: int) -> list:
        return self.report_repo.list_for_user(user_id)
