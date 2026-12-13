import os
import uuid
import json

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
from .models import (
    Incidencia,
    Equipo,
    Asignacion,
    HistorialAtencion,
    Zona,
    Sector
)
from .schemas import (
    IncidenciaCrear,
    EstadoIncidencia,
    EquipoCrear,
    EquipoActualizar,
    EstadoEquipo,
    AsignacionCrear,
    EstadoAsignacion,
    ZonaCrear,
    SectorCrear,
    ZonaActualizar,
    SectorActualizar,
    EstadoZona,
    EstadoSector
)
from sqlalchemy.exc import IntegrityError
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


# ==========================================
# GESTION DE EQUIPOS MUNICIPALES
# ==========================================

@app.post("/equipos")
def crear_equipo(
    equipo_data: EquipoCrear,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if usuario_actual["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para registrar equipos"
        )

    equipo_existente = db.query(Equipo).filter(
        Equipo.nombre == equipo_data.nombre
    ).first()

    if equipo_existente:
        raise HTTPException(
            status_code=409,
            detail="Ya existe un equipo con ese nombre"
        )

    equipo = Equipo(
        nombre=equipo_data.nombre,
        especialidad=equipo_data.especialidad,
        responsable_id=equipo_data.responsable_id
    )

    try:
        db.add(equipo)
        db.commit()
        db.refresh(equipo)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="No se pudo registrar el equipo. Verifica que el nombre no esté duplicado"
        )

    return {
        "mensaje": "Equipo registrado correctamente",
        "equipo": {
            "id": equipo.id,
            "nombre": equipo.nombre,
            "especialidad": equipo.especialidad,
            "responsable_id": equipo.responsable_id,
            "estado": equipo.estado,
            "activo": equipo.activo
        }
    }


@app.get("/equipos")
def listar_equipos(
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if usuario_actual["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para consultar los equipos"
        )

    equipos = db.query(Equipo).order_by(
        Equipo.id.desc()
    ).all()

    return {
        "total": len(equipos),
        "equipos": [
            {
                "id": equipo.id,
                "nombre": equipo.nombre,
                "especialidad": equipo.especialidad,
                "responsable_id": equipo.responsable_id,
                "estado": equipo.estado,
                "activo": equipo.activo,
                "fecha_creacion": equipo.fecha_creacion
            }
            for equipo in equipos
        ]
    }


@app.patch("/equipos/{equipo_id}")
def actualizar_equipo(
    equipo_id: int,
    equipo_data: EquipoActualizar,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if usuario_actual["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para modificar equipos"
        )

    equipo = db.query(Equipo).filter(
        Equipo.id == equipo_id
    ).first()

    if not equipo:
        raise HTTPException(
            status_code=404,
            detail="Equipo no encontrado"
        )

    cambios = equipo_data.dict(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=400,
            detail="No se proporcionaron datos para actualizar"
        )

    if "nombre" in cambios:
        duplicado = db.query(Equipo).filter(
            Equipo.nombre == cambios["nombre"],
            Equipo.id != equipo_id
        ).first()

        if duplicado:
            raise HTTPException(
                status_code=409,
                detail="Ya existe otro equipo con ese nombre"
            )

    for campo, valor in cambios.items():
        setattr(equipo, campo, valor)

    try:
        db.commit()
        db.refresh(equipo)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="No se pudo actualizar el equipo"
        )

    return {
        "mensaje": "Equipo actualizado correctamente",
        "id": equipo.id,
        "nombre": equipo.nombre,
        "especialidad": equipo.especialidad,
        "responsable_id": equipo.responsable_id
    }


@app.patch("/equipos/{equipo_id}/estado")
def cambiar_estado_equipo(
    equipo_id: int,
    estado_data: EstadoEquipo,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if usuario_actual["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para cambiar el estado del equipo"
        )

    equipo = db.query(Equipo).filter(
        Equipo.id == equipo_id
    ).first()

    if not equipo:
        raise HTTPException(
            status_code=404,
            detail="Equipo no encontrado"
        )

    equipo.activo = estado_data.activo

    db.commit()
    db.refresh(equipo)

    return {
        "mensaje": "Estado del equipo actualizado correctamente",
        "id": equipo.id,
        "nombre": equipo.nombre,
        "activo": equipo.activo
    }


# ==========================================
# MODULO DE ASIGNACIONES
# ==========================================

def verificar_administrador(usuario):
    if usuario["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para gestionar asignaciones"
        )


def datos_asignacion(a):
    return {
        "id": a.id,
        "incidencia_id": a.incidencia_id,
        "equipo_id": a.equipo_id,
        "responsable_id": a.responsable_id,
        "prioridad": a.prioridad,
        "estado": a.estado,
        "fecha_asignacion": a.fecha_asignacion,
        "fecha_limite": a.fecha_limite
    }


# LISTAR ASIGNACIONES
@app.get("/asignaciones")
def listar_asignaciones(
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    asignaciones = db.query(Asignacion).order_by(
        Asignacion.id.desc()
    ).all()

    return {
        "total": len(asignaciones),
        "asignaciones": [
            datos_asignacion(a) for a in asignaciones
        ]
    }


# CREAR ASIGNACION
@app.post("/asignaciones", status_code=201)
def crear_asignacion(
    datos: AsignacionCrear,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    incidencia = db.query(Incidencia).filter(
        Incidencia.id == datos.incidencia_id
    ).first()

    if not incidencia:
        raise HTTPException(
            status_code=404,
            detail="Incidencia no encontrada"
        )

    if incidencia.estado == "RESUELTA":
        raise HTTPException(
            status_code=409,
            detail="No se puede asignar una incidencia resuelta"
        )

    equipo = db.query(Equipo).filter(
        Equipo.id == datos.equipo_id
    ).first()

    if not equipo:
        raise HTTPException(
            status_code=404,
            detail="Equipo no encontrado"
        )

    if not equipo.activo or equipo.estado != "DISPONIBLE":
        raise HTTPException(
            status_code=409,
            detail="El equipo no esta disponible"
        )

    if equipo.responsable_id != datos.responsable_id:
        raise HTTPException(
            status_code=400,
            detail="El responsable debe coincidir con el del equipo"
        )

    existente = db.query(Asignacion).filter(
        Asignacion.incidencia_id == datos.incidencia_id,
        Asignacion.estado.in_(["PENDIENTE", "EN_ATENCION"])
    ).first()

    if existente:
        raise HTTPException(
            status_code=409,
            detail="La incidencia ya tiene una asignacion activa"
        )

    asignacion = Asignacion(
        incidencia_id=datos.incidencia_id,
        equipo_id=datos.equipo_id,
        responsable_id=datos.responsable_id,
        prioridad=datos.prioridad,
        estado="PENDIENTE",
        fecha_limite=datos.fecha_limite
    )

    try:
        db.add(asignacion)
        db.flush()

        historial = HistorialAtencion(
            asignacion_id=asignacion.id,
            usuario_id=usuario_actual["id"],
            accion="ASIGNACION_CREADA",
            observacion="Incidencia asignada al equipo"
        )

        db.add(historial)
        db.commit()
        db.refresh(asignacion)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No se pudo registrar la asignacion"
        )

    return {
        "mensaje": "Asignacion creada correctamente",
        "asignacion": datos_asignacion(asignacion)
    }


# CONSULTAR ASIGNACION
@app.get("/asignaciones/{asignacion_id}")
def obtener_asignacion(
    asignacion_id: int,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    asignacion = db.query(Asignacion).filter(
        Asignacion.id == asignacion_id
    ).first()

    if not asignacion:
        raise HTTPException(
            status_code=404,
            detail="Asignacion no encontrada"
        )

    return datos_asignacion(asignacion)


# CAMBIAR ESTADO DE ASIGNACION
@app.patch("/asignaciones/{asignacion_id}/estado")
def cambiar_estado_asignacion(
    asignacion_id: int,
    datos: EstadoAsignacion,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    asignacion = db.query(Asignacion).filter(
        Asignacion.id == asignacion_id
    ).first()

    if not asignacion:
        raise HTTPException(
            status_code=404,
            detail="Asignacion no encontrada"
        )

    transiciones = {
        "PENDIENTE": ["EN_ATENCION"],
        "EN_ATENCION": ["FINALIZADA"],
        "FINALIZADA": []
    }

    if datos.estado not in transiciones.get(asignacion.estado, []):
        raise HTTPException(
            status_code=409,
            detail="Cambio de estado no permitido"
        )

    incidencia = db.query(Incidencia).filter(
        Incidencia.id == asignacion.incidencia_id
    ).first()

    if not incidencia:
        raise HTTPException(
            status_code=404,
            detail="Incidencia asociada no encontrada"
        )

    asignacion.estado = datos.estado

    if datos.estado == "EN_ATENCION":
        incidencia.estado = "EN_PROCESO"

    if datos.estado == "FINALIZADA":
        incidencia.estado = "RESUELTA"

    historial = HistorialAtencion(
        asignacion_id=asignacion.id,
        usuario_id=usuario_actual["id"],
        accion=f"ESTADO_{datos.estado}",
        observacion=datos.observacion
    )

    try:
        db.add(historial)
        db.commit()
        db.refresh(asignacion)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No se pudo actualizar la asignacion"
        )

    invalidar_cache()

    return {
        "mensaje": "Estado actualizado correctamente",
        "asignacion": datos_asignacion(asignacion)
    }


# HISTORIAL DE ATENCION
@app.get("/asignaciones/{asignacion_id}/historial")
def obtener_historial_asignacion(
    asignacion_id: int,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    asignacion = db.query(Asignacion).filter(
        Asignacion.id == asignacion_id
    ).first()

    if not asignacion:
        raise HTTPException(
            status_code=404,
            detail="Asignacion no encontrada"
        )

    registros = db.query(HistorialAtencion).filter(
        HistorialAtencion.asignacion_id == asignacion_id
    ).order_by(
        HistorialAtencion.fecha.asc(),
        HistorialAtencion.id.asc()
    ).all()

    return {
        "asignacion_id": asignacion_id,
        "total": len(registros),
        "historial": [
            {
                "id": h.id,
                "usuario_id": h.usuario_id,
                "accion": h.accion,
                "observacion": h.observacion,
                "fecha": h.fecha
            }
            for h in registros
        ]
    }



# ==========================================
# MODULO DE ZONAS Y SECTORES
# ==========================================

def validar_poligono_geojson(limite):
    if not isinstance(limite, dict) or limite.get("type") != "Polygon":
        raise HTTPException(
            status_code=422,
            detail="La geometria debe ser un GeoJSON de tipo Polygon"
        )

    try:
        geometria = func.ST_SetSRID(
            func.ST_GeomFromGeoJSON(json.dumps(limite)),
            4326
        )

        with Session(engine) as db_validacion:
            tipo = db_validacion.query(
                func.GeometryType(geometria)
            ).scalar()

            valido = db_validacion.query(
                func.ST_IsValid(geometria)
            ).scalar()

            if tipo != "POLYGON":
                raise HTTPException(
                    status_code=422,
                    detail="La geometria debe ser un poligono"
                )

            if not valido:
                raise HTTPException(
                    status_code=422,
                    detail="El poligono tiene una geometria no valida"
                )

        return geometria

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=422,
            detail="No se pudo procesar el poligono GeoJSON"
        )


def datos_zona(zona, db):
    geojson = db.query(
        func.ST_AsGeoJSON(Zona.limite)
    ).filter(
        Zona.id == zona.id
    ).scalar()

    return {
        "id": zona.id,
        "nombre": zona.nombre,
        "descripcion": zona.descripcion,
        "color": zona.color,
        "limite": json.loads(geojson),
        "activa": zona.activa,
        "fecha_creacion": zona.fecha_creacion
    }


def datos_sector(sector, db):
    geojson = db.query(
        func.ST_AsGeoJSON(Sector.limite)
    ).filter(
        Sector.id == sector.id
    ).scalar()

    return {
        "id": sector.id,
        "nombre": sector.nombre,
        "descripcion": sector.descripcion,
        "zona_id": sector.zona_id,
        "limite": json.loads(geojson),
        "activo": sector.activo,
        "fecha_creacion": sector.fecha_creacion
    }


# ==========================================
# CREAR ZONA
# ==========================================

@app.post("/zonas", status_code=201)
def crear_zona(
    datos: ZonaCrear,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    geometria = validar_poligono_geojson(datos.limite)

    nueva_zona = Zona(
        nombre=datos.nombre,
        descripcion=datos.descripcion,
        color=datos.color,
        limite=geometria
    )

    try:
        db.add(nueva_zona)
        db.commit()
        db.refresh(nueva_zona)

        return {
            "mensaje": "Zona registrada correctamente",
            "zona": datos_zona(nueva_zona, db)
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Ya existe una zona con ese nombre"
        )


# ==========================================
# LISTAR ZONAS
# ==========================================

@app.get("/zonas")
def listar_zonas(
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    zonas = db.query(Zona).order_by(Zona.id.asc()).all()

    return {
        "total": len(zonas),
        "zonas": [
            datos_zona(zona, db)
            for zona in zonas
        ]
    }


# ==========================================
# CONSULTAR UNA ZONA
# ==========================================

@app.get("/zonas/{zona_id}")
def obtener_zona(
    zona_id: int,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    zona = db.query(Zona).filter(
        Zona.id == zona_id
    ).first()

    if not zona:
        raise HTTPException(
            status_code=404,
            detail="Zona no encontrada"
        )

    return datos_zona(zona, db)


# ==========================================
# CREAR SECTOR
# ==========================================

@app.post("/sectores", status_code=201)
def crear_sector(
    datos: SectorCrear,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    zona = db.query(Zona).filter(
        Zona.id == datos.zona_id
    ).first()

    if not zona:
        raise HTTPException(
            status_code=404,
            detail="La zona seleccionada no existe"
        )

    if not zona.activa:
        raise HTTPException(
            status_code=409,
            detail="No se pueden agregar sectores a una zona inactiva"
        )

    geometria = validar_poligono_geojson(datos.limite)

    sector_dentro = db.query(
        func.ST_CoveredBy(geometria, Zona.limite)
    ).filter(
        Zona.id == datos.zona_id
    ).scalar()

    if not sector_dentro:
        raise HTTPException(
            status_code=422,
            detail="El sector debe estar dentro de los limites de su zona"
        )

    nuevo_sector = Sector(
        nombre=datos.nombre,
        descripcion=datos.descripcion,
        zona_id=datos.zona_id,
        limite=geometria
    )

    try:
        db.add(nuevo_sector)
        db.commit()
        db.refresh(nuevo_sector)

        return {
            "mensaje": "Sector registrado correctamente",
            "sector": datos_sector(nuevo_sector, db)
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="No se pudo registrar el sector por un conflicto de datos"
        )


# ==========================================
# LISTAR SECTORES
# ==========================================

@app.get("/sectores")
def listar_sectores(
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    sectores = db.query(Sector).order_by(
        Sector.id.asc()
    ).all()

    return {
        "total": len(sectores),
        "sectores": [
            datos_sector(sector, db)
            for sector in sectores
        ]
    }


# ==========================================
# LISTAR SECTORES DE UNA ZONA
# ==========================================

@app.get("/zonas/{zona_id}/sectores")
def listar_sectores_zona(
    zona_id: int,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    zona = db.query(Zona).filter(
        Zona.id == zona_id
    ).first()

    if not zona:
        raise HTTPException(
            status_code=404,
            detail="Zona no encontrada"
        )

    sectores = db.query(Sector).filter(
        Sector.zona_id == zona_id
    ).order_by(
        Sector.id.asc()
    ).all()

    return {
        "zona_id": zona_id,
        "zona": zona.nombre,
        "total": len(sectores),
        "sectores": [
            datos_sector(sector, db)
            for sector in sectores
        ]
    }


# ==========================================
# EDITAR ZONA
# ==========================================

@app.patch("/zonas/{zona_id}")
def actualizar_zona(
    zona_id: int,
    datos: ZonaActualizar,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    zona = db.query(Zona).filter(
        Zona.id == zona_id
    ).first()

    if not zona:
        raise HTTPException(
            status_code=404,
            detail="Zona no encontrada"
        )

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=400,
            detail="No se enviaron datos para actualizar"
        )

    geometria = None

    if "limite" in cambios:
        geometria = validar_poligono_geojson(cambios.pop("limite"))

        # Comprobar que todos los sectores sigan dentro
        sectores_fuera = db.query(Sector.id).filter(
            Sector.zona_id == zona_id,
            func.ST_CoveredBy(
                Sector.limite,
                geometria
            ) == False
        ).first()

        if sectores_fuera:
            raise HTTPException(
                status_code=422,
                detail="La nueva zona debe contener todos sus sectores"
            )

    try:
        for campo, valor in cambios.items():
            setattr(zona, campo, valor)

        if geometria is not None:
            zona.limite = geometria

        db.commit()
        db.refresh(zona)

        invalidar_cache()

        return {
            "mensaje": "Zona actualizada correctamente",
            "zona": datos_zona(zona, db)
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Ya existe una zona con ese nombre"
        )


# ==========================================
# ACTIVAR / DESACTIVAR ZONA
# ==========================================

@app.patch("/zonas/{zona_id}/estado")
def cambiar_estado_zona(
    zona_id: int,
    datos: EstadoZona,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    zona = db.query(Zona).filter(
        Zona.id == zona_id
    ).first()

    if not zona:
        raise HTTPException(
            status_code=404,
            detail="Zona no encontrada"
        )

    # No permitir desactivar una zona con sectores activos
    if not datos.activa:
        sectores_activos = db.query(Sector.id).filter(
            Sector.zona_id == zona_id,
            Sector.activo == True
        ).first()

        if sectores_activos:
            raise HTTPException(
                status_code=409,
                detail="Primero debe desactivar todos los sectores activos de esta zona"
            )

    zona.activa = datos.activa

    db.commit()
    db.refresh(zona)

    invalidar_cache()

    return {
        "mensaje": (
            "Zona activada correctamente"
            if zona.activa
            else "Zona desactivada correctamente"
        ),
        "zona": datos_zona(zona, db)
    }


# ==========================================
# EDITAR SECTOR
# ==========================================

@app.patch("/sectores/{sector_id}")
def actualizar_sector(
    sector_id: int,
    datos: SectorActualizar,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    sector = db.query(Sector).filter(
        Sector.id == sector_id
    ).first()

    if not sector:
        raise HTTPException(
            status_code=404,
            detail="Sector no encontrado"
        )

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=400,
            detail="No se enviaron datos para actualizar"
        )

    zona_id_destino = cambios.get("zona_id", sector.zona_id)

    zona_destino = db.query(Zona).filter(
        Zona.id == zona_id_destino
    ).first()

    if not zona_destino:
        raise HTTPException(
            status_code=404,
            detail="La zona seleccionada no existe"
        )

    if not zona_destino.activa:
        raise HTTPException(
            status_code=409,
            detail="No se puede asignar un sector a una zona inactiva"
        )

    geometria = None

    if "limite" in cambios:
        geometria = validar_poligono_geojson(
            cambios.pop("limite")
        )

    # Comprobar que el sector esté dentro de su zona destino
    geometria_comprobar = (
        geometria if geometria is not None
        else sector.limite
    )

    sector_dentro = db.query(
        func.ST_CoveredBy(
            geometria_comprobar,
            Zona.limite
        )
    ).filter(
        Zona.id == zona_id_destino
    ).scalar()

    if not sector_dentro:
        raise HTTPException(
            status_code=422,
            detail="El sector debe estar dentro de los límites de su zona"
        )

    try:
        for campo, valor in cambios.items():
            setattr(sector, campo, valor)

        if geometria is not None:
            sector.limite = geometria

        db.commit()
        db.refresh(sector)

        invalidar_cache()

        return {
            "mensaje": "Sector actualizado correctamente",
            "sector": datos_sector(sector, db)
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="No se pudo actualizar el sector por un conflicto de datos"
        )


# ==========================================
# ACTIVAR / DESACTIVAR SECTOR
# ==========================================

@app.patch("/sectores/{sector_id}/estado")
def cambiar_estado_sector(
    sector_id: int,
    datos: EstadoSector,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    verificar_administrador(usuario_actual)

    sector = db.query(Sector).filter(
        Sector.id == sector_id
    ).first()

    if not sector:
        raise HTTPException(
            status_code=404,
            detail="Sector no encontrado"
        )

    # Para reactivar, la zona debe estar activa
    if datos.activo:
        zona = db.query(Zona).filter(
            Zona.id == sector.zona_id
        ).first()

        if not zona or not zona.activa:
            raise HTTPException(
                status_code=409,
                detail="No se puede activar un sector cuya zona está inactiva"
            )

    sector.activo = datos.activo

    db.commit()
    db.refresh(sector)

    invalidar_cache()

    return {
        "mensaje": (
            "Sector activado correctamente"
            if sector.activo
            else "Sector desactivado correctamente"
        ),
        "sector": datos_sector(sector, db)
    }



