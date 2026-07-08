from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class JWTHandler:
    @staticmethod
    def create_access_token(subject: str, expires_delta: timedelta | None = None) -> str:
        if expires_delta is None:
            expires_delta = timedelta(minutes=settings.access_token_expire_minutes)
        to_encode: dict[str, Any] = {"sub": subject, "exp": datetime.now(timezone.utc) + expires_delta}
        return jwt.encode(to_encode, settings.secret_key, algorithm="HS256")

    @staticmethod
    def create_refresh_token(subject: str) -> str:
        expires_delta = timedelta(days=settings.refresh_token_expire_days)
        to_encode: dict[str, Any] = {"sub": subject, "type": "refresh", "exp": datetime.now(timezone.utc) + expires_delta}
        return jwt.encode(to_encode, settings.secret_key, algorithm="HS256")

    @staticmethod
    def decode_token(token: str) -> dict[str, Any]:
        return jwt.decode(token, settings.secret_key, algorithms=["HS256"])


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)
