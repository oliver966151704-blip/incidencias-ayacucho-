# Principios de diseño (SOLID)

## Objetivo

Documentar cómo se relacionan los principios SOLID con la organización interna de los microservicios del sistema de gestión de incidencias ciudadanas, identificando las responsabilidades de sus módulos y las oportunidades para reducir el acoplamiento entre la lógica de la aplicación, la seguridad y las tecnologías de infraestructura.

## Contexto

- **Estilo arquitectónico:** Microservicios con FastAPI.
- **Enfoque interno:** Separación de responsabilidades mediante módulos de base de datos, modelos, esquemas, seguridad y endpoints.
- **Microservicios de referencia:** Usuarios e Incidencias.
- **Tecnologías:** Python, FastAPI, SQLAlchemy, PostgreSQL, PostGIS y JWT.
- **Módulo de referencia:** Incidencias, debido a que integra registro de reportes ciudadanos, fotografías, coordenadas geográficas, consultas por proximidad y actualización de estados.

## SOLID en el módulo Incidencias

![Principios SOLID aplicados al módulo Incidencias](../../img/solid-modulo-incidencias.png)

| **Principio** | **Dónde se aplica (módulo)** | **Cómo se aplica en el sistema** | **Archivos** |
|---|---|---|---|
| **S · Responsabilidad única** | Acceso a datos, modelos, esquemas y seguridad | Los archivos separan funciones: `database.py` configura la conexión, `models.py` define la entidad Incidencia, `schemas.py` valida datos y `security.py` valida el token. | `servicios/incidencias/app/database.py`, `models.py`, `schemas.py`, `security.py` |
| **O · Abierto/cerrado** | Geolocalización e infraestructura | La lógica geoespacial utiliza funciones de PostGIS. Se podría incorporar otra implementación geográfica mediante un componente separado, sin modificar innecesariamente la lógica de los endpoints. | `servicios/incidencias/app/main.py`, `models.py` |
| **L · Sustitución de Liskov** | Componentes intercambiables | No se identifica una implementación explícita de este principio en los fragmentos revisados. Podría aplicarse si se definen contratos comunes para diferentes proveedores de almacenamiento o servicios geográficos. | Aplicación futura: interfaces y adaptadores por definir. |
| **I · Segregación de interfaces** | Esquemas y endpoints | Los esquemas `IncidenciaCrear` y `EstadoIncidencia` representan necesidades de entrada diferentes: registrar una incidencia y solicitar un cambio de estado. | `servicios/incidencias/app/schemas.py`, `main.py` |
| **D · Inversión de dependencias** | Endpoints y acceso a datos | Los endpoints reciben la sesión de base de datos mediante `Depends(get_db)` y el usuario autenticado mediante `Depends(obtener_usuario_actual)`. Esto reduce la creación manual de dependencias dentro de cada operación. | `servicios/incidencias/app/main.py`, `database.py`, `security.py` |

**Nota:** La tabla diferencia las prácticas observables de las oportunidades de mejora. La presencia de módulos separados no demuestra, por sí sola, que los cinco principios SOLID estén implementados completamente.

## Qué pasaría sin aplicar estos principios

| **Situación del sistema** | **Sin una buena separación** | **Con una separación adecuada** |
|---|---|---|
| Cambia la configuración de PostgreSQL | Sería necesario revisar varios endpoints que gestionan conexiones directamente. | La configuración se centraliza en `database.py`. |
| Cambian los datos requeridos al registrar una incidencia | La validación podría quedar dispersa en los endpoints. | Los esquemas Pydantic permiten definir y validar la estructura de entrada. |
| Se necesita proteger una operación | La validación del token podría repetirse en cada endpoint. | La dependencia `obtener_usuario_actual` permite reutilizar la validación. |
| Se incorpora otro proveedor de almacenamiento de fotografías | La lógica de archivos podría quedar acoplada a la implementación actual. | Un adaptador de almacenamiento permitiría aislar la integración, si se implementa. |
| Se requiere probar la lógica de negocio | Las pruebas podrían depender de PostgreSQL y de otros componentes reales. | La separación de dependencias facilitaría utilizar sustitutos de prueba, si se refactoriza la lógica correspondiente. |

## Relación con la arquitectura y los patrones de diseño

| **Principio** | **Relación con el proyecto** |
|---|---|
| Responsabilidad única | Se refleja parcialmente en la separación entre `database.py`, `models.py`, `schemas.py` y `security.py`. |
| Abierto/cerrado | Podría reforzarse separando las integraciones geoespaciales y el almacenamiento de fotografías detrás de contratos estables. |
| Sustitución de Liskov | Requiere contratos e implementaciones intercambiables; no se confirma en el código revisado. |
| Segregación de interfaces | Los esquemas específicos para crear incidencias y cambiar estados evitan utilizar un único esquema para todas las solicitudes. |
| Inversión de dependencias | `Depends()` facilita proporcionar sesiones y usuarios autenticados; una arquitectura con servicios e interfaces independientes permitiría fortalecer este principio. |

## Mejoras previstas para siguientes iteraciones

| **Mejora** | **Dónde se aplicaría** | **Beneficio esperado** |
|---|---|---|
| Service Layer | Lógica de registro, consulta y actualización de incidencias | Separar la lógica de negocio de los endpoints. |
| Repository formal | Operaciones de consulta y persistencia | Aislar las consultas SQLAlchemy del resto de la aplicación. |
| Adaptador de almacenamiento | Guardado y recuperación de fotografías | Facilitar un cambio entre almacenamiento local y almacenamiento de objetos. |
| Interfaces para servicios externos | Integraciones geográficas o futuras notificaciones | Permitir sustituir implementaciones con menor acoplamiento. |
| Pruebas unitarias con dependencias sustitutas | Servicios, seguridad y acceso a datos | Verificar el comportamiento de los componentes de forma independiente. |

## Consideraciones finales

El sistema ya presenta separación de responsabilidades en sus archivos principales y utiliza inyección de dependencias de FastAPI. Sin embargo, algunos principios SOLID requieren una refactorización adicional para considerarse implementados de forma explícita. Las mejoras propuestas deberán desarrollarse y comprobarse mediante pruebas antes de describirse como funcionalidades existentes.
