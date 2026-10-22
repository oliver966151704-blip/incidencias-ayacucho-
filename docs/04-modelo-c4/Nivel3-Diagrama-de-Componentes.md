# Nivel 3 · Diagrama de componentes

> **Proyecto:** Sistema geolocalizado de gestión de incidencias ciudadanas en el distrito de Jesús Nazareno, Ayacucho  
> **Contenedor detallado:** Microservicio de Incidencias  
> **Modelo:** C4 · Nivel 3 de 4 · **Versión:** 1.0

---

## 1. Objetivo

Abrir el microservicio de incidencias y mostrar sus principales componentes, la responsabilidad de cada uno y cómo se relacionan con el microservicio de usuarios, la base de datos PostgreSQL con PostGIS y la aplicación web.

| **Aspecto** | **Descripción** |
|---|---|
| Pregunta que responde | ¿Cómo se organiza internamente el microservicio de incidencias y qué función cumple cada componente? |
| Audiencia | Arquitectos, desarrolladores y evaluadores del proyecto |
| Qué es un componente | Una parte del sistema con una responsabilidad específica, como las rutas, los modelos, los esquemas o la lógica de negocio |
| Nivel anterior | `Nivel2-DiagramadeContenedores.md` |
| Siguiente nivel | `Nivel4-DiagramadeCodigo.md` |

---

## 2. Diagrama

![Diagrama de componentes del microservicio de incidencias](../img/componentes_incidencias.png)

> **Archivo editable:** `docs/img/fuentes/nivel3-componentes-incidencias.drawio`

---

## 3. Componentes

| **Componente** | **Responsabilidad** | **Funcionalidades principales** | **Tecnología o ubicación** |
|---|---|---|---|
| Aplicación web | Interfaz para los ciudadanos y administradores | Inicio de sesión, registro de incidencias, mapa y consulta de reportes | React, Vite y Leaflet |
| API de incidencias | Punto de entrada del microservicio | Recibir solicitudes HTTP, validar parámetros y responder al frontend | FastAPI |
| Rutas de incidencias | Exponer las operaciones disponibles | Registrar, listar, consultar incidencias, buscar cercanas y actualizar estados | FastAPI |
| Modelos de incidencias | Representar los datos almacenados | Definir los campos de las incidencias y la ubicación geográfica | SQLAlchemy y GeoAlchemy2 |
| Esquemas de incidencias | Validar los datos de entrada y salida | Validar títulos, descripciones, categorías, coordenadas y estados | Pydantic |
| Servicio de incidencias | Coordinar las operaciones del negocio | Registrar reportes, consultar incidencias y aplicar reglas de actualización | Python, si está implementado como módulo separado |
| Acceso a datos | Consultar y persistir la información | Guardar y recuperar incidencias y realizar consultas geográficas | SQLAlchemy |
| Base de datos geoespacial | Almacenar incidencias y ubicaciones | Guardar coordenadas y consultar incidencias dentro de un radio | PostgreSQL y PostGIS |
| Seguridad y autorización | Controlar el acceso a las operaciones protegidas | Validar tokens JWT y restringir cambios de estado según el rol | FastAPI y JWT |
| Microservicio de usuarios | Gestionar la identidad de los usuarios | Registro, inicio de sesión y emisión de tokens de acceso | FastAPI y PostgreSQL |

**Nota:** Los nombres de los componentes son una representación lógica. Ajusta las rutas y los nombres de archivos a los que realmente existen en tu código.

---

## 4. Relaciones entre componentes

| **Origen** | **Destino** | **Descripción** | **Tipo de comunicación** |
|---|---|---|---|
| Ciudadano o administrador | Aplicación web | Utiliza el sistema desde el navegador | HTTPS o HTTP en desarrollo |
| Aplicación web | API de incidencias | Envía solicitudes para registrar y consultar reportes | REST/JSON |
| Aplicación web | Microservicio de usuarios | Envía credenciales para iniciar sesión | REST/JSON |
| API de incidencias | Rutas de incidencias | Recibe y distribuye las solicitudes HTTP | Llamada interna |
| Rutas de incidencias | Esquemas de incidencias | Valida los datos recibidos y las respuestas | Validación interna |
| Rutas de incidencias | Seguridad y autorización | Comprueba la identidad y los permisos del usuario | Validación de token JWT |
| Rutas de incidencias | Acceso a datos | Consulta o guarda información | Llamada interna |
| Acceso a datos | Base de datos geoespacial | Lee y escribe incidencias | SQL mediante PostgreSQL |
| Acceso a datos | PostGIS | Ejecuta consultas espaciales y búsquedas por proximidad | SQL espacial |
| Microservicio de usuarios | Base de datos de usuarios | Almacena usuarios y datos de autenticación | SQL mediante PostgreSQL |

---

## 5. Relaciones con las bases de datos y servicios externos

| **Componente** | **Destino** | **Descripción** | **Tecnología o protocolo** |
|---|---|---|---|
| Acceso a datos de incidencias | Base de datos de incidencias | Guarda los reportes ciudadanos | PostgreSQL |
| Consultas geográficas | PostGIS | Calcula proximidad y consulta ubicaciones | SQL espacial |
| Seguridad y autorización | Microservicio de usuarios | Utiliza el token emitido durante el inicio de sesión | JWT; no implica necesariamente una consulta en cada petición |
| Aplicación web | Servicio de mapas | Presenta las ubicaciones de las incidencias | Leaflet |
| Servicios backend | Infraestructura de despliegue | Ejecuta los microservicios y las bases de datos según la configuración | Docker y/o Railway, según el entorno |

---

## 6. Reglas de organización interna

| **N.º** | **Regla** | **Motivo** |
|---|---|---|
| 1 | El microservicio de incidencias administra sus propias operaciones y datos | Mantener la responsabilidad del servicio |
| 2 | El frontend accede al backend mediante endpoints REST | Separar la interfaz de la lógica del servidor |
| 3 | Las coordenadas se almacenan y consultan con soporte geoespacial | Facilitar la búsqueda de incidencias cercanas |
| 4 | Las operaciones protegidas deben validar el token y los permisos correspondientes | Evitar modificaciones no autorizadas |
| 5 | La base de datos de usuarios y la de incidencias permanecen separadas si así está configurada la arquitectura | Reducir el acoplamiento entre microservicios |
| 6 | La estructura final del diagrama debe corresponder al código implementado | Mantener la documentación técnica coherente con el sistema real |

---

## 7. Observaciones

- El diagrama describe el diseño lógico del microservicio; no significa que cada responsabilidad corresponda a un archivo independiente.
- La búsqueda por radio utiliza las capacidades geoespaciales de PostGIS.
- La autorización de cambios de estado debe comprobar el rol correspondiente en el backend, no solamente ocultar controles en la interfaz.
- Antes de presentar el documento, verifica que las carpetas, rutas, modelos y funciones mencionados existan en el repositorio.
