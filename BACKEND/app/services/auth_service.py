from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import JWTHandler, verify_password
from app.repositories.user_repository import UserRepository
from app.schemas.user import Token


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)

    def login(self, email: str, password: str) -> Token:
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        access_token = JWTHandler.create_access_token(str(user.id))
        refresh_token = JWTHandler.create_refresh_token(str(user.id))
        return Token(access_token=access_token, refresh_token=refresh_token)

    def signup(self, *, email: str, password: str, full_name: str) -> Token:
        if self.user_repo.get_by_email(email):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
        user = self.user_repo.create(email=email, password=password, full_name=full_name)
        access_token = JWTHandler.create_access_token(str(user.id))
        refresh_token = JWTHandler.create_refresh_token(str(user.id))
        return Token(access_token=access_token, refresh_token=refresh_token)
