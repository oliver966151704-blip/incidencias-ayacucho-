# Arquitectura inicial del sistema

## Descripción general

La arquitectura inicial del sistema geolocalizado de gestión de incidencias ciudadanas se organiza en capas y microservicios que separan la interacción con los usuarios, el procesamiento de las solicitudes y el almacenamiento de información.

## Diagrama de arquitectura inicial

```mermaid
flowchart TB
    subgraph ACT["ACTORES"]
        C["Ciudadano"]
        A["Administrador"]
    end

    subgraph PRE["PRESENTACIÓN"]
        WEB["Aplicación web<br/>React + Vite"]
        MAP["Mapa interactivo<br/>Leaflet"]
    end

    subgraph API["MICROSERVICIOS - FASTAPI"]
        MU["Microservicio de usuarios<br/>Autenticación y roles"]
        MI["Microservicio de incidencias<br/>Registro, consulta y estados"]
    end

    subgraph DAT["CAPA DE DATOS"]
        DU[("PostgreSQL<br/>Base de datos de usuarios")]
        DI[("PostgreSQL + PostGIS<br/>Base de datos de incidencias")]
    end

    subgraph INF["INFRAESTRUCTURA"]
        R["Despliegue en Railway"]
        G["Repositorio GitHub"]
    end

    C --> WEB
    A --> WEB
    WEB --> MAP
    WEB -->|"Inicio de sesión"| MU
    WEB -->|"Registrar y consultar incidencias"| MI
    MU --> DU
    MI --> DI
    R -.->|"Alojamiento de servicios"| WEB
    R -.->|"Alojamiento de API"| MU
    R -.->|"Alojamiento de API"| MI
    G -.->|"Control de versiones"| WEB
    G -.->|"Código y documentación"| MU
    G -.->|"Código y documentación"| MI

    classDef actor fill:#E8F1FF,stroke:#3568A8,color:#17365D
    classDef presentation fill:#E4F5E9,stroke:#398452,color:#174D2B
    classDef service fill:#FFF0D9,stroke:#B87922,color:#69420D
    classDef data fill:#F0E7FF,stroke:#8056B3,color:#432568
    classDef infra fill:#ECEFF1,stroke:#607D8B,color:#263238

    class C,A actor
    class WEB,MAP presentation
    class MU,MI service
    class DU,DI data
    class R,G infra
```

## Descripción de los componentes

- **Actores:** los ciudadanos registran y consultan incidencias; los administradores realizan las operaciones de gestión autorizadas.
- **Presentación:** la aplicación web, desarrollada con React y Vite, permite interactuar con el sistema y visualizar las incidencias mediante un mapa con Leaflet.
- **Microservicio de usuarios:** desarrollado con FastAPI, gestiona la autenticación y los datos de los usuarios, así como los mecanismos de autorización.
- **Microservicio de incidencias:** desarrollado con FastAPI, permite registrar, consultar y actualizar incidencias ciudadanas, además de realizar consultas geoespaciales.
- **Capa de datos:** PostgreSQL almacena la información de usuarios y PostGIS permite gestionar ubicaciones geográficas de las incidencias.
- **Infraestructura:** Railway aloja los componentes desplegados y GitHub mantiene el código fuente y la documentación del proyecto.

## Consideraciones arquitectónicas

La arquitectura separa las responsabilidades entre la interfaz web y los microservicios. Cada servicio se comunica con su correspondiente base de datos, lo que favorece la organización y el mantenimiento del sistema.

El diagrama representa la arquitectura lógica y el entorno de despliegue conocido. Las conexiones y configuraciones concretas deben contrastarse con el código fuente y la configuración actual de producción.