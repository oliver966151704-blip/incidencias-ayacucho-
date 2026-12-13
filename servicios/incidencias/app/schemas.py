from pydantic import BaseModel, Field

# ==========================================
# ESQUEMAS DE INCIDENCIAS
# ==========================================

class IncidenciaCrear(BaseModel):
    titulo: str = Field(
        min_length=5,
        max_length=200
    )

    descripcion: str = Field(
        min_length=10
    )

    categoria: str = Field(
        min_length=3,
        max_length=100
    )
    latitud: float = Field(
        ge=-90,
        le=90
    )

    longitud: float = Field(
        ge=-180,
        le=180
    )

class EstadoIncidencia(BaseModel):
    estado: str = Field(
        pattern="^(REGISTRADA|EN_PROCESO|RESUELTA)$"
    )


# ==========================================
# ESQUEMAS DE EQUIPOS
# ==========================================

class EquipoCrear(BaseModel):
    nombre: str = Field(
        min_length=3,
        max_length=120
    )

    especialidad: str = Field(
        min_length=3,
        max_length=100
    )

    responsable_id: int | None = None


class EquipoActualizar(BaseModel):
    nombre: str | None = Field(
        default=None,
        min_length=3,
        max_length=120
    )

    especialidad: str | None = Field(
        default=None,
        min_length=3,
        max_length=100
    )

    responsable_id: int | None = None


class EstadoEquipo(BaseModel):
    activo: bool
    

# ==========================================
# ESQUEMAS DE ASIGNACIONES
# ==========================================

from datetime import datetime
from typing import Literal


class AsignacionCrear(BaseModel):
    incidencia_id: int = Field(gt=0)
    equipo_id: int = Field(gt=0)
    responsable_id: int = Field(gt=0)

    prioridad: Literal["BAJA", "MEDIA", "ALTA"] = "MEDIA"

    fecha_limite: datetime | None = None


class EstadoAsignacion(BaseModel):
    estado: Literal[
        "PENDIENTE",
        "EN_ATENCION",
        "FINALIZADA"
    ]

    observacion: str | None = Field(
        default=None,
        max_length=1000
    )



class ZonaCrear(BaseModel):
    nombre: str = Field(min_length=3, max_length=120)
    descripcion: str | None = Field(default=None, max_length=1000)
    color: str = Field(default="#3388ff", pattern=r"^#[0-9A-Fa-f]{6}$")
    limite: dict


class SectorCrear(BaseModel):
    nombre: str = Field(min_length=3, max_length=120)
    descripcion: str | None = Field(default=None, max_length=1000)
    zona_id: int = Field(gt=0)
    limite: dict


# ==========================================
# ACTUALIZACION DE ZONAS Y SECTORES
# ==========================================

class ZonaActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=3, max_length=120)
    descripcion: str | None = Field(default=None, max_length=1000)
    color: str | None = Field(
        default=None,
        pattern=r"^#[0-9A-Fa-f]{6}$"
    )
    limite: dict | None = None


class SectorActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=3, max_length=120)
    descripcion: str | None = Field(default=None, max_length=1000)
    zona_id: int | None = Field(default=None, gt=0)
    limite: dict | None = None


class EstadoZona(BaseModel):
    activa: bool


class EstadoSector(BaseModel):
    activo: bool

