# Drivers arquitectónicos

Los drivers arquitectónicos identificados para el sistema geolocalizado de gestión de incidencias ciudadanas son los siguientes:

| ID | Driver arquitectónico | Orígenes | ¿Por qué influye en la arquitectura? |
|---|---|---|---|
| DA01 | El sistema debe permitir gestionar un incremento de usuarios y registros de incidencias sin afectar significativamente su funcionamiento. | AC03 – Escalabilidad | Influye en la separación de microservicios, la asignación de recursos y las estrategias de despliegue. |
| DA02 | El sistema debe permitir consultar incidencias y realizar búsquedas geográficas en tiempos de respuesta adecuados. | AC01 – Rendimiento | Influye en el diseño de las API, las consultas a la base de datos y el uso de índices espaciales de PostGIS. |
| DA03 | El sistema debe proteger la información de los usuarios y restringir las operaciones según los permisos establecidos. | AC04 – Seguridad | Condiciona la autenticación mediante JWT, la autorización por roles y la protección de las comunicaciones. |
| DA04 | El sistema debe registrar, almacenar y consultar las ubicaciones geográficas de las incidencias ciudadanas. | AC09 – Precisión geoespacial; RC06 – Gestión geoespacial | Determina el uso de PostgreSQL con PostGIS, el almacenamiento de coordenadas y las consultas espaciales. |
| DA05 | El frontend debe comunicarse con los microservicios mediante interfaces API REST definidas. | RC04 – Comunicación mediante API REST | Condiciona los contratos de las API, los métodos HTTP, los formatos de intercambio de datos y el manejo de errores. |
| DA06 | El sistema debe permitir modificar y mantener las funcionalidades de los servicios sin afectar innecesariamente a los demás componentes. | AC05 – Mantenibilidad; RC03 – Arquitectura de microservicios | Influye en la separación de responsabilidades, la modularidad y la independencia de los servicios. |
| DA07 | La información de usuarios e incidencias debe conservarse, y las fotografías adjuntas deben almacenarse de forma persistente. | AC07 – Persistencia; RC09 – Persistencia de información | Influye en la selección de las bases de datos, la estrategia de almacenamiento de archivos y las copias de seguridad. |
| DA08 | El sistema debe ofrecer una interfaz comprensible para registrar incidencias y consultar su ubicación mediante un mapa. | AC06 – Usabilidad | Influye en el diseño de formularios, la visualización cartográfica, los filtros y los mensajes de confirmación o error. |
| DA09 | El sistema debe desplegar sus servicios considerando los recursos y límites de la infraestructura disponible. | RC08 – Infraestructura de despliegue | Condiciona la configuración de los servicios, las variables de entorno, la conectividad y la administración de recursos en Railway. |

**Nota:** Los drivers arquitectónicos representan necesidades que orientan las decisiones de diseño. Su cumplimiento debe evaluarse mediante pruebas y verificaciones de la implementación.