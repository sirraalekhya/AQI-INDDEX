from fastapi import APIRouter

from app.api.v1.endpoints import auth, reports, ai, health, municipal, analytics, notifications, admin

router = APIRouter()
router.include_router(auth.router, prefix="/auth", tags=["authentication"])
router.include_router(reports.router, prefix="/reports", tags=["reports"])
router.include_router(ai.router, prefix="/ai", tags=["ai"])
router.include_router(health.router, prefix="/health", tags=["health"])
router.include_router(municipal.router, prefix="/municipal", tags=["municipal"])
router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router = router