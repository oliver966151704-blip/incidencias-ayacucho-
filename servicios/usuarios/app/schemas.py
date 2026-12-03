from pydantic import BaseModel, EmailStr, Field


class UsuarioCrear(BaseModel):
    nombre: str = Field(
        min_length=3,
        max_length=100
    )
    correo: EmailStr
    password: str = Field(
        min_length=8,
        max_length=72
    )


class LoginRequest(BaseModel):
    correo: EmailStr
    password: str