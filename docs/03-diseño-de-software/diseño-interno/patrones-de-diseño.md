# Patrones de diseño

## Objetivo

Documentar los patrones de diseño y mecanismos arquitectónicos utilizados en los microservicios del sistema de gestión de incidencias ciudadanas, indicando dónde se aplican, qué problema resuelven y con qué tecnologías se implementan. El propósito es mantener una organización clara del código, facilitar el mantenimiento y mejorar la separación de responsabilidades.

## Contexto

- **Estilo arquitectónico:** Microservicios.
- **Enfoque interno:** Separación de responsabilidades mediante módulos de acceso a datos, modelos, esquemas, seguridad y lógica de los servicios.
- **Tecnologías:** Python, FastAPI, SQLAlchemy, PostgreSQL y PostGIS.
- **Servicios identificados:** Microservicio de Usuarios y Microservicio de Incidencias.
- **Comunicación:** API REST mediante solicitudes HTTP y respuestas JSON.
- **Seguridad:** Autenticación mediante tokens JWT y validación de permisos.

## Patrones y mecanismos aplicados

| Patrón o mecanismo | Dónde se usa | Problema que resuelve | Se implementa con | Archivos en el código |
|---|---|---|---|---|
| Repository / acceso a datos centralizado | Acceso de los microservicios a PostgreSQL | Evita distribuir la configuración y las sesiones de base de datos por todo el código | SQLAlchemy y sesiones de base de datos | `servicios/usuarios/app/database.py`, `servicios/incidencias/app/database.py` |
| Inyección de dependencias | Endpoints que necesitan una sesión de base de datos o un usuario autenticado | Evita crear manualmente las dependencias en cada endpoint y facilita su reutilización | `Depends()` de FastAPI | `servicios/usuarios/app/main.py`, `servicios/incidencias/app/main.py` |
| DTO / esquemas de datos | Validación de los datos de entrada de usuarios e incidencias | Separa la estructura de las solicitudes de los modelos de persistencia | Pydantic y `BaseModel` | `servicios/usuarios/app/schemas.py`, `servicios/incidencias/app/schemas.py` |
| Middleware | Comunicación entre el frontend y las API | Gestiona reglas transversales como CORS | `CORSMiddleware` de FastAPI | `servicios/usuarios/app/main.py`, `servicios/incidencias/app/main.py` |
| Autenticación mediante token | Inicio de sesión y protección de endpoints | Permite identificar al usuario que realiza una solicitud | JWT, OAuth2 y dependencias de FastAPI | `servicios/usuarios/app/security.py`, `servicios/usuarios/app/main.py`, `servicios/incidencias/app/security.py` |
| Adaptador geoespacial | Registro de coordenadas y búsqueda de incidencias cercanas | Permite representar ubicaciones y calcular distancias geográficas | GeoAlchemy2, PostGIS y funciones espaciales | `servicios/incidencias/app/main.py`, `servicios/incidencias/app/models.py` |

**Nota:** La tabla distingue patrones de diseño propiamente dichos de mecanismos y técnicas arquitectónicas. El uso de Repository se considera una aplicación parcial mediante el módulo de acceso a datos; en el código mostrado no se identifican clases de repositorio independientes.

## Cómo funciona cada patrón o mecanismo

| Patrón o mecanismo | En pocas palabras |
|---|---|
| Repository / acceso a datos | Los endpoints utilizan la sesión obtenida desde `get_db()` para consultar, registrar o actualizar información en PostgreSQL. |
| Inyección de dependencias | FastAPI proporciona automáticamente la sesión de base de datos o el usuario autenticado mediante `Depends()`. |
| DTO / esquemas de datos | Los esquemas, como `IncidenciaCrear` y `EstadoIncidencia`, definen los datos que debe recibir la API. |
| Middleware | `CORSMiddleware` establece las reglas para permitir solicitudes desde los orígenes configurados. |
| Autenticación mediante token | El microservicio de usuarios genera el token y el servicio de incidencias valida la identidad y el rol antes de permitir determinadas operaciones. |
| Adaptador geoespacial | Las coordenadas de una incidencia se representan mediante un punto geográfico y PostGIS calcula qué incidencias están dentro de un radio determinado. |

## Beneficios

- **Mantenibilidad:** La configuración de base de datos, seguridad y validación se encuentra separada en módulos.
- **Reutilización:** Las dependencias de FastAPI pueden utilizarse en distintos endpoints.
- **Validación:** Los esquemas permiten definir la estructura esperada de los datos recibidos.
- **Seguridad:** Los tokens permiten identificar a los usuarios y aplicar restricciones por rol.
- **Consultas geoespaciales:** PostGIS facilita la búsqueda de incidencias cercanas según las coordenadas y el radio solicitado.
- **Separación de servicios:** Los usuarios y las incidencias se gestionan mediante microservicios y configuraciones de base de datos independientes.

## Patrones previstos para siguientes iteraciones

| Patrón | Dónde se aplicaría | Cuándo |
|---|---|---|
| Repository formal | Acceso a datos de usuarios e incidencias | Cuando se requiera separar las consultas SQLAlchemy de la lógica de los endpoints. |
| Service Layer | Registro, actualización y consulta de incidencias | Cuando la lógica de negocio crezca y sea necesario evitar endpoints demasiado extensos. |
| Factory | Creación de configuraciones o componentes de infraestructura | Si aparecen distintas implementaciones o configuraciones que deban seleccionarse de manera uniforme. |
| Observer / eventos | Notificaciones sobre cambios de estado de incidencias | Cuando se implemente un mecanismo de notificaciones automáticas. |
| Circuit Breaker | Comunicación con servicios externos | Si se incorporan servicios externos y se necesita controlar fallos repetidos. |

## Consideraciones

Los patrones y mecanismos descritos se han identificado a partir de los archivos y fragmentos de código revisados. Los patrones previstos son propuestas para futuras iteraciones y no deben presentarse como funcionalidades ya implementadas.

Antes de la entrega final, se debe comprobar que las rutas de archivos, las dependencias y el comportamiento descrito coincidan con la versión definitiva del sistema.
