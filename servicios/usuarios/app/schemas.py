from pydantic import BaseModel


class UsuarioCrear(BaseModel):
    nombre: str
    correo: str
    password: str


class LoginRequest(BaseModel):
    correo: str
    password: str