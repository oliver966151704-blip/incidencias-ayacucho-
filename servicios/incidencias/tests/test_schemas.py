import pytest
from pydantic import ValidationError
from app.schemas import IncidenciaCrear, EstadoIncidencia


def test_incidencia_valida():
    incidencia = IncidenciaCrear(
        titulo="Bache en la avenida",
        descripcion="Existe un bache grande en la vía principal",
        categoria="TRANSITO",
        latitud=-13.1631,
        longitud=-74.2236
    )

    assert incidencia.titulo == "Bache en la avenida"


def test_titulo_demasiado_corto():
    with pytest.raises(ValidationError):
        IncidenciaCrear(
            titulo="Sol",
            descripcion="Existe un bache grande en la vía principal",
            categoria="TRANSITO",
            latitud=-13.1631,
            longitud=-74.2236
        )


def test_latitud_fuera_de_rango():
    with pytest.raises(ValidationError):
        IncidenciaCrear(
            titulo="Bache en la avenida",
            descripcion="Existe un bache grande en la vía principal",
            categoria="TRANSITO",
            latitud=100,
            longitud=-74.2236
        )


def test_longitud_fuera_de_rango():
    with pytest.raises(ValidationError):
        IncidenciaCrear(
            titulo="Bache en la avenida",
            descripcion="Existe un bache grande en la vía principal",
            categoria="TRANSITO",
            latitud=-13.1631,
            longitud=200
        )


def test_estado_valido():
    estado = EstadoIncidencia(estado="RESUELTA")
    assert estado.estado == "RESUELTA"


def test_estado_invalido():
    with pytest.raises(ValidationError):
        EstadoIncidencia(estado="PENDIENTE")