from pydantic import BaseModel, Field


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
