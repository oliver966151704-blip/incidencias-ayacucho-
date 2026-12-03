# 7. Diagramas de arquitectura

## 7.1 Introducción

El presente documento reúne los diagramas que representan la arquitectura del Sistema Geolocalizado de Gestión de Incidencias Ciudadanas en el distrito de Jesús Nazareno, Ayacucho.

Los diagramas permiten comprender la estructura general del sistema, sus componentes principales, las relaciones entre los microservicios y la organización interna de sus elementos.

Para representar la arquitectura se utiliza el modelo C4 y diagramas UML complementarios.

## 7.2 Diagrama de contexto del sistema - C4 Nivel 1

Este diagrama representa el sistema desde una perspectiva general, identificando los principales actores que interactúan con la aplicación y su relación con el sistema de gestión de incidencias ciudadanas.

**Imagen:** `docs/img/nivel1-contexto.png`

![Diagrama de contexto](../docs/img/nivel1-contexto.png)

## 7.3 Diagrama de contenedores - C4 Nivel 2

Representa los principales contenedores tecnológicos que conforman el sistema:

- Aplicación web desarrollada con React y Vite.
- Microservicio de Usuarios desarrollado con FastAPI.
- Microservicio de Incidencias desarrollado con FastAPI.
- Base de datos PostgreSQL para usuarios.
- Base de datos PostgreSQL con PostGIS para incidencias.

**Imagen:** `docs/img/diagrama-contenedores-gestión-incidencias.png`

![Diagrama de contenedores](../docs/img/diagrama-contenedores-gestión-incidencias.png)

## 7.4 Diagrama de componentes - C4 Nivel 3

Representa la organización interna del microservicio de incidencias, mostrando sus principales responsabilidades y relaciones entre componentes.

Se consideran las rutas, los esquemas de validación, los modelos, el acceso a datos y los mecanismos de seguridad.

**Imagen:** `docs/img/componentes_incidencias.png`

![Diagrama de componentes](../docs/img/componentes_incidencias.png)

## 7.5 Diagramas de código - C4 Nivel 4 y UML

Se utilizan diagramas UML para representar la estructura lógica de los microservicios y los procesos principales del sistema.

### 7.5.1 Diagrama UML de microservicios

Representa los elementos estructurales relacionados con los microservicios de Usuarios e Incidencias.

**Imagen:** `docs/img/UML-Microservicios-Ciudadanos.png`

![UML de microservicios](../docs/img/UML-Microservicios-Ciudadanos.png)

### 7.5.2 Diagrama de secuencia de registro de incidencias

Representa la interacción entre el ciudadano, la aplicación web, el backend y la base de datos durante el registro de una incidencia ciudadana.

**Imagen:** `docs/img/UML-Incidencia-Ciudadana.png`

![Diagrama de secuencia](../docs/img/UML-Incidencia-Ciudadana.png)

## 7.6 Diagrama complementario de principios SOLID

Este diagrama complementa la documentación del diseño de software y representa la aplicación de principios de diseño orientados a la organización y mantenibilidad del módulo de incidencias.

**Imagen:** `docs/img/solid-modulo-incidencias.png`

![Principios SOLID](../docs/img/solid-modulo-incidencias.png)

## 7.7 Relación de los diagramas con la arquitectura

| Diagrama | Nivel o tipo | Propósito |
|---|---|---|
| Contexto del sistema | C4 Nivel 1 | Representar actores y sistema |
| Contenedores | C4 Nivel 2 | Representar aplicaciones, servicios y bases de datos |
| Componentes | C4 Nivel 3 | Representar la organización interna de los servicios |
| UML de microservicios | UML | Representar elementos estructurales |
| Secuencia de incidencias | UML | Representar el flujo de registro |
| Principios SOLID | Diseño complementario | Representar criterios de organización y mantenibilidad |

## 7.8 Consideraciones finales

Los diagramas constituyen el soporte visual de la documentación arquitectónica del proyecto.

Su contenido debe mantenerse actualizado de acuerdo con los cambios realizados en el código fuente, los modelos de datos, los endpoints y la infraestructura de ejecución.

Las imágenes incluidas corresponden a los recursos gráficos existentes en el repositorio del proyecto. La correspondencia definitiva entre cada diagrama y la implementación deberá verificarse antes de la entrega académica.
