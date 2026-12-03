

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

SERVICIO_DIR = Path(__file__).resolve().parents[1]
TEST_DIR = Path(__file__).resolve().parent
UPLOADS_TEST = TEST_DIR / "uploads"

# Base de datos exclusiva de pruebas
os.environ["DATABASE_URL"] = (
    "postgresql://postgres:postgres@localhost:5433/incidencias_test_db"
)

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
def client(monkeypatch):
    UPLOADS_TEST.mkdir(parents=True, exist_ok=True)

    # Redirigir las fotografías a la carpeta temporal
    monkeypatch.setattr(
        "app.main.os.makedirs",
        lambda *args, **kwargs: None
    )

    monkeypatch.setattr(
        "app.main.os.path.join",
        lambda directory, filename: str(UPLOADS_TEST / filename)
        if directory == "/app/uploads"
        else os.path.join(directory, filename)
    )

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
