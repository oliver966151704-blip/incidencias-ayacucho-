from sqlalchemy import Column, Integer, String, Text, Float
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