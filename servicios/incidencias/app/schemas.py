from pydantic import BaseModel


class IncidenciaCrear(BaseModel):
    titulo: str
    descripcion: str
    categoria: str
    latitud: float
    longitud: float

class EstadoIncidencia(BaseModel):
    estado: str