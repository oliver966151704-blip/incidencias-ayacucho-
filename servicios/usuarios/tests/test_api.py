import uuid


def registrar_usuario(client, correo, password="ClaveSegura123"):
    return client.post(
        "/usuarios",
        json={
            "nombre": "Usuario Prueba",
            "correo": correo,
            "password": password
        }
    )


def test_registrar_usuario(client):
    correo = f"usuario_{uuid.uuid4().hex[:8]}@example.com"

    respuesta = registrar_usuario(client, correo)

    assert respuesta.status_code == 200
    assert respuesta.json()["correo"] == correo
    assert respuesta.json()["mensaje"] == "Usuario creado correctamente"


def test_rechazar_correo_duplicado(client):
    correo = f"duplicado_{uuid.uuid4().hex[:8]}@example.com"

    primera = registrar_usuario(client, correo)
    segunda = registrar_usuario(client, correo)

    assert primera.status_code == 200
    assert segunda.status_code == 400


def test_login_correcto(client):
    correo = f"login_{uuid.uuid4().hex[:8]}@example.com"

    registrar_usuario(client, correo)

    respuesta = client.post(
        "/login",
        data={
            "username": correo,
            "password": "ClaveSegura123"
        }
    )

    assert respuesta.status_code == 200
    assert "access_token" in respuesta.json()
    assert respuesta.json()["token_type"] == "bearer"


def test_login_con_password_incorrecto(client):
    correo = f"incorrecto_{uuid.uuid4().hex[:8]}@example.com"

    registrar_usuario(client, correo)

    respuesta = client.post(
        "/login",
        data={
            "username": correo,
            "password": "PasswordIncorrecto"
        }
    )

    assert respuesta.status_code == 401


def test_consultar_perfil_autenticado(client):
    correo = f"perfil_{uuid.uuid4().hex[:8]}@example.com"

    registrar_usuario(client, correo)

    login = client.post(
        "/login",
        data={
            "username": correo,
            "password": "ClaveSegura123"
        }
    )

    token = login.json()["access_token"]

    respuesta = client.get(
        "/usuarios/perfil",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert respuesta.status_code == 200
    assert respuesta.json()["usuario"]["correo"] == correo


def test_rechazar_perfil_sin_token(client):
    respuesta = client.get("/usuarios/perfil")

    assert respuesta.status_code == 401