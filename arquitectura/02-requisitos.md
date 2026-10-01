# 2. Requisitos

## 2.1 Requisitos funcionales

Los requisitos funcionales describen las principales funciones que debe proporcionar el sistema.

| Código | Requisito |
|---|---|
| RF01 | El sistema debe permitir registrar usuarios. |
| RF02 | El sistema debe permitir iniciar sesión mediante credenciales. |
| RF03 | El sistema debe identificar el rol del usuario autenticado. |
| RF04 | El sistema debe permitir registrar incidencias ciudadanas. |
| RF05 | El sistema debe almacenar la latitud y longitud de cada incidencia. |
| RF06 | El sistema debe permitir consultar las incidencias registradas. |
| RF07 | El sistema debe permitir visualizar las incidencias en un mapa. |
| RF08 | El sistema debe permitir consultar incidencias cercanas mediante un radio geográfico. |
| RF09 | El sistema debe permitir consultar el estado de una incidencia. |
| RF10 | El sistema debe permitir al administrador modificar el estado de una incidencia. |
| RF11 | El sistema debe aplicar restricciones de acceso según el rol del usuario. |
| RF12 | El sistema debe permitir la comunicación entre el frontend y los servicios backend mediante API REST. |

## 2.2 Requisitos no funcionales

Los requisitos no funcionales describen características de calidad y condiciones que debe cumplir la solución.

| Código | Requisito |
|---|---|
| RNF01 | El sistema debe utilizar autenticación y autorización para proteger las operaciones. |
| RNF02 | La comunicación entre frontend y backend debe realizarse mediante API REST. |
| RNF03 | El sistema debe permitir separar las responsabilidades de los servicios de usuarios e incidencias. |
| RNF04 | Las consultas geográficas deben utilizar mecanismos adecuados para el procesamiento de información espacial. |
| RNF05 | La solución debe facilitar el mantenimiento y evolución de sus componentes. |
| RNF06 | Los servicios deben poder ejecutarse de manera independiente mediante contenedores. |
| RNF07 | El sistema debe permitir visualizar información geográfica de las incidencias de forma comprensible para el usuario. |

## 2.3 Restricciones

| Código | Restricción |
|---|---|
| R01 | El backend debe desarrollarse utilizando FastAPI. |
| R02 | La gestión de datos debe utilizar PostgreSQL. |
| R03 | La información geográfica debe gestionarse mediante PostGIS. |
| R04 | Los servicios deben ejecutarse mediante Docker. |
| R05 | La autenticación debe utilizar tokens JWT. |
| R06 | El frontend debe desarrollarse utilizando React y Vite. |
| R07 | La visualización del mapa debe utilizar Leaflet. |
| R08 | La arquitectura debe organizarse mediante microservicios para separar la gestión de usuarios y la gestión de incidencias. |