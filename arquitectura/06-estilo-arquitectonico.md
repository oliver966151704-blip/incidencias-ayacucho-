# 6. Estilo arquitectónico

## 6.1 Estilo seleccionado

El sistema geolocalizado de gestión de incidencias ciudadanas en Ayacucho
utiliza un estilo arquitectónico basado en **microservicios**.

Este estilo permite dividir el sistema en servicios independientes, donde
cada servicio se encarga de una responsabilidad específica del negocio.

Para la solución propuesta se identifican principalmente dos
microservicios:

- Microservicio de Usuarios.
- Microservicio de Incidencias.

Cada microservicio dispone de su propia responsabilidad y base de datos.

## 6.2 Justificación

La selección del estilo basado en microservicios responde principalmente a
los drivers de escalabilidad, seguridad, geolocalización, API REST y
mantenibilidad.

La separación de responsabilidades permite que el servicio de usuarios
gestione la autenticación y los roles, mientras que el servicio de
incidencias gestione el registro, consulta, estados y ubicación geográfica
de las incidencias.

Esta organización también facilita la evolución independiente de los
servicios.

## 6.3 Componentes principales

### Frontend

Desarrollado con React y Vite.

Responsabilidades:

- Interfaz de usuario.
- Inicio de sesión.
- Registro de incidencias.
- Consulta de incidencias.
- Visualización de incidencias en el mapa.
- Consulta de incidencias cercanas.
- Gestión de la sesión del usuario.

### Microservicio de Usuarios

Desarrollado con FastAPI.

Responsabilidades:

- Registro de usuarios.
- Autenticación.
- Generación de JWT.
- Gestión de roles.
- Validación de usuarios.

Base de datos:

`usuarios_db`

### Microservicio de Incidencias

Desarrollado con FastAPI.

Responsabilidades:

- Registro de incidencias.
- Consulta de incidencias.
- Gestión del estado.
- Gestión de coordenadas geográficas.
- Consulta de incidencias cercanas.

Base de datos:

`incidencias_db`

La base de datos utiliza PostgreSQL con PostGIS para las operaciones
geográficas.

### Bases de datos

El sistema utiliza una base de datos independiente para cada
microservicio.

```text
MS-Usuarios
     |
     └── usuarios_db
         PostgreSQL

MS-Incidencias
     |
     └── incidencias_db
         PostgreSQL + PostGIS
         