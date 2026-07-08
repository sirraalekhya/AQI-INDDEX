from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.report import ReportCreate, ReportRead
from app.services.report_service import ReportService

router = APIRouter()


@router.post("", response_model=dict, summary="Create a pollution report")
def create_report(payload: ReportCreate, db: Session = Depends(get_db)) -> dict:
    service = ReportService(db)
    return service.create_report(user_id=1, report_in=payload)


@router.get("/me", response_model=list[ReportRead], summary="List current user's reports")
def get_my_reports(db: Session = Depends(get_db)) -> list[ReportRead]:
    service = ReportService(db)
    return service.get_my_reports(user_id=1)
