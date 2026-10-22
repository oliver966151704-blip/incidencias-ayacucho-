# Nivel 4 · Diagrama de código

> **Proyecto:** Sistema geolocalizado de gestión de incidencias ciudadanas en Jesús Nazareno, Ayacucho  
> **Módulos detallados:** Incidencias y Usuarios  
> **Modelo:** C4 · Nivel 4 de 4 · **Notación:** UML · **Versión:** 1.0

---s

## 1. Objetivo

Mostrar cómo se organiza internamente el código de los microservicios de Usuarios e Incidencias, identificando sus clases, modelos, esquemas, endpoints y mecanismos de acceso a datos. Se describe el flujo de registro de una incidencia ciudadana, incluyendo la autenticación, el almacenamiento de sus coordenadas geográficas y las consultas espaciales mediante PostGIS.

| **Aspecto** | **Descripción** |
|---|---|
| Pregunta que responde | ¿Cómo se organiza el código de los microservicios y cómo colaboran sus componentes? |
| Audiencia | Desarrolladores, arquitectos de software y evaluadores del proyecto |
| Notación | UML: diagramas de clases y secuencia |
| Módulos de referencia | Usuarios e Incidencias |
| Nivel anterior | `Nivel3-Diagrama-de-Componentes.md` |

---

## 2. Diagrama de clases

El diagrama de clases representa la organización lógica de los componentes que participan en el registro y gestión de incidencias ciudadanas. Incluye la API, los modelos de datos, la autenticación y la persistencia geoespacial.

![Diagrama de código de los microservicios Usuarios e Incidencias](../img/UML-Microservicios-Ciudadanos.png)

**Archivo de imagen:** `../img/nivel4-clases-incidencias.png`

**Archivo editable:** `../img/fuentes/nivel4-clases-incidencias.drawio`

> La imagen se incorporará en un archivo separado para mantener el mismo procedimiento de documentación de los niveles anteriores.

### 2.1 Organización interna

| **Componente** | **Responsabilidad** |
|---|---|
| Endpoint de Usuarios | Gestiona el registro e inicio de sesión y la generación de tokens de acceso |
| Modelo Usuario | Representa la información de los usuarios registrados |
| Seguridad JWT | Permite validar la identidad y los permisos del usuario |
| Endpoint de Incidencias | Recibe las solicitudes de registro y consulta de incidencias |
| Esquema de Incidencia | Valida los datos de entrada y salida de las solicitudes |
| Modelo Incidencia | Representa los datos de una incidencia ciudadana |
| Base de datos de Usuarios | Almacena los datos correspondientes al microservicio de Usuarios |
| Base de datos de Incidencias | Almacena los reportes ciudadanos y sus coordenadas geográficas |
| PostGIS | Permite representar ubicaciones y ejecutar consultas espaciales |

### 2.2 Tecnologías utilizadas

| **Tecnología** | **Uso en el sistema** |
|---|---|
| Python | Lenguaje de programación del backend |
| FastAPI | Desarrollo de endpoints REST |
| SQLAlchemy | Interacción entre los modelos y las bases de datos |
| PostgreSQL | Persistencia de usuarios e incidencias |
| PostGIS | Almacenamiento y consulta de información geoespacial |
| JWT | Autenticación y autorización mediante tokens |
| React y Leaflet | Interfaz web y representación cartográfica de las incidencias |
| Docker Compose | Ejecución coordinada de los servicios y sus bases de datos |

---

## 3. Diagrama de secuencia: registrar una incidencia

El diagrama de secuencia representa el proceso en el que un ciudadano autenticado registra una incidencia desde la interfaz web. La solicitud llega al microservicio de Incidencias, se validan los datos y se almacena la información junto con su ubicación geográfica.


![Diagrama de secuencia para registrar una incidencia ciudadana](../img/UML-Incidencia-Ciudadana.png)

**Archivo de imagen:** `../img/nivel4-secuencia-incidencias.png`

**Archivo editable:** `../img/fuentes/nivel4-secuencia-incidencias.drawio`

### 3.1 Flujo del proceso

| **Paso** | **Origen → destino** | **Acción** |
|---|---|---|
| 1 | Ciudadano → Aplicación web | Ingresa el título, descripción, categoría y ubicación de la incidencia |
| 2 | Aplicación web → API de Incidencias | Envía la solicitud mediante HTTP con los datos del reporte y el token de autenticación |
| 3 | API de Incidencias → Seguridad JWT | Valida el token y los permisos requeridos |
| 4 | API de Incidencias → Esquema de Incidencia | Valida la estructura de los datos recibidos |
| 5 | API de Incidencias → Modelo Incidencia | Prepara los datos de la nueva incidencia |
| 6 | Modelo Incidencia → PostgreSQL/PostGIS | Persiste la información y las coordenadas geográficas |
| 7 | PostgreSQL/PostGIS → API de Incidencias | Devuelve el resultado de la operación |
| 8 | API de Incidencias → Aplicación web | Responde con el resultado del registro |
| 9 | Aplicación web → Ciudadano | Muestra la confirmación o el mensaje de error correspondiente |

> El flujo es una representación lógica. Los nombres exactos de las funciones, las validaciones y los endpoints deben contrastarse con la implementación actual del proyecto.

---

## 4. Relación con la arquitectura de microservicios

| **Elemento** | **Responsabilidad arquitectónica** |
|---|---|
| Microservicio de Usuarios | Gestiona la identidad, las credenciales y la autenticación |
| Microservicio de Incidencias | Gestiona los reportes ciudadanos, sus estados y sus ubicaciones |
| API REST | Permite que la interfaz web se comunique con los servicios |
| JWT | Transporta la información necesaria para validar la autenticación y los permisos |
| PostgreSQL | Conserva los datos de forma persistente |
| PostGIS | Permite consultar incidencias según su ubicación y proximidad |
| Docker Compose | Facilita la ejecución coordinada del entorno de desarrollo |

---

## 5. Patrones y principios de diseño identificados

| **Elemento** | **Patrón o principio** | **Aplicación en el proyecto** |
|---|---|---|
| Separación entre Usuarios e Incidencias | Microservicios | Cada servicio tiene una responsabilidad funcional definida |
| Endpoints y esquemas de validación | Separación de responsabilidades | Los endpoints gestionan solicitudes y los esquemas validan los datos |
| Modelos y acceso a datos | Repository, si existe una implementación específica | Encapsula las operaciones de persistencia |
| Validación del token | Seguridad por autenticación y autorización | Protege los endpoints que requieren una identidad válida |
| PostgreSQL y PostGIS | Persistencia geoespacial | Permite almacenar y consultar la ubicación de las incidencias |

> La aplicación concreta del patrón Repository debe confirmarse en el código: utilizar SQLAlchemy por sí solo no demuestra que exista una implementación independiente de dicho patrón.

---

## 6. Consideraciones técnicas

1. Los microservicios de Usuarios e Incidencias mantienen responsabilidades diferenciadas.
2. Las solicitudes entre la interfaz web y el backend se realizan mediante API REST.
3. La autenticación se basa en tokens JWT, de acuerdo con la configuración del sistema.
4. La ubicación geográfica se representa mediante coordenadas y puede almacenarse como geometría compatible con PostGIS.
5. Las consultas por radio permiten localizar incidencias cercanas a una posición geográfica.
6. Los diagramas deben actualizarse cuando cambien los modelos, endpoints o mecanismos de persistencia.

---

## 7. Archivos relacionados

- `Nivel1-DiagramadeContextodelSistema.md`
- `Nivel2-DiagramadeContenedores.md`
- `Nivel3-Diagrama-de-Componentes.md`
- `Nivel4-DiagramadeCodigo.md`
- `../img/nivel4-clases-incidencias.png`
- `../img/nivel4-secuencia-incidencias.png`

**Nota:** Esta documentación describe el diseño del sistema de incidencias ciudadanas y no el Marketplace utilizado como ejemplo en la plantilla original. Los detalles internos que dependan del código real deberán verificarse antes de la entrega académica.