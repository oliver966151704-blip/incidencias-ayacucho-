import pytest
from fastapi import HTTPException
from jose import jwt

from app.security import (
    obtener_usuario_actual,
    SECRET_KEY,
    ALGORITHM
)


def test_token_valido():
    datos = {
        "sub": "1",
        "correo": "juan@example.com",
        "rol": "ADMINISTRADOR"
    }

    token = jwt.encode(
        datos,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    usuario = obtener_usuario_actual(token)

    assert usuario["id"] == 1
    assert usuario["correo"] == "juan@example.com"
    assert usuario["rol"] == "ADMINISTRADOR"


def test_token_invalido():
    with pytest.raises(HTTPException) as error:
        obtener_usuario_actual("token-falso")

    assert error.value.status_code == 401


def test_token_sin_correo():
    token = jwt.encode(
        {"sub": "1"},
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    with pytest.raises(HTTPException) as error:
        obtener_usuario_actual(token)

    assert error.value.status_code == 401


def test_token_con_identificador_no_numerico():
    token = jwt.encode(
        {
            "sub": "usuario",
            "correo": "juan@example.com",
            "rol": "CIUDADANO"
        },
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    with pytest.raises(ValueError):
        obtener_usuario_actual(token)