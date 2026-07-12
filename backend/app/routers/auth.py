from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from pydantic import BaseModel
from typing import Optional

from ..database import get_db
from .. import models, schemas, security
from ..config import settings

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# OAuth2PasswordBearer extracts the token from 'Authorization: Bearer <token>' header
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login-form", auto_error=False)

def get_current_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> models.User:
    """Dependency to retrieve and authenticate the current user from the JWT access token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials. Please log in.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not token:
        raise credentials_exception

    try:
        # Decode the JWT token and verify the signature using our JWT_SECRET_KEY
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        username: str = payload.get("sub")
        user_id: int = payload.get("id")
        role: str = payload.get("role")
        if username is None or user_id is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username, role=role, user_id=user_id)
    except JWTError:
        raise credentials_exception
    
    # Query database to check if user still exists
    user = db.query(models.User).filter(models.User.id == token_data.user_id).first()
    if user is None:
        raise credentials_exception
    return user

def get_current_admin_user(current_user: models.User = Depends(get_current_user)) -> models.User:
    """Dependency to enforce that the authenticated user must have an 'admin' role."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Administrator privileges required."
        )
    return current_user


# Login Schema for JSON requests
class UserLogin(BaseModel):
    username: str  # Can be username or email
    password: str


@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    """Registration endpoint. Creates a new user in the database."""
    # Check if username already exists
    existing_username = db.query(models.User).filter(models.User.username == user_in.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username is already taken."
        )
    
    # Check if email already exists
    existing_email = db.query(models.User).filter(models.User.email == user_in.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already registered."
        )
    
    # Hash the user's password before saving it
    hashed_password = security.get_password_hash(user_in.password)
    
    db_user = models.User(
        username=user_in.username,
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=hashed_password,
        role=user_in.role
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.post("/login", response_model=schemas.Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    """Login endpoint. Accepts JSON and returns a JWT access token upon successful authentication."""
    # Authenticate by username or email
    user = db.query(models.User).filter(
        (models.User.username == login_in.username) | (models.User.email == login_in.username)
    ).first()
    
    if not user or not security.verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password."
        )
    
    # Generate the access token
    access_token = security.create_access_token(
        data={"sub": user.username, "id": user.id, "role": user.role}
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    """Retrieve details of the currently authenticated user."""
    return current_user


@router.post("/logout")
def logout(current_user: models.User = Depends(get_current_user)):
    """Stateless logout endpoint. Tells the client to discard the JWT token."""
    return {"detail": "Successfully logged out. Please clear your token client-side."}


@router.put("/me", response_model=schemas.UserResponse)
def update_me(
    user_in: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Update profile details (name, email, password) for the authenticated user."""
    # Validate email uniqueness if changed
    if user_in.email is not None and user_in.email != current_user.email:
        existing = db.query(models.User).filter(models.User.email == user_in.email).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already in use by another account."
              )
        current_user.email = user_in.email

    if user_in.full_name is not None:
        current_user.full_name = user_in.full_name

    # Hash and save new password if provided
    if user_in.password is not None:
        current_user.hashed_password = security.get_password_hash(user_in.password)

    db.commit()
    db.refresh(current_user)
    return current_user

