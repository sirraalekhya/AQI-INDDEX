import logging

from app.database.base import Base
from app.database.session import engine
from app.models.user import User
from app.models.report import Report
from app.models.image import Image
from app.models.location import Location
from app.models.hotspot import Hotspot
from app.models.prediction import AQIPrediction
from app.models.weather import WeatherSnapshot
from app.models.sensor import SensorData
from app.models.satellite import SatelliteData
from app.models.notification import Notification
from app.models.resource import Resource
from app.models.assignment import Assignment
from app.models.team import MunicipalTeam
from app.models.health_advisory import HealthAdvisory
from app.models.leaderboard import LeaderboardEntry
from app.models.reward import Reward
from app.models.badge import Badge
from app.models.trust_score import TrustScore
from app.models.activity_log import ActivityLog
from app.models.audit_log import AuditLog

logger = logging.getLogger(__name__)


def init_db() -> None:
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:  # pragma: no cover - defensive startup behavior
        logger.warning("Database initialization skipped: %s", exc)
