from fastapi import APIRouter

router = APIRouter()


@router.get("/dashboard", summary="Get admin dashboard overview")
def get_dashboard() -> dict:
    return {"users": 1240, "reports": 312, "alerts": 8, "system_health": "stable"}
