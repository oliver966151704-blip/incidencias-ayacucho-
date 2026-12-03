from app.security import create_access_token, verify_token, SECRET_KEY, ALGORITHM
from jose import jwt


def test_token_valido():
    datos = {
        "sub": "1",
        "correo": "juan@example.com",
        "rol": "ADMINISTRADOR"
    }

    token = create_access_token(datos)
    usuario = verify_token(token)

    assert usuario is not None
    assert usuario["id"] == "1"
    assert usuario["correo"] == "juan@example.com"
    assert usuario["rol"] == "ADMINISTRADOR"


def test_token_invalido():
    resultado = verify_token("token-falso")

    assert resultado is None


def test_token_sin_datos_requeridos():
    token = jwt.encode(
        {"sub": "1", "correo": "juan@example.com"},
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    resultado = verify_token(token)

    assert resultado is None