
import pytest
from pydantic import ValidationError

from app.schemas import UsuarioCrear


def test_usuario_valido():
    usuario = UsuarioCrear(
        nombre="Juan Perez",
        correo="juan@example.com",
        password="ClaveSegura123"
    )

    assert usuario.nombre == "Juan Perez"
    assert usuario.correo == "juan@example.com"


def test_nombre_demasiado_corto():
    with pytest.raises(ValidationError):
        UsuarioCrear(
            nombre="Jo",
            correo="juan@example.com",
            password="ClaveSegura123"
        )


def test_correo_invalido():
    with pytest.raises(ValidationError):
        UsuarioCrear(
            nombre="Juan Perez",
            correo="correo-invalido",
            password="ClaveSegura123"
        )


def test_password_menor_a_ocho_caracteres():
    with pytest.raises(ValidationError):
        UsuarioCrear(
            nombre="Juan Perez",
            correo="juan@example.com",
            password="abc123"
        )


def test_password_mayor_a_72_caracteres():
    with pytest.raises(ValidationError):
        UsuarioCrear(
            nombre="Juan Perez",
            correo="juan@example.com",
            password="A" * 73
        )
