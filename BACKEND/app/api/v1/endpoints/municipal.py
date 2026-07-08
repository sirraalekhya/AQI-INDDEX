from fastapi import APIRouter

router = APIRouter()


@router.get("/alerts", summary="List live municipal alerts")
def get_live_alerts() -> dict:
    return {"alerts": [{"id": 1, "status": "open", "severity": "high"}]}


@router.post("/incidents/{incident_id}/assign-team", summary="Assign a response team")
def assign_team(incident_id: int) -> dict:
    return {"incident_id": incident_id, "status": "assigned"}
