import os
from datetime import datetime, timedelta, timezone
from jose import jwt
from passlib.context import CryptContext

SECRET = os.getenv("AGENTVERSE_SECRET_KEY", "local-dev-only-change-before-deploying")
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(value: str) -> str:
    return pwd.hash(value)

def verify_password(value: str, hashed: str) -> bool:
    return pwd.verify(value, hashed)

def issue_token(user_id: int) -> str:
    exp = datetime.now(timezone.utc) + timedelta(hours=8)
    return jwt.encode({"sub": str(user_id), "exp": exp}, SECRET, algorithm="HS256")

def parse_token(token: str) -> int:
    return int(jwt.decode(token, SECRET, algorithms=["HS256"])["sub"])
