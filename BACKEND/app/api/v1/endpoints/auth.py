from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.user import Token, UserCreate, UserLogin, UserRead
from app.services.auth_service import AuthService

router = APIRouter()


@router.post("/signup", response_model=Token, summary="Register a new user")
def signup(payload: UserCreate, db: Session = Depends(get_db)) -> Token:
    service = AuthService(db)
    return service.signup(email=payload.email, password=payload.password, full_name=payload.full_name)


@router.post("/login", response_model=Token, summary="Authenticate a user")
def login(payload: UserLogin, db: Session = Depends(get_db)) -> Token:
    service = AuthService(db)
    return service.login(email=payload.email, password=payload.password)


@router.get("/me", response_model=UserRead, summary="Get current user profile")
def get_me(db: Session = Depends(get_db)) -> UserRead:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Profile endpoint pending implementation")
