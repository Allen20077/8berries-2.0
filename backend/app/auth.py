
import os
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from passlib.context import CryptContext

from .config import CONFIG
from .database import get_connection
from .schemas import UserRegister, UserLogin


router = APIRouter(prefix="/api/auth", tags=["Authentication"])

SECRET_KEY = os.getenv("JWT_SECRET_KEY")

if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is missing from backend/.env")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

password_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

security = HTTPBearer()


def hash_password(password: str) -> str:
    return password_context.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_context.verify(password, hashed_password)


def create_access_token(user_id: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(
        hours=ACCESS_TOKEN_EXPIRE_HOURS
    )

    payload = {
        "sub": user_id,
        "exp": expires
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(401, "Invalid authentication token")

    except JWTError:
        raise HTTPException(401, "Invalid or expired token")

    with get_connection(CONFIG["database_path"]) as connection:
        user = connection.execute(
            "SELECT id, email, created_at FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

    if not user:
        raise HTTPException(401, "User account not found")

    return dict(user)


@router.post("/register")
def register(request: UserRegister):
    email = request.email.lower().strip()

    with get_connection(CONFIG["database_path"]) as connection:
        existing = connection.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing:
            raise HTTPException(409, "Email is already registered")

        user_id = str(uuid4())
        created_at = datetime.now(timezone.utc).isoformat()
        hashed_password = hash_password(request.password)

        connection.execute(
            """
            INSERT INTO users (id, email, password_hash, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (user_id, email, hashed_password, created_at)
        )

    token = create_access_token(user_id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "email": email,
            "created_at": created_at
        }
    }


@router.post("/login")
def login(request: UserLogin):
    email = request.email.lower().strip()

    with get_connection(CONFIG["database_path"]) as connection:
        user = connection.execute(
            """
            SELECT id, email, password_hash, created_at
            FROM users
            WHERE email = ?
            """,
            (email,)
        ).fetchone()

    if not user or not verify_password(
        request.password,
        user["password_hash"]
    ):
        raise HTTPException(401, "Incorrect email or password")

    token = create_access_token(user["id"])

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "created_at": user["created_at"]
        }
    }


@router.get("/me")
def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}
