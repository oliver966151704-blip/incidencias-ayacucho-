# Requisitos funcionales

| Código | Requisito | Prioridad |
|---|---|---|
| RF-01 | Permitir inicio de sesión con correo y contraseña. | Alta |
| RF-02 | Emitir y validar tokens JWT. | Alta |
| RF-03 | Diferenciar ciudadano y administrador. | Alta |
| RF-04 | Registrar incidencias con título, descripción, categoría y coordenadas. | Alta |
| RF-05 | Adjuntar fotografía como evidencia. | Alta |
| RF-06 | Persistir usuarios e incidencias en bases de datos. | Alta |
| RF-07 | Mostrar incidencias en un mapa web. | Alta |
| RF-08 | Buscar incidencias cercanas mediante un radio en metros. | Alta |
| RF-09 | Consultar incidencias registradas. | Alta |
| RF-10 | Permitir al administrador actualizar el estado. | Alta |
| RF-11 | Filtrar por estado y categoría. | Media |
| RF-12 | Mostrar estadísticas calculadas a partir de los reportes. | Media |
| RF-13 | Mostrar mensajes comprensibles ante errores. | Media |

Validar cada requisito contra los endpoints y la interfaz de la versión final antes de la entrega académica.

## 4. Relación entre historias de usuario y requisitos funcionales

La siguiente matriz establece la correspondencia entre las historias de usuario y los requisitos funcionales del sistema geolocalizado de gestión de incidencias ciudadanas. Permite identificar qué funcionalidades responden a las necesidades de los ciudadanos y administradores.

| Historia de usuario | Requisitos funcionales relacionados |
|---|---|
| HU01 Registrar una cuenta de usuario | RF01 |
| HU02 Iniciar y cerrar sesión | RF02 |
| HU03 Registrar una incidencia ciudadana | RF03, RF04 |
| HU04 Visualizar incidencias en el mapa | RF05 |
| HU05 Consultar incidencias cercanas por geolocalización | RF06 |
| HU06 Consultar el detalle de una incidencia | RF07 |
| HU07 Actualizar el estado de una incidencia | RF08 |
| HU08 Consultar estadísticas de incidencias | RF09 |
| HU09 Gestionar usuarios y sus permisos | RF10 |

