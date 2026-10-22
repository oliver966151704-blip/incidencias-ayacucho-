# Nivel 2 · Diagrama de contenedores

> **Proyecto:** Arquitectura de microservicios para un sistema geolocalizado de gestión de incidencias ciudadanas en el distrito de Jesús Nazareno, Ayacucho  
> **Modelo:** C4 · Nivel 2 de 4 · **Versión:** 1.0

---

## 1. Objetivo

Abrir la caja del sistema de gestión de incidencias ciudadanas presentada en el nivel 1 y mostrar los **contenedores principales** que la forman: la aplicación web, los microservicios, las bases de datos y los sistemas externos con los que se comunica. Se identifica la tecnología utilizada y la responsabilidad de cada contenedor.

| **Aspecto** | **Descripción** |
|---|---|
| Pregunta que responde | ¿De qué aplicaciones, servicios y almacenes de datos se compone el sistema y cómo se comunican? |
| Audiencia | Arquitectos de software, desarrolladores, docentes y responsables de despliegue. |
| Qué es un contenedor | Una aplicación, servicio o almacén de datos que cumple una responsabilidad dentro de la arquitectura. No significa necesariamente un contenedor Docker. |
| Nivel anterior | `Nivel1-DiagramadeContекстodelSistema.md` |
| Siguiente nivel | `Nivel3-Diagrama-de-Componentes.md` |

---

## 2. Diagrama

![Diagrama de contenedores del sistema geolocalizado de gestión de incidencias ciudadanas](../img/diagrama-contenedores-gestión-incidencias.png)

> **Imagen:** `docs/img/nivel2-contenedores.png`  
> **Archivo editable recomendado:** `docs/img/fuentes/nivel2-contenedores.drawio`

---

## 3. Contenedores

| **Contenedor** | **Tecnología** | **Responsabilidad** | **Datos que maneja** |
|---|---|---|---|
| **Aplicación web** | React + Vite + Leaflet | Proporciona la interfaz para ciudadanos y administradores. Permite registrar incidencias, consultar información y visualizar ubicaciones en el mapa. | Estado temporal de la interfaz y datos recibidos desde las API. |
| **Microservicio de Usuarios** | Python + FastAPI | Gestiona el registro, autenticación y consulta de usuarios, así como la emisión de tokens JWT y la información de roles. | Usuarios, credenciales protegidas y datos relacionados con los permisos. |
| **Base de datos de Usuarios** | PostgreSQL | Almacena la información persistente administrada por el microservicio de Usuarios. | Registros de usuarios y sus atributos, según el modelo implementado. |
| **Microservicio de Incidencias** | Python + FastAPI | Gestiona el registro, consulta, geolocalización y actualización del estado de las incidencias ciudadanas. | Datos de incidencias, coordenadas y estados. |
| **Base de datos de Incidencias** | PostgreSQL + PostGIS | Almacena las incidencias y permite realizar consultas geoespaciales. | Incidencias, coordenadas geográficas y geometrías espaciales. |

**Nota:** La tabla describe la arquitectura implementada según el proyecto. Debe comprobarse que cada responsabilidad coincida con el código actual antes de presentar la documentación como versión definitiva.

---

## 4. Relaciones

| **Origen** | **Destino** | **Descripción** | **Protocolo o mecanismo** |
|---|---|---|---|
| Ciudadano | Aplicación web | Accede al sistema para registrar y consultar incidencias. | Navegador web sobre HTTP o HTTPS, según el entorno. |
| Administrador municipal | Aplicación web | Consulta reportes y gestiona los estados de las incidencias según sus permisos. | Navegador web sobre HTTP o HTTPS, según el entorno. |
| Aplicación web | Microservicio de Usuarios | Envía solicitudes de autenticación y registro de usuarios. | API REST, JSON y HTTP/HTTPS. |
| Aplicación web | Microservicio de Incidencias | Envía solicitudes para registrar, consultar y actualizar incidencias. | API REST, JSON y HTTP/HTTPS. |
| Microservicio de Usuarios | Base de datos de Usuarios | Lee y escribe la información de usuarios. | PostgreSQL mediante conexión SQL sobre TCP. |
| Microservicio de Incidencias | Base de datos de Incidencias | Lee y escribe incidencias y realiza consultas geoespaciales. | PostgreSQL/PostGIS mediante conexión SQL sobre TCP. |
| Aplicación web | OpenStreetMap | Consulta los recursos cartográficos para visualizar el mapa. | HTTPS para las teselas cartográficas, si este proveedor está configurado. |

> Los puertos de desarrollo utilizados en el proyecto son `8000` para el microservicio de Usuarios y `8001` para el microservicio de Incidencias. En producción, las direcciones y los puertos pueden variar según el despliegue.

---

## 5. Decisiones arquitectónicas reflejadas

| **Decisión** | **Alternativa descartada** | **Motivo** |
|---|---|---|
| Separar Usuarios e Incidencias en microservicios. | Concentrar toda la lógica en una única aplicación backend. | Permite separar responsabilidades y evolucionar cada servicio de forma independiente. |
| Utilizar React + Vite para la interfaz web. | Integrar toda la interfaz en el backend. | Separa la presentación de las API y facilita la evolución del frontend. |
| Utilizar FastAPI para los microservicios. | Implementar las API en una tecnología diferente. | Permite desarrollar servicios REST en Python con validación de datos y documentación de API. |
| Utilizar PostgreSQL para Usuarios. | Guardar toda la información en archivos locales. | Proporciona almacenamiento persistente y consultas estructuradas. |
| Utilizar PostgreSQL con PostGIS para Incidencias. | Almacenar las coordenadas únicamente como texto. | Facilita las consultas geoespaciales y la búsqueda de incidencias por proximidad. |
| Proteger las operaciones mediante JWT y roles. | Permitir todas las operaciones sin autorización. | Permite identificar al usuario autenticado y restringir las operaciones según sus permisos. |
| Utilizar Docker Compose durante el desarrollo. | Instalar todos los servicios manualmente en el sistema operativo. | Facilita ejecutar y administrar los servicios y las bases de datos del proyecto. |

---

## 6. Seguridad entre contenedores

| **Comunicación** | **Medida de seguridad** |
|---|---|
| Navegador → Aplicación web | Utilizar HTTPS en el entorno de producción. |
| Aplicación web → Microservicio de Usuarios | Enviar las credenciales mediante el mecanismo de autenticación previsto y proteger el tráfico con HTTPS en producción. |
| Aplicación web → Microservicio de Incidencias | Incluir el token JWT en las solicitudes que requieren autenticación. |
| Microservicio de Usuarios → Base de datos | Mantener las credenciales de conexión en variables de entorno y limitar los accesos. |
| Microservicio de Incidencias → Base de datos | Mantener las credenciales protegidas y restringir el acceso a la base de datos. |
| Operaciones administrativas | Verificar los roles y permisos en el backend; ocultar controles en la interfaz no sustituye la autorización del servidor. |

---

## 7. Consideraciones de despliegue

Durante el desarrollo, el proyecto utiliza Docker Compose para ejecutar los microservicios y las bases de datos. El frontend React + Vite se ejecuta en el entorno de desarrollo y consume las API configuradas.

Los puertos locales conocidos son:

| **Servicio** | **Puerto local** |
|---|---:|
| Microservicio de Usuarios | `8000` |
| Base de datos de Usuarios | `5432` |
| Microservicio de Incidencias | `8001` |
| Base de datos de Incidencias con PostGIS | `5433` |
| Frontend React + Vite | `5173` |

Estos puertos corresponden a la configuración local conocida del proyecto; no representan necesariamente los puertos públicos del despliegue en producción.

### Elementos pendientes de confirmar

- Verificar las direcciones definitivas de los microservicios desplegados.
- Confirmar que el proveedor cartográfico utilizado sea OpenStreetMap.
- Documentar el almacenamiento de fotografías únicamente si está implementado.
- Confirmar si existe una integración real con algún servicio externo de notificaciones.
- Comprobar que cada microservicio acceda exclusivamente a la base de datos que le corresponde.
