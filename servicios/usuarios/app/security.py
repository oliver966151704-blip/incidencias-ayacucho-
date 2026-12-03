import os

from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta, timezone


SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY",
    "clave-desarrollo"
)

ALGORITHM = os.getenv(
    "JWT_ALGORITHM",
    "HS256"
)

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv(
        "JWT_EXPIRE_MINUTES",
        "60"
    )
)


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


def hash_password(password: str):
    return pwd_context.hash(password)


def verify_password(password: str, password_hash: str):
    return pwd_context.verify(
        password,
        password_hash
    )


def create_access_token(data: dict):
    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({
        "exp": expire
    })

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def verify_token(token: str):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        usuario_id = payload.get("sub")
        correo = payload.get("correo")
        rol = payload.get("rol")

        if usuario_id is None or correo is None or rol is None:
            return None

        return {
            "id": usuario_id,
            "correo": correo,
            "rol": rol
        }

    except JWTError:

        return None
