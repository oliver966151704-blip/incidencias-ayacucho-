# Diseño interno de módulos

**Proyecto:** Sistema geolocalizado de gestión de incidencias ciudadanas  
**Ubicación:** Distrito de Jesús Nazareno, Ayacucho, Perú  
**Arquitectura:** Microservicios con organización interna por responsabilidades  
**Tecnologías:** Python, FastAPI, SQLAlchemy, PostgreSQL, PostGIS, JWT y React  
**Nivel C4:** Nivel 4 – Diseño interno y código  
**Versión:** 1.0

## 1. Propósito

El presente documento describe la organización interna de los módulos que conforman el sistema geolocalizado de gestión de incidencias ciudadanas. Su finalidad es identificar los archivos, componentes, responsabilidades y relaciones entre las partes del sistema, tomando como referencia la implementación desarrollada con FastAPI, SQLAlchemy y PostgreSQL con extensión PostGIS.

Los objetivos son:

- Identificar la responsabilidad de cada archivo dentro de los microservicios.
- Separar las operaciones relacionadas con usuarios de las operaciones relacionadas con incidencias ciudadanas.
- Describir la interacción entre las rutas, los esquemas, los modelos, la autenticación y las bases de datos.
- Explicar el procesamiento de las coordenadas geográficas y las consultas de incidencias cercanas.
- Facilitar el mantenimiento, las pruebas y la evolución del sistema.

## 2. Estructura de carpetas

La estructura actual del backend se organiza en dos microservicios: Usuarios e Incidencias.

```text
incidencias-ayacucho/
├── frontend/
│   └── src/
│       └── App.jsx
│
├── servicios/
│   ├── usuarios/
│   │   ├── app/
│   │   │   ├── database.py
│   │   │   ├── main.py
│   │   │   ├── models.py
│   │   │   ├── schemas.py
│   │   │   └── security.py
│   │   ├── Dockerfile
│   │   └── requirements.txt
│   │
│   ├── incidencias/
│   │   ├── app/
│   │   │   ├── database.py
│   │   │   ├── main.py
│   │   │   ├── models.py
│   │   │   ├── schemas.py
│   │   │   └── security.py
│   │   ├── Dockerfile
│   │   └── requirements.txt
│   │
│   ├── .env
│   ├── .gitignore
│   ├── docker-compose.yml
│   └── Dockerfile.postgis
│
└── docs/
    └── 03-diseño-de-software/
        └── diseño-interno/
            └── diseño-interno-de-modulos.md
```

### 2.1 Responsabilidad de los archivos

| Archivo | Módulo | Responsabilidad |
|---|---|---|
| `main.py` | Usuarios | Define las rutas HTTP para registrar usuarios, iniciar sesión y consultar el perfil. |
| `database.py` | Usuarios | Configura la conexión con PostgreSQL y administra las sesiones de base de datos. |
| `models.py` | Usuarios | Define la entidad `Usuario` y sus campos persistentes. |
| `schemas.py` | Usuarios | Define los esquemas de entrada para crear usuarios e iniciar sesión. |
| `security.py` | Usuarios | Gestiona el hash de contraseñas, la generación y validación de tokens JWT. |
| `main.py` | Incidencias | Define las operaciones para registrar, consultar y actualizar incidencias. |
| `database.py` | Incidencias | Configura la conexión y las sesiones de PostgreSQL. |
| `models.py` | Incidencias | Define la entidad `Incidencia`, sus atributos y su ubicación geográfica. |
| `schemas.py` | Incidencias | Define los datos requeridos para registrar una incidencia y modificar su estado. |
| `security.py` | Incidencias | Extrae y valida la información del usuario autenticado mediante JWT. |
| `Dockerfile` | Ambos | Define las instrucciones para construir la imagen de cada microservicio. |
| `docker-compose.yml` | Infraestructura | Coordina la ejecución de los servicios y sus bases de datos. |
| `App.jsx` | Frontend | Implementa la interfaz web para los usuarios y la interacción con las API. |

## 3. Módulo de Usuarios

El microservicio de Usuarios administra las cuentas, las credenciales y la autenticación del sistema. Su modelo principal es `Usuario`, que contiene los datos de identificación y el rol de cada persona.

### 3.1 Modelo de datos

La entidad `Usuario` contiene los siguientes atributos:

- `id`: identificador único del usuario.
- `nombre`: nombre de la persona.
- `correo`: dirección de correo electrónico única.
- `password`: contraseña almacenada mediante un hash.
- `rol`: rol asignado, cuyo valor predeterminado es `CIUDADANO`.

### 3.2 Operaciones principales

| Operación | Método HTTP | Ruta | Responsabilidad |
|---|---|---|---|
| Registrar usuario | POST | `/usuarios` | Comprueba si el correo existe, cifra la contraseña y registra al usuario. |
| Iniciar sesión | POST | `/login` | Valida las credenciales y genera un token JWT. |
| Consultar perfil | GET | `/usuarios/perfil` | Devuelve la información disponible del usuario autenticado. |
| Verificar servicio | GET | `/salud` | Informa el estado del microservicio. |

### 3.3 Funcionamiento interno

El flujo de registro comienza cuando el frontend envía los datos del usuario. El microservicio comprueba si el correo ya se encuentra registrado, aplica la función de hash a la contraseña y almacena el registro en su base de datos.

Durante el inicio de sesión, el sistema compara las credenciales recibidas con los datos almacenados. Si son válidas, genera un token JWT que incluye información como el identificador, el correo y el rol del usuario.

## 4. Módulo de Incidencias

El microservicio de Incidencias administra los reportes ciudadanos, sus estados, sus fotografías y sus coordenadas geográficas.

### 4.1 Modelo de datos

La entidad `Incidencia` contiene los siguientes atributos:

- `id`: identificador único de la incidencia.
- `titulo`: título o nombre del problema reportado.
- `descripcion`: detalle de la situación.
- `categoria`: clasificación de la incidencia.
- `estado`: estado actual, cuyo valor predeterminado es `REGISTRADA`.
- `usuario_id`: identificador del usuario que registra la incidencia.
- `latitud`: coordenada geográfica de latitud.
- `longitud`: coordenada geográfica de longitud.
- `ubicacion`: punto geográfico almacenado mediante PostGIS, con referencia espacial SRID 4326.
- `foto_url`: ruta de referencia de la fotografía, cuando existe.

### 4.2 Operaciones principales

| Operación | Método HTTP | Ruta | Responsabilidad |
|---|---|---|---|
| Registrar incidencia | POST | `/incidencias` | Recibe los datos del reporte, las coordenadas y una fotografía. |
| Listar incidencias | GET | `/incidencias` | Recupera las incidencias registradas. |
| Consultar incidencia | GET | `/incidencias/{incidencia_id}` | Recupera una incidencia específica. |
| Buscar incidencias cercanas | GET | `/incidencias/cercanas` | Consulta reportes dentro de un radio geográfico. |
| Cambiar estado | PATCH | `/incidencias/{incidencia_id}/estado` | Actualiza el estado si el usuario autenticado tiene rol de administrador. |
| Verificar servicio | GET | `/salud` | Informa el estado del microservicio. |

### 4.3 Registro de incidencias y fotografías

Al registrar una incidencia, el backend recibe el título, la descripción, la categoría, la latitud, la longitud y el archivo fotográfico.

La implementación realiza comprobaciones sobre la extensión, el tipo de imagen y el tamaño máximo de 5 MB. A continuación, genera un nombre de archivo único y guarda la imagen en el directorio `/app/uploads`.

El registro almacena la referencia a la imagen mediante el atributo `foto_url`. La fotografía se sirve a través de la ruta estática `/uploads`.

La persistencia de las fotografías depende de que el directorio de archivos esté conservado mediante un volumen o un almacenamiento persistente en el entorno de despliegue.

### 4.4 Procesamiento geográfico con PostGIS

El sistema utiliza PostGIS para almacenar puntos geográficos y realizar consultas por proximidad.

La ubicación se construye mediante `ST_MakePoint(longitud, latitud)` y `ST_SetSRID(..., 4326)`. Para calcular las distancias y filtrar incidencias cercanas, se emplean `ST_Distance` y `ST_DWithin`, utilizando el tipo `Geography` para expresar las distancias en metros.

La operación de búsqueda recibe los parámetros `latitud`, `longitud` y `radio_metros`. El radio predeterminado es de 2000 metros.

Los resultados se ordenan según la distancia al punto de referencia y contienen información como el identificador, el título, la categoría, el estado y la distancia calculada.

## 5. Organización interna y reglas de dependencia

El sistema tiene una organización interna por responsabilidades. No obstante, en la implementación actual, las rutas y parte de la lógica de procesamiento se encuentran directamente en `main.py`; por ello, no se considera que exista una separación completa mediante Clean Architecture.

### 5.1 Diagrama de organización interna

```mermaid
flowchart TB
    subgraph SISTEMA["Sistema de gestión de incidencias ciudadanas"]
        subgraph USUARIOS["Microservicio de Usuarios"]
            UAPI["main.py<br/>Rutas y operaciones"]
            USCHEMA["schemas.py<br/>Validación de entrada"]
            UMODEL["models.py<br/>Entidad Usuario"]
            USEC["security.py<br/>Hash y JWT"]
            UDB["database.py<br/>Sesión SQLAlchemy"]
            UPG[("PostgreSQL<br/>usuarios_db")]

            UAPI --> USCHEMA
            UAPI --> UMODEL
            UAPI --> USEC
            UAPI --> UDB
            UDB --> UPG
        end

        subgraph INCIDENCIAS["Microservicio de Incidencias"]
            IAPI["main.py<br/>Rutas y operaciones"]
            ISCHEMA["schemas.py<br/>Validación de entrada"]
            IMODEL["models.py<br/>Entidad Incidencia"]
            ISEC["security.py<br/>Validación JWT"]
            IDB["database.py<br/>Sesión SQLAlchemy"]
            IPG[("PostgreSQL + PostGIS<br/>incidencias_db")]
            IMG["Directorio /app/uploads<br/>Fotografías"]

            IAPI --> ISCHEMA
            IAPI --> IMODEL
            IAPI --> ISEC
            IAPI --> IDB
            IDB --> IPG
            IAPI --> IMG
        end
    end

    UAPI -. "Emite token JWT" .-> ISEC
```

**Interpretación:** cada microservicio tiene sus propios archivos de configuración, modelos y acceso a datos. El servicio de Usuarios emite el token JWT y el servicio de Incidencias lo valida para identificar al usuario que realiza determinadas operaciones.

### 5.2 Reglas de dependencia

1. Cada microservicio administra su propia conexión y sesión de base de datos.
2. Los esquemas de Pydantic definen la estructura de los datos de entrada.
3. Los modelos de SQLAlchemy representan los registros almacenados.
4. Las operaciones HTTP están definidas en `main.py`.
5. El servicio de Incidencias valida el token JWT antes de procesar las operaciones protegidas.
6. El cambio de estado de una incidencia exige el rol `ADMINISTRADOR`.
7. Las consultas geográficas se ejecutan en PostgreSQL con PostGIS.
8. La comunicación entre el frontend y los microservicios se realiza mediante solicitudes HTTP.
9. El token JWT debe generarse y validarse con claves y algoritmos compatibles en ambos servicios.
10. La separación de bases de datos evita que un microservicio dependa directamente de las tablas internas del otro.

## 6. Diagrama de clases

El siguiente diagrama representa las entidades y los principales componentes identificados en el código actual.

```mermaid
classDiagram
    class Usuario {
        +int id
        +str nombre
        +str correo
        +str password
        +str rol
    }

    class Incidencia {
        +int id
        +str titulo
        +str descripcion
        +str categoria
        +str estado
        +int usuario_id
        +float latitud
        +float longitud
        +Geometry ubicacion
        +str foto_url
    }

    class UsuarioCrear {
        +str nombre
        +str correo
        +str password
    }

    class LoginRequest {
        +str correo
        +str password
    }

    class IncidenciaCrear {
        +str titulo
        +str descripcion
        +str categoria
        +float latitud
        +float longitud
    }

    class EstadoIncidencia {
        +str estado
    }

    class ServicioUsuarios {
        +crear_usuario()
        +login()
        +perfil()
    }

    class ServicioIncidencias {
        +crear_incidencia()
        +listar_incidencias()
        +obtener_incidencia()
        +incidencias_cercanas()
        +cambiar_estado()
    }

    UsuarioCrear ..> Usuario : datos de registro
    LoginRequest ..> Usuario : credenciales
    IncidenciaCrear ..> Incidencia : datos del reporte
    EstadoIncidencia ..> Incidencia : nuevo estado
    ServicioUsuarios ..> Usuario : consulta y registro
    ServicioIncidencias ..> Incidencia : consulta y actualización
```

**Nota:** `UsuarioCrear`, `LoginRequest`, `IncidenciaCrear` y `EstadoIncidencia` son esquemas de entrada, no entidades persistentes. El diagrama presenta las relaciones lógicas entre los componentes y no implica que todos pertenezcan al mismo proceso.

## 7. Flujo de ejecución: registrar una incidencia

El registro de una incidencia requiere la participación del frontend, el microservicio de Incidencias, el mecanismo de autenticación, la base de datos y el almacenamiento de fotografías.

### 7.1 Diagrama de secuencia

```mermaid
sequenceDiagram
    actor Ciudadano
    participant FE as Frontend React
    participant API as Microservicio Incidencias
    participant JWT as Validador JWT
    participant FS as Almacenamiento de fotos
    participant DB as PostgreSQL/PostGIS

    Ciudadano->>FE: Completa formulario y selecciona ubicación
    FE->>API: POST /incidencias con token y formulario multipart
    API->>JWT: Validar token de acceso
    JWT-->>API: Identidad y rol del usuario
    API->>API: Validar extensión, tipo y tamaño de imagen
    API->>FS: Guardar fotografía
    FS-->>API: Ruta de la fotografía
    API->>DB: Insertar incidencia y punto geográfico
    DB-->>API: Confirmación del registro
    API-->>FE: Respuesta con identificador y datos
    FE-->>Ciudadano: Mostrar confirmación
```

### 7.2 Descripción del flujo

| Paso | Origen → destino | Acción | Componente |
|---|---|---|---|
| 1 | Ciudadano → Frontend | Completa el formulario y selecciona la ubicación. | Presentación |
| 2 | Frontend → Incidencias | Envía los datos y el token de autenticación. | API REST |
| 3 | Incidencias → Seguridad | Comprueba la validez del token. | Seguridad |
| 4 | Incidencias | Verifica las características de la imagen. | Validación |
| 5 | Incidencias → Almacenamiento | Guarda la fotografía y obtiene su ruta. | Archivos |
| 6 | Incidencias → PostgreSQL/PostGIS | Registra los datos y la ubicación geográfica. | Persistencia |
| 7 | PostgreSQL/PostGIS → Incidencias | Devuelve la confirmación del registro. | Persistencia |
| 8 | Incidencias → Frontend | Responde con los datos principales de la incidencia. | API REST |
| 9 | Frontend → Ciudadano | Presenta el resultado de la operación. | Presentación |

Si la autenticación o las validaciones fallan, el backend devuelve el error correspondiente. La implementación debe considerar también la eliminación de una fotografía si el guardado de la incidencia en la base de datos falla, para evitar archivos sin registro asociado.

## 8. Flujo de ejecución: consultar incidencias cercanas

La búsqueda por proximidad permite identificar reportes próximos a una ubicación determinada dentro del distrito de Jesús Nazareno.

```mermaid
sequenceDiagram
    actor Usuario
    participant FE as Frontend React
    participant API as Microservicio Incidencias
    participant GEO as PostGIS

    Usuario->>FE: Solicita incidencias cercanas
    FE->>API: GET /incidencias/cercanas?latitud&longitud&radio_metros
    API->>GEO: Construir punto geográfico de referencia
    API->>GEO: Aplicar ST_DWithin
    API->>GEO: Calcular distancia con ST_Distance
    GEO-->>API: Incidencias ordenadas por distancia
    API-->>FE: Lista y distancias en metros
    FE-->>Usuario: Mostrar resultados cercanos
```

El endpoint recibe las coordenadas de referencia y el radio de búsqueda. PostGIS filtra los puntos que se encuentran dentro del radio y calcula la distancia entre cada incidencia y el punto indicado. Finalmente, el backend devuelve los resultados ordenados por cercanía.

## 9. Código de referencia

Los siguientes fragmentos ilustran las operaciones principales del código existente. No sustituyen a los archivos completos del proyecto.

### 9.1 Configuración de la base de datos

Archivo: `servicios/incidencias/app/database.py`

```python
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@db-incidencias:5432/incidencias_db"
)

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

**Responsabilidad:** crear la conexión con PostgreSQL, definir la sesión de SQLAlchemy y proporcionar una sesión para las operaciones que la requieran.

### 9.2 Modelo de incidencia geolocalizada

Archivo: `servicios/incidencias/app/models.py`

```python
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
        Geometry(geometry_type="POINT", srid=4326),
        nullable=True
    )
    foto_url = Column(String(500), nullable=True)
```

**Responsabilidad:** representar la tabla `incidencias`, almacenar sus atributos y asociar las coordenadas con un punto espacial.

### 9.3 Validación del usuario mediante JWT

Archivo: `servicios/incidencias/app/security.py`

```python
import os

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "clave-desarrollo")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


def obtener_usuario_actual(
    token: str = Depends(oauth2_scheme)
):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        usuario_id = payload.get("sub")
        correo = payload.get("correo")
        rol = payload.get("rol")

        if usuario_id is None or correo is None:
            raise HTTPException(
                status_code=401,
                detail="Token inválido"
            )

        return {
            "id": int(usuario_id),
            "correo": correo,
            "rol": rol
        }

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"}
        )
```

**Responsabilidad:** verificar el token, recuperar los datos incluidos en él y proporcionar la identidad del usuario a las rutas protegidas.

### 9.4 Consulta de incidencias cercanas

Archivo: `servicios/incidencias/app/main.py`

```python
from sqlalchemy import cast, func
from geoalchemy2 import Geography


@app.get("/incidencias/cercanas")
def incidencias_cercanas(
    latitud: float,
    longitud: float,
    radio_metros: float = 2000,
    db: Session = Depends(get_db)
):
    punto = func.ST_SetSRID(
        func.ST_MakePoint(longitud, latitud),
        4326
    )

    ubicacion_geography = cast(
        Incidencia.ubicacion,
        Geography
    )

    punto_geography = cast(
        punto,
        Geography
    )

    distancia = func.ST_Distance(
        ubicacion_geography,
        punto_geography
    )

    incidencias = db.query(
        Incidencia,
        distancia.label("distancia_metros")
    ).filter(
        func.ST_DWithin(
            ubicacion_geography,
            punto_geography,
            radio_metros
        )
    ).order_by(
        distancia
    ).all()

    return {
        "radio_metros": radio_metros,
        "latitud": latitud,
        "longitud": longitud,
        "total": len(incidencias),
        "incidencias": [
            {
                "id": incidencia.id,
                "titulo": incidencia.titulo,
                "categoria": incidencia.categoria,
                "estado": incidencia.estado,
                "latitud": incidencia.latitud,
                "longitud": incidencia.longitud,
                "distancia_metros": round(distancia, 2)
            }
            for incidencia, distancia in incidencias
        ]
    }
```

**Responsabilidad:** construir la ubicación de referencia, filtrar incidencias mediante un radio geográfico, calcular sus distancias y devolverlas ordenadas por proximidad.

### 9.5 Control de acceso para cambiar el estado

Archivo: `servicios/incidencias/app/main.py`

```python
@app.patch("/incidencias/{incidencia_id}/estado")
def cambiar_estado(
    incidencia_id: int,
    estado_data: EstadoIncidencia,
    usuario_actual: dict = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if usuario_actual["rol"] != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para cambiar el estado de una incidencia"
        )

    # A continuación se valida el estado,
    # se busca la incidencia y se guarda el cambio.
```

**Responsabilidad:** restringir la modificación del estado a los usuarios cuyo rol sea `ADMINISTRADOR`. El fragmento muestra la comprobación de permisos; el método completo también valida el estado permitido y la existencia de la incidencia.

## 10. Consideraciones técnicas

1. **Separación de servicios:** Usuarios e Incidencias deben mantenerse como servicios independientes.
2. **Seguridad:** las claves JWT deben configurarse mediante variables de entorno seguras. El valor `clave-desarrollo` solo debe utilizarse en desarrollo local.
3. **Contraseñas:** deben almacenarse mediante hash y nunca en texto plano.
4. **Geolocalización:** las coordenadas deben mantener el orden correcto: longitud primero y latitud después al construir el punto PostGIS.
5. **Persistencia de fotografías:** debe comprobarse que el directorio de archivos persiste durante los reinicios y despliegues.
6. **Validación de entradas:** se deben comprobar los formatos, los tamaños y los valores permitidos.
7. **Consistencia:** el guardado de la imagen y el registro de la incidencia requieren un tratamiento de errores para evitar archivos huérfanos.
8. **Pruebas:** deben verificarse los casos exitosos y los errores de autenticación, permisos, validación y consultas geográficas.

## 11. Conclusión

El diseño interno del sistema se organiza en dos microservicios que cumplen responsabilidades diferenciadas. El microservicio de Usuarios administra las cuentas y genera los tokens de autenticación; el microservicio de Incidencias gestiona los reportes ciudadanos, los estados, las fotografías y las consultas espaciales mediante PostgreSQL y PostGIS.

La estructura basada en archivos específicos para rutas, modelos, esquemas, seguridad y conexión a datos facilita la comprensión del código y su mantenimiento. Como mejora futura, se puede separar la lógica de negocio de `main.py` mediante servicios de aplicación, repositorios e interfaces, con el propósito de reforzar la separación de responsabilidades y facilitar las pruebas unitarias.

**Nota de alcance:** los diagramas y descripciones de este documento representan la estructura identificada en el código proporcionado. Antes de presentar los resultados como una arquitectura completamente implementada, se deben verificar las configuraciones, las rutas y la persistencia en el entorno de despliegue.
