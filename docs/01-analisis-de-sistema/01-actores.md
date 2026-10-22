# Actores del sistema

## Propósito
Identificar a las personas y componentes que interactúan con el sistema geolocalizado de gestión de incidencias ciudadanas en Jesús Nazareno, Ayacucho.

| Actor | Responsabilidad |
|---|---|
| Ciudadano | Iniciar sesión, registrar incidencias con descripción, categoría, ubicación y fotografía, y consultar reportes. |
| Administrador | Consultar incidencias, revisar evidencias y actualizar estados. |
| Microservicio de usuarios | Validar credenciales, administrar identidad/roles y emitir JWT. |
| Microservicio de incidencias | Registrar, consultar y gestionar reportes y búsquedas geoespaciales. |
| PostgreSQL/PostGIS | Persistir información relacional y geográfica. |

El sistema facilita la comunicación de problemas ciudadanos, pero no sustituye los canales oficiales de emergencia ni garantiza por sí mismo la atención municipal.
