import os
import uuid

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from fastapi.staticfiles import StaticFiles

from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import cast, func

from geoalchemy2.elements import WKTElement
from geoalchemy2 import Geography

from .database import Base, engine, get_db
from .models import Incidencia
from .schemas import IncidenciaCrear, EstadoIncidencia
from .security import obtener_usuario_actual
from .cache import (
    obtener_cache,
    guardar_cache,
    invalidar_cache

)

app = FastAPI(
    title="Microservicio de Incidencias",
    description="Microservicio para la gestiÃ³n de incidencias ciudadanas de Ayacucho",
    version="1.0.0"
)

os.makedirs("/app/uploads", exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory="/app/uploads"),
    name="uploads"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:8080",
        "http://192.168.43.231:5173",
        os.getenv("FRONTEND_URL", "")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


@app.get("/")
def inicio():
    return {
        "mensaje": "Microservicio de Incidencias funcionando",
        "sistema": "GestiÃ³n de Incidencias Ciudadanas - Ayacucho"
    }


@app.get("/salud")
def salud():
    return {
        "estado": "OK",
        "servicio": "incidencias",
        "base_datos": "PostgreSQL"
    }


@app.post("/incidencias")
def crear_incidencia(
    titulo: str = Form(..., min_length=5, max_length=200),
    descripcion: str = Form(..., min_length=10),
    categoria: str = Form(..., min_length=3, max_length=100),
    latitud: float = Form(..., ge=-90, le=90),
    longitud: float = Form(..., ge=-180, le=180),
    foto: UploadFile = File(...),
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    extensiones_permitidas = {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    }

    tipos_permitidos = {
        "image/jpeg",
        "image/png",
        "image/webp"
    }

    extension = os.path.splitext(
        foto.filename or ""
    )[1].lower()

    if extension not in extensiones_permitidas:
        raise HTTPException(
            status_code=400,
            detail="Formato de imagen no permitido"
        )

    if foto.content_type not in tipos_permitidos:
        raise HTTPException(
            status_code=400,
            detail="El archivo debe ser una imagen"
        )

    limite_bytes = 5 * 1024 * 1024

    # Leer como mÃ¡ximo 5 MB + 1 byte para detectar excesos
    contenido = foto.file.read(limite_bytes + 1)

    if not contenido:
        raise HTTPException(
            status_code=400,
            detail="La imagen no puede estar vacÃ­a"
        )

    if len(contenido) > limite_bytes:
        raise HTTPException(
            status_code=400,
            detail="La imagen no puede superar los 5 MB"
        )

    nombre_archivo = (
        f"{uuid.uuid4().hex}{extension}"
    )

    ruta_archivo = os.path.join(
        "/app/uploads",
        nombre_archivo
    )

    with open(ruta_archivo, "wb") as archivo:
        archivo.write(contenido)

    foto_url = f"/uploads/{nombre_archivo}"

    incidencia = Incidencia(
        titulo=titulo,
        descripcion=descripcion,
        categoria=categoria,
        usuario_id=usuario_actual["id"],
        latitud=latitud,
        longitud=longitud,
        ubicacion=WKTElement(
            f"POINT({longitud} {latitud})",
            srid=4326
        ),
        foto_url=foto_url
    )

    db.add(incidencia)
    db.commit()
    db.refresh(incidencia)
    invalidar_cache()

    return {
        "mensaje": "Incidencia creada correctamente",
        "id": incidencia.id,
        "usuario_id": incidencia.usuario_id,
        "usuario_correo": usuario_actual["correo"],
        "titulo": incidencia.titulo,
        "categoria": incidencia.categoria,
        "estado": incidencia.estado,
        "latitud": incidencia.latitud,
        "longitud": incidencia.longitud,
        "foto_url": incidencia.foto_url
    }

@app.get("/incidencias/cercanas")
def incidencias_cercanas(
    latitud: float,
    longitud: float,
    radio_metros: float = 2000,
    db: Session = Depends(get_db)
):
    clave_cache = (
        f"incidencias:cercanas:"
        f"{latitud:.5f}:{longitud:.5f}:{radio_metros:.2f}"
    )

    datos_cache = obtener_cache(clave_cache)

    if datos_cache is not None:
        return datos_cache

    punto = func.ST_SetSRID(
        func.ST_MakePoint(longitud, latitud),
        4326
    )

    ubicacion_geography = cast(
        Incidencia.ubicacion,
        Geography
    )

    punto_geography = cast(
        punto,
        Geography
    )

    distancia = func.ST_Distance(
        ubicacion_geography,
        punto_geography
    )

    incidencias = db.query(
        Incidencia,
        distancia.label("distancia_metros")
    ).filter(
        func.ST_DWithin(
            ubicacion_geography,
            punto_geography,
            radio_metros
        )
    ).order_by(
        distancia
    ).all()

    resultado = {
        "radio_metros": radio_metros,
        "latitud": latitud,
        "longitud": longitud,
        "total": len(incidencias),
        "incidencias": [
            {
                "id": incidencia.id,
                "titulo": incidencia.titulo,
                "descripcion": incidencia.descripcion,
                "categoria": incidencia.categoria,
                "estado": incidencia.estado,
                "usuario_id": incidencia.usuario_id,
                "latitud": incidencia.latitud,
                "longitud": incidencia.longitud,
                "distancia_metros": round(distancia, 2)
            }
            for incidencia, distancia in incidencias
        ]
    }

    guardar_cache(clave_cache, resultado)

    return resultado

@app.get("/incidencias")
def listar_incidencias(
    db: Session = Depends(get_db)
):
    clave_cache = "incidencias:listado"

    datos_cache = obtener_cache(clave_cache)

    if datos_cache is not None:
        return datos_cache

    incidencias = db.query(Incidencia).order_by(
        Incidencia.id.desc()
    ).all()

    resultado = {
        "total": len(incidencias),
        "incidencias": [
            {
                "id": i.id,
                "titulo": i.titulo,
                "descripcion": i.descripcion,
                "categoria": i.categoria,
                "estado": i.estado,
                "usuario_id": i.usuario_id,
                "latitud": i.latitud,
                "longitud": i.longitud,
                "foto_url": i.foto_url
            }
            for i in incidencias
        ]
    }

    guardar_cache(clave_cache, resultado)

    return resultado

@app.get("/incidencias/{incidencia_id}")
def obtener_incidencia(
    incidencia_id: int,
    db: Session = Depends(get_db)
):
    clave_cache = f"incidencias:detalle:{incidencia_id}"

    datos_cache = obtener_cache(clave_cache)

    if datos_cache is not None:
        return datos_cache

    incidencia = db.query(Incidencia).filter(
        Incidencia.id == incidencia_id
    ).first()

    if not incidencia:
        raise HTTPException(
            status_code=404,
            detail="Incidencia no encontrada"
        )

    resultado = {
        "id": incidencia.id,
        "titulo": incidencia.titulo,
        "descripcion": incidencia.descripcion,
        "categoria": incidencia.categoria,
        "estado": incidencia.estado,
        "usuario_id": incidencia.usuario_id,
        "latitud": incidencia.latitud,
        "longitud": incidencia.longitud,
        "foto_url": incidencia.foto_url
    }

    guardar_cache(clave_cache, resultado)

    return resultado

@app.patch("/incidencias/{incidencia_id}/estado")
def cambiar_estado(
    incidencia_id: int,
    estado_data: EstadoIncidencia,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if usuario_actual["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para cambiar el estado de una incidencia"
        )

    estados_validos = [
        "REGISTRADA",
        "EN_PROCESO",
        "RESUELTA"
    ]

    if estado_data.estado not in estados_validos:
        raise HTTPException(
            status_code=400,
            detail=f"Estado invÃ¡lido. Estados permitidos: {estados_validos}"
        )

    incidencia = db.query(Incidencia).filter(
        Incidencia.id == incidencia_id
    ).first()

    if not incidencia:
        raise HTTPException(
            status_code=404,
            detail="Incidencia no encontrada"
        )

    incidencia.estado = estado_data.estado

    db.commit()
    db.refresh(incidencia)
    invalidar_cache()

    return {
        "mensaje": "Estado actualizado correctamente",
        "id": incidencia.id,
        "titulo": incidencia.titulo,
        "estado": incidencia.estado
    }
