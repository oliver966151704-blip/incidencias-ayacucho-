import os

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Usuario
from .schemas import UsuarioCrear, LoginRequest
from .security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_token
)


app = FastAPI(
    title="Microservicio de Usuarios",
    description="Microservicio de usuarios para el sistema de incidencias ciudadanas de Ayacucho",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:8080",
        "http://192.168.43.231:5173",
        "http://localhost:8001",
        "https://incidencias-ayacucho-production-7e391889.up.railway.app",
        "https://frontend-production-8df1c348.up.railway.app",
        os.getenv("FRONTEND_URL", "")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

Base.metadata.create_all(bind=engine)

def obtener_usuario_actual(
    token: str = Depends(oauth2_scheme)
):
    usuario = verify_token(token)

    if usuario is None:
        raise HTTPException(
            status_code=401,
            detail="Token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return usuario


@app.get("/")
def inicio():
    return {
        "mensaje": "Microservicio de Usuarios funcionando",
        "sistema": "Gestión de Incidencias Ciudadanas - Ayacucho"
    }


@app.get("/salud")
def salud():
    return {
        "estado": "OK",
        "servicio": "usuarios",
        "base_datos": "PostgreSQL"
    }


@app.post("/usuarios")
def crear_usuario(
    usuario_data: UsuarioCrear,
    db: Session = Depends(get_db)
):

    usuario_existente = db.query(Usuario).filter(
        Usuario.correo == usuario_data.correo
    ).first()

    if usuario_existente:
        raise HTTPException(
            status_code=400,
            detail="El correo ya está registrado"
        )

    password_hash = hash_password(usuario_data.password)

    usuario = Usuario(
        nombre=usuario_data.nombre,
        correo=usuario_data.correo,
        password=password_hash
    )

    db.add(usuario)
    db.commit()
    db.refresh(usuario)

    return {
        "mensaje": "Usuario creado correctamente",
        "id": usuario.id,
        "nombre": usuario.nombre,
        "correo": usuario.correo
    }


@app.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    usuario = db.query(Usuario).filter(
        Usuario.correo == form_data.username
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=401,
            detail="Correo o contraseña incorrectos"
        )

    if not verify_password(
        form_data.password,
        usuario.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Correo o contraseña incorrectos"
        )

    token = create_access_token({
        "sub": str(usuario.id),
        "correo": usuario.correo,
        "rol": usuario.rol
    })

    return {
        "access_token": token,
        "token_type": "bearer"
    }

@app.get("/usuarios/perfil")
def perfil(
    usuario_actual: dict = Depends(obtener_usuario_actual)
):
    return {
        "mensaje": "Usuario autenticado correctamente",
        "usuario": usuario_actual
    }