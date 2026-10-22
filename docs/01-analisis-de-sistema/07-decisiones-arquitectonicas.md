# Decisiones arquitectónicas

Las decisiones arquitectónicas definen las principales soluciones técnicas adoptadas para satisfacer los drivers arquitectónicos del sistema geolocalizado de gestión de incidencias ciudadanas.

| ID | Decisión arquitectónica | Driver relacionado | Justificación | Resultado |
|---|---|---|---|---|
| ADR-001 | Arquitectura de microservicios | DA01 – Escalabilidad; DA06 – Mantenibilidad | Separar las funcionalidades principales para facilitar el mantenimiento y permitir que cada servicio evolucione de manera independiente. | Microservicio de usuarios y microservicio de incidencias, con responsabilidades diferenciadas. |
| ADR-002 | Arquitectura cliente-servidor mediante API REST | DA05 – Interoperabilidad | Separar la interfaz de usuario de la lógica del backend y permitir la comunicación mediante interfaces HTTP definidas. | Frontend desarrollado con React y Vite, conectado a servicios desarrollados con FastAPI. |
| ADR-003 | Uso de PostgreSQL y PostGIS | DA04 – Precisión geoespacial; DA02 – Rendimiento | Almacenar información estructurada y permitir consultas geográficas sobre la ubicación de las incidencias. | Bases de datos PostgreSQL y consultas espaciales con PostGIS para localizar incidencias. |
| ADR-004 | Autenticación mediante JWT y control de roles | DA03 – Seguridad | Verificar la identidad de los usuarios y restringir las operaciones de acuerdo con los permisos establecidos. | Tokens JWT y autorización por roles en las operaciones protegidas. |
| ADR-005 | Separación de bases de datos por servicio | DA01 – Escalabilidad; DA06 – Mantenibilidad | Reducir el acoplamiento entre los servicios y facilitar la administración independiente de sus datos. | Base de datos para usuarios y base de datos para incidencias. |
| ADR-006 | Consultas geoespaciales por radio de distancia | DA04 – Precisión geoespacial; DA02 – Rendimiento | Permitir la identificación de incidencias cercanas a una ubicación geográfica determinada. | Endpoint de consulta de incidencias cercanas mediante coordenadas y un radio expresado en metros. |
| ADR-007 | Despliegue de servicios en Railway | DA09 – Infraestructura de despliegue | Centralizar el alojamiento de la aplicación y sus API en una plataforma accesible por Internet. | Frontend y servicios backend desplegados en Railway, sujetos a los recursos y límites del plan utilizado. |
| ADR-008 | Gestión del código fuente con Git y GitHub | DA06 – Mantenibilidad | Mantener un historial de cambios y facilitar el seguimiento de la evolución del código y la documentación. | Repositorio de código fuente con control de versiones. |
| ADR-009 | Almacenamiento persistente de fotografías | DA07 – Persistencia | Evitar que las fotografías adjuntas a las incidencias se pierdan cuando se reinicien o vuelvan a desplegar los servicios. | Mecanismo de almacenamiento persistente para las fotografías, cuya configuración debe verificarse en producción. |

## Verificación de las decisiones arquitectónicas

Las decisiones descritas deben contrastarse con el código fuente y la configuración del entorno de despliegue. En particular, se debe verificar la separación real de las bases de datos, la autorización por roles, la configuración de PostGIS y la persistencia de las fotografías. Las decisiones documentadas no constituyen por sí mismas evidencia de que todos los atributos de calidad se hayan alcanzado.