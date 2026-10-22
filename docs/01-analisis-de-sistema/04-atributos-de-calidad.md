# Atributos de calidad

Los atributos de calidad establecen las características que debe considerar el sistema geolocalizado de gestión de incidencias ciudadanas para responder a las necesidades de los ciudadanos y administradores. Estos atributos orientan las decisiones de arquitectura y permiten definir escenarios para evaluar el comportamiento del sistema.

| ID | Atributo de calidad | Escenario de calidad |
|---|---|---|
| AC01 | Rendimiento | Las consultas de incidencias, la visualización del mapa y las búsquedas geográficas deben responder en tiempos adecuados, incluso cuando varios usuarios utilicen el sistema simultáneamente. |
| AC02 | Disponibilidad | El sistema debe permitir a los ciudadanos registrar y consultar incidencias mientras los servicios y recursos necesarios estén operativos. La disponibilidad dependerá de la plataforma de despliegue y de su configuración. |
| AC03 | Escalabilidad | La arquitectura debe permitir ampliar los recursos de los microservicios de usuarios e incidencias de manera independiente, según el aumento de solicitudes y la capacidad disponible. |
| AC04 | Seguridad | Los datos de los usuarios y las incidencias deben protegerse mediante autenticación con JWT, control de acceso por roles, comunicación HTTPS y gestión segura de las variables de entorno. |
| AC05 | Mantenibilidad | Los microservicios deben estar separados por responsabilidades para facilitar la modificación, corrección y evolución de sus funcionalidades sin afectar innecesariamente a los demás servicios. |
| AC06 | Usabilidad | La interfaz debe permitir que los ciudadanos registren incidencias, consulten su información, visualicen ubicaciones en el mapa y reciban mensajes claros sobre las operaciones realizadas. |
| AC07 | Persistencia | La información de usuarios e incidencias debe conservarse en sus respectivas bases de datos. Las fotografías adjuntas deben almacenarse mediante un mecanismo persistente para evitar su pérdida durante reinicios o nuevos despliegues. |
| AC08 | Interoperabilidad | El frontend debe comunicarse con los microservicios mediante interfaces API definidas, utilizando solicitudes HTTP y formatos de intercambio de datos compatibles. |
| AC09 | Precisión geoespacial | El sistema debe registrar y consultar las coordenadas geográficas de las incidencias de forma consistente, permitiendo localizar puntos y buscar incidencias dentro de un radio determinado mediante PostGIS. |

## Verificación de los atributos de calidad

Los atributos descritos representan objetivos de diseño de la arquitectura. Su cumplimiento debe comprobarse mediante pruebas de rendimiento, seguridad, disponibilidad, persistencia, usabilidad y consultas geoespaciales. No se considera que un atributo esté garantizado únicamente por utilizar una tecnología determinada.
