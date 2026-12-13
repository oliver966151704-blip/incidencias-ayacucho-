from sqlalchemy import (
    Column, 
    Integer, 
    String, 
    Text,Float, 
    DateTime, 
    ForeignKey, 
    Boolean
)
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from .database import Base


class Incidencia(Base):
    __tablename__ = "incidencias"

    id = Column(Integer, primary_key=True, index=True)

    titulo = Column(String(200), nullable=False)

    descripcion = Column(Text, nullable=False)

    categoria = Column(String(100), nullable=False)

    estado = Column(
        String(50),
        nullable=False,
        default="REGISTRADA"
    )

    usuario_id = Column(Integer, nullable=False)

    latitud = Column(Float, nullable=False)

    longitud = Column(Float, nullable=False)
    
    ubicacion = Column(
        Geometry(
            geometry_type="POINT",
            srid=4326
        ),
        nullable=True
    )
    
    foto_url = Column(
        String(500),
        nullable=True
    )
    
class Equipo(Base):
    __tablename__ = "equipos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False, unique=True)
    especialidad = Column(String(100), nullable=False)
    responsable_id = Column(Integer, nullable=True)
    estado = Column(
        String(30),
        nullable=False,
        default="DISPONIBLE"
    )
    activo = Column(Boolean, nullable=False, default=True)
    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Asignacion(Base):
    __tablename__ = "asignaciones"

    id = Column(Integer, primary_key=True, index=True)

    incidencia_id = Column(
        Integer,
        ForeignKey("incidencias.id"),
        nullable=False
    )

    equipo_id = Column(
        Integer,
        ForeignKey("equipos.id"),
        nullable=False
    )

    responsable_id = Column(Integer, nullable=True)

    prioridad = Column(
        String(20),
        nullable=False,
        default="MEDIA"
    )

    estado = Column(
        String(30),
        nullable=False,
        default="PENDIENTE"
    )

    fecha_asignacion = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    fecha_limite = Column(DateTime(timezone=True), nullable=True)


class HistorialAtencion(Base):
    __tablename__ = "historial_atencion"

    id = Column(Integer, primary_key=True, index=True)

    asignacion_id = Column(
        Integer,
        ForeignKey("asignaciones.id"),
        nullable=False
    )

    usuario_id = Column(Integer, nullable=False)

    accion = Column(String(100), nullable=False)

    observacion = Column(Text, nullable=True)

    fecha = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Zona(Base):
    __tablename__ = "zonas"

    id = Column(Integer, primary_key=True, index=True)

    nombre = Column(String(120), nullable=False, unique=True)

    descripcion = Column(Text, nullable=True)

    color = Column(String(20), nullable=False, default="#3388ff")

    limite = Column(
        Geometry(
            geometry_type="POLYGON",
            srid=4326
        ),
        nullable=False
    )

    activa = Column(Boolean, nullable=False, default=True)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Sector(Base):
    __tablename__ = "sectores"

    id = Column(Integer, primary_key=True, index=True)

    nombre = Column(String(120), nullable=False)

    descripcion = Column(Text, nullable=True)

    zona_id = Column(
        Integer,
        ForeignKey("zonas.id"),
        nullable=False
    )

    limite = Column(
        Geometry(
            geometry_type="POLYGON",
            srid=4326
        ),
        nullable=False
    )

    activo = Column(Boolean, nullable=False, default=True)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


