# Nivel 1 · Diagrama de contexto del sistema

> **Proyecto:** Sistema geolocalizado de gestión de incidencias ciudadanas en el distrito de Jesús Nazareno, Ayacucho  
> **Modelo:** C4 · Nivel 1 de 4 · **Versión:** 1.0

---

## 1. Objetivo

Mostrar el **sistema de gestión de incidencias ciudadanas como una sola caja**, identificando quiénes lo utilizan y con qué sistemas externos se comunica. Este diagrama representa la visión general de la solución y permite comprender su propósito sin entrar en los detalles técnicos de su implementación.

| **Aspecto** | **Descripción** |
|---|---|
| Pregunta que responde | ¿Qué es el sistema, quién lo utiliza y con qué sistemas externos se relaciona? |
| Audiencia | Ciudadanos, administradores, docentes y equipo de desarrollo. |
| Qué **no** muestra | Microservicios internos, endpoints, servidores ni bases de datos. |
| Siguiente nivel | `Nivel2-DiagramadeContenedores.md` |

---

## 2. Diagrama

![Diagrama de contexto del sistema geolocalizado de gestión de incidencias ciudadanas](../img/nivel1-contexto.png)

> **Archivo de imagen:** `docs/img/nivel1-contexto.png`  
> **Archivo editable recomendado:** `docs/img/fuentes/nivel1-contexto.drawio`

---

## 3. Personas (usuarios)

| **Persona** | **Descripción** | **Qué hace en el sistema** |
|---|---|---|
| **Ciudadano** | Persona que utiliza el sistema para reportar problemas de su entorno. | Registra incidencias, proporciona una descripción y ubicación geográfica, consulta reportes y revisa el estado de sus incidencias. |
| **Administrador municipal** | Persona autorizada para gestionar y supervisar las incidencias registradas. | Consulta reportes, revisa la información de las incidencias y actualiza sus estados según sus permisos. |

---

## 4. Sistemas

| **Sistema** | **Tipo** | **Responsabilidad** | **Quién lo desarrolla o proporciona** |
|---|---|---|---|
| **Sistema de gestión de incidencias ciudadanas** | Sistema en alcance | Permite registrar, geolocalizar, consultar y dar seguimiento a las incidencias ciudadanas del distrito de Jesús Nazareno. | Equipo del proyecto. |
| **OpenStreetMap** | Sistema externo de cartografía | Proporciona información cartográfica para visualizar mapas y ubicar geográficamente las incidencias. | Comunidad y colaboradores de OpenStreetMap. |

---

## 5. Relaciones

| **Origen** | **Destino** | **Descripción** | **Protocolo o mecanismo** |
|---|---|---|---|
| Ciudadano | Sistema de gestión de incidencias | Registra incidencias y consulta reportes y estados. | Navegador web y API REST. |
| Administrador municipal | Sistema de gestión de incidencias | Supervisa los reportes y actualiza los estados de las incidencias según sus permisos. | Navegador web y API REST. |
| Sistema de gestión de incidencias | OpenStreetMap | Consulta los recursos cartográficos necesarios para mostrar el mapa. | HTTPS para los recursos cartográficos. |

> En este nivel se muestran las relaciones generales entre las personas, el sistema y los servicios externos. La comunicación entre los microservicios de Usuarios e Incidencias se documentará en los siguientes niveles del modelo C4.

---

## 6. Decisiones y supuestos

| **#** | **Decisión o supuesto** | **Motivo** |
|---|---|---|
| 1 | El sistema se representa como una sola unidad en el nivel de contexto. | Facilita la comprensión general sin mostrar detalles internos de implementación. |
| 2 | Los ciudadanos y administradores interactúan mediante una interfaz web. | Permite acceder al sistema desde un navegador y utilizar las funcionalidades según el rol del usuario. |
| 3 | La solución utiliza geolocalización para registrar y consultar incidencias por ubicación. | Permite relacionar los reportes con coordenadas geográficas y facilitar su visualización espacial. |
| 4 | La cartografía puede obtenerse de OpenStreetMap. | Permite mostrar mapas de referencia para la ubicación de las incidencias, siempre que sea el proveedor configurado en el sistema. |
| 5 | La arquitectura interna se detallará en los siguientes niveles C4. | Mantiene el diagrama de contexto centrado en actores, sistema y relaciones externas. |

### Pendientes por verificar

| **Tema** | **Detalle** |
|---|---|
| Proveedor cartográfico | Confirmar que la aplicación utiliza las teselas de OpenStreetMap y verificar las condiciones de uso y atribución correspondientes. |
| Actores del sistema | Confirmar si otros perfiles municipales necesitan acceso, además del administrador. |
| Sistemas externos adicionales | Incorporar otros servicios únicamente si realmente están integrados en la implementación. |
| Comunicación interna | Detallar en el nivel 2 los contenedores del frontend, los microservicios y sus bases de datos. |
