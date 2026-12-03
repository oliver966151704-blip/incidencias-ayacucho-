import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Configurar la base de datos de pruebas antes de importar la aplicación
os.environ["DATABASE_URL"] = (
    "postgresql://postgres:postgres@localhost:5432/usuarios_test_db"
)

# Facilitar la importación del paquete app
SERVICIO_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SERVICIO_DIR))

from app.main import app
from app.database import Base, engine, get_db
from sqlalchemy.orm import sessionmaker


TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


@pytest.fixture(scope="session", autouse=True)
def preparar_base_datos():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()