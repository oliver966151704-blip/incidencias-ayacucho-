
import io
import uuid

from jose import jwt
from app.security import SECRET_KEY, ALGORITHM


def crear_token(rol="CIUDADANO"):
    return jwt.encode(
        {
            "sub": "100",
            "correo": f"prueba_{rol.lower()}@example.com",
            "rol": rol
        },
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def autorizacion(rol="CIUDADANO"):
    token = crear_token(rol)
    return {"Authorization": f"Bearer {token}"}


def test_listar_incidencias(client):
    respuesta = client.get("/incidencias")

    assert respuesta.status_code == 200
    assert "incidencias" in respuesta.json()
    assert "total" in respuesta.json()


def test_consultar_incidencia_inexistente(client):
    respuesta = client.get("/incidencias/999999")

    assert respuesta.status_code == 404


def test_registrar_incidencia_con_fotografia(client):
    imagen = io.BytesIO(
        b"\x89PNG\r\n\x1a\ncontenido-de-prueba"
    )

    respuesta = client.post(
        "/incidencias",
        headers=autorizacion(),
        data={
            "titulo": "Bache en avenida de prueba",
            "descripcion": "Existe un bache grande en la avenida principal",
            "categoria": "TRANSITO",
            "latitud": "-13.1631",
            "longitud": "-74.2236"
        },
        files={
            "foto": ("prueba.png", imagen, "image/png")
        }
    )

    assert respuesta.status_code == 200
    assert respuesta.json()["estado"] == "REGISTRADA"
    assert respuesta.json()["titulo"] == "Bache en avenida de prueba"


def test_rechazar_registro_sin_token(client):
    respuesta = client.post(
        "/incidencias",
        data={
            "titulo": "Bache en avenida de prueba",
            "descripcion": "Existe un bache grande en la avenida principal",
            "categoria": "TRANSITO",
            "latitud": "-13.1631",
            "longitud": "-74.2236"
        },
        files={
            "foto": ("prueba.png", io.BytesIO(b"imagen"), "image/png")
        }
    )

    assert respuesta.status_code == 401


def test_rechazar_formato_de_imagen_no_permitido(client):
    respuesta = client.post(
        "/incidencias",
        headers=autorizacion(),
        data={
            "titulo": "Bache en avenida de prueba",
            "descripcion": "Existe un bache grande en la avenida principal",
            "categoria": "TRANSITO",
            "latitud": "-13.1631",
            "longitud": "-74.2236"
        },
        files={
            "foto": ("prueba.gif", io.BytesIO(b"imagen"), "image/gif")
        }
    )

    assert respuesta.status_code == 400


def test_ciudadano_no_puede_cambiar_estado(client):
    imagen = io.BytesIO(
        b"\x89PNG\r\n\x1a\ncontenido-de-prueba"
    )

    registro = client.post(
        "/incidencias",
        headers=autorizacion("CIUDADANO"),
        data={
            "titulo": "Bache para prueba de permisos",
            "descripcion": "Incidencia creada para verificar permisos",
            "categoria": "TRANSITO",
            "latitud": "-13.1631",
            "longitud": "-74.2236"
        },
        files={
            "foto": ("prueba.png", imagen, "image/png")
        }
    )

    assert registro.status_code == 200

    incidencia_id = registro.json()["id"]

    respuesta = client.patch(
        f"/incidencias/{incidencia_id}/estado",
        headers=autorizacion("CIUDADANO"),
        json={"estado": "EN_PROCESO"}
    )

    assert respuesta.status_code == 403


def test_administrador_puede_cambiar_estado(client):
    imagen = io.BytesIO(
        b"\x89PNG\r\n\x1a\ncontenido-de-prueba"
    )

    registro = client.post(
        "/incidencias",
        headers=autorizacion("CIUDADANO"),
        data={
            "titulo": "Bache para prueba administrador",
            "descripcion": "Incidencia creada para verificar cambio de estado",
            "categoria": "TRANSITO",
            "latitud": "-13.1631",
            "longitud": "-74.2236"
        },
        files={
            "foto": ("prueba.png", imagen, "image/png")
        }
    )

    assert registro.status_code == 200

    incidencia_id = registro.json()["id"]

    respuesta = client.patch(
        f"/incidencias/{incidencia_id}/estado",
        headers=autorizacion("ADMINISTRADOR"),
        json={"estado": "RESUELTA"}
    )

    assert respuesta.status_code == 200
    assert respuesta.json()["estado"] == "RESUELTA"


def test_buscar_incidencias_cercanas(client):
    respuesta = client.get(
        "/incidencias/cercanas",
        params={
            "latitud": -13.1631,
            "longitud": -74.2236,
            "radio_metros": 2000
        }
    )

    assert respuesta.status_code == 200
    assert "incidencias" in respuesta.json()
    assert respuesta.json()["radio_metros"] == 2000
