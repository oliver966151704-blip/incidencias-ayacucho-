# Restricciones

Identificar las restricciones que condicionan las decisiones de diseño y arquitectura del sistema geolocalizado de gestión de incidencias ciudadanas en el distrito de Jesús Nazareno, Ayacucho.

| ID | Restricción | Descripción |
|---|---|---|
| RC01 | Aplicación web | El sistema debe desarrollarse como una aplicación web accesible mediante un navegador, permitiendo a los ciudadanos registrar y consultar incidencias sin instalar un programa de escritorio. |
| RC02 | Control de versiones | El código fuente y la documentación del proyecto deben gestionarse mediante Git y mantenerse en un repositorio de GitHub para facilitar el seguimiento de cambios. |
| RC03 | Arquitectura de microservicios | El sistema debe organizar sus funcionalidades mediante servicios independientes, como el microservicio de usuarios y el microservicio de incidencias. |
| RC04 | Comunicación mediante API REST | La comunicación entre el frontend y los microservicios debe realizarse mediante interfaces API REST utilizando solicitudes HTTP y formatos de datos compatibles. |
| RC05 | Tecnologías de desarrollo | El sistema debe considerar las tecnologías utilizadas en la implementación: React y Vite para el frontend, FastAPI para los servicios y PostgreSQL para la gestión de datos. |
| RC06 | Gestión geoespacial | El almacenamiento y las consultas de ubicación de las incidencias deben ser compatibles con PostgreSQL y PostGIS, utilizando coordenadas geográficas. |
| RC07 | Autenticación y autorización | El acceso a las funcionalidades protegidas debe controlarse mediante tokens JWT y roles de usuario, de acuerdo con los permisos definidos en el sistema. |
| RC08 | Infraestructura de despliegue | El despliegue del sistema está condicionado por los recursos, límites y configuración de la plataforma Railway utilizada para alojar los servicios. |
| RC09 | Persistencia de información | Las bases de datos y los archivos fotográficos asociados a las incidencias deben utilizar mecanismos de almacenamiento persistente para evitar la pérdida de información. |
| RC10 | Alcance geográfico | El sistema se orienta a la gestión de incidencias ciudadanas dentro del distrito de Jesús Nazareno, Ayacucho, según el alcance definido para el proyecto. |

