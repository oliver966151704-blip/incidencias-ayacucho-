import os

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError


SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY",
    "clave-desarrollo"
)

ALGORITHM = os.getenv(
    "JWT_ALGORITHM",
    "HS256"
)


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=os.getenv(
        "TOKEN_URL",
        "http://localhost:8000/login"
    )
)


def obtener_usuario_actual(
    token: str = Depends(oauth2_scheme)
):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        usuario_id = payload.get("sub")
        correo = payload.get("correo")
        rol = payload.get("rol")

        if usuario_id is None or correo is None:

            raise HTTPException(
                status_code=401,
                detail="Token inválido"
            )

        return {
            "id": int(usuario_id),
            "correo": correo,
            "rol": rol
        }

    except JWTError:

        raise HTTPException(
            status_code=401,
            detail="Token inválido o expirado",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )