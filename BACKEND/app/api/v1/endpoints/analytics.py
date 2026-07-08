from fastapi import APIRouter

router = APIRouter()


@router.get("/summary", summary="Get analytics summary")
def get_summary() -> dict:
    return {
        "daily_aqi": 112,
        "weekly_aqi": 118,
        "monthly_aqi": 109,
        "resolved_incidents": 14,
        "citizen_participation": 84,
    }
