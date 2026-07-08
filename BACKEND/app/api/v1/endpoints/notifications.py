from fastapi import APIRouter

router = APIRouter()


@router.post("/send", summary="Send a notification")
def send_notification() -> dict:
    return {"status": "queued"}
