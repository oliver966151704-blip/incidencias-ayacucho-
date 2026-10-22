# Componentes arquitectónicos del sistema de incidencias ciudadanas

## 1. Descripción general

El sistema geolocalizado de gestión de incidencias ciudadanas se organiza en componentes independientes que permiten registrar, consultar y administrar incidencias en el distrito de Jesús Nazareno, Ayacucho. La arquitectura utiliza un frontend web y dos microservicios backend: usuarios e incidencias.

## 2. Diagrama de componentes

```mermaid
flowchart TB
    subgraph ACT["ACTORES"]
        C["Ciudadano"]
        A["Administrador"]
    end

    subgraph FRONT["PRESENTACIÓN"]
        WEB["Aplicación web<br/>React + Vite"]
        MAP["Mapa interactivo<br/>Leaflet"]
    end

    subgraph BACK["BACKEND - FASTAPI"]
        subgraph MSU["MICROSERVICIO DE USUARIOS"]
            APIU["API REST de usuarios"]
            AUTH["Autenticación JWT<br/>y autorización por roles"]
        end

        subgraph MSI["MICROSERVICIO DE INCIDENCIAS"]
            APII["API REST de incidencias"]
            REG["Registro y consulta<br/>de incidencias"]
            GEO["Consultas geoespaciales<br/>y búsqueda por radio"]
            EST["Gestión del estado<br/>de las incidencias"]
            FOTO["Gestión de fotografías"]
        end
    end

    subgraph DATA["CAPA DE DATOS"]
        DBU[("PostgreSQL<br/>Base de datos de usuarios")]
        DBI[("PostgreSQL + PostGIS<br/>Base de datos de incidencias")]
        FILES[("Almacenamiento<br/>de fotografías")]
    end

    subgraph EXT["SERVICIOS DE INFRAESTRUCTURA"]
        R["Railway<br/>Despliegue"]
        GH["GitHub<br/>Control de versiones"]
    end

    C --> WEB
    A --> WEB
    WEB --> MAP
    WEB -->|"Inicio de sesión"| APIU
    APIU --> AUTH
    AUTH --> DBU

    WEB -->|"Solicitudes de incidencias"| APII
    APII --> REG
    APII --> GEO
    APII --> EST
    APII --> FOTO

    REG --> DBI
    GEO --> DBI
    EST --> DBI
    FOTO --> FILES

    R -.-> WEB
    R -.-> APIU
    R -.-> APII
    GH -.->|"Código fuente y documentación"| FRONT
    GH -.->|"Código fuente"| BACK

    classDef actor fill:#E8F1FF,stroke:#3568A8,color:#17365D
    classDef front fill:#DDEBFF,stroke:#4778B8,color:#17365D
    classDef service fill:#E2F4E8,stroke:#398452,color:#174D2B
    classDef data fill:#F0E7FF,stroke:#8056B3,color:#432568
    classDef infra fill:#ECEFF1,stroke:#607D8B,color:#263238

    class C,A actor
    class WEB,MAP front
    class APIU,AUTH,APII,REG,GEO,EST,FOTO service
    class DBU,DBI,FILES data
    class R,GH infra
```

## 3. Descripción de los componentes

| Componente | Responsabilidad | Tecnología o recurso |
|---|---|---|
| Aplicación web | Permite iniciar sesión, registrar incidencias y consultar información. | React y Vite |
| Mapa interactivo | Presenta las ubicaciones geográficas de las incidencias. | Leaflet |
| API de usuarios | Atiende las solicitudes de autenticación y operaciones relacionadas con usuarios. | FastAPI |
| Autenticación y autorización | Verifica tokens y aplica los permisos establecidos para cada rol. | JWT |
| API de incidencias | Atiende las operaciones de registro, consulta y actualización de incidencias. | FastAPI |
| Registro y consulta | Gestiona los datos descriptivos de las incidencias. | Microservicio de incidencias |
| Consultas geoespaciales | Permite localizar incidencias por coordenadas y radio de búsqueda. | PostgreSQL y PostGIS |
| Gestión del estado | Permite actualizar el estado de una incidencia según los permisos del usuario. | Microservicio de incidencias |
| Gestión de fotografías | Gestiona las imágenes adjuntas a las incidencias. | Mecanismo de almacenamiento configurado |
| Base de datos de usuarios | Conserva la información de los usuarios. | PostgreSQL |
| Base de datos de incidencias | Conserva la información y ubicación geográfica de las incidencias. | PostgreSQL y PostGIS |
| Infraestructura de despliegue | Aloja los componentes publicados de la aplicación. | Railway |
| Control de versiones | Mantiene el historial del código fuente y de la documentación. | Git y GitHub |

## 4. Relaciones entre componentes

1. Los ciudadanos y administradores interactúan con el sistema mediante la aplicación web.
2. El frontend envía solicitudes HTTP a las API REST de los microservicios.
3. El microservicio de usuarios gestiona la autenticación y la información de los usuarios.
4. El microservicio de incidencias registra y consulta incidencias, administra sus estados y procesa las consultas geoespaciales.
5. PostgreSQL y PostGIS almacenan los datos correspondientes a las incidencias y sus ubicaciones.
6. El almacenamiento de fotografías debe configurarse de forma que los archivos se conserven durante los reinicios y despliegues.
7. Railway proporciona la infraestructura de despliegue y GitHub permite mantener el control de versiones.

## 5. Consideraciones de diseño

La separación de componentes busca reducir el acoplamiento, delimitar responsabilidades y facilitar el mantenimiento del sistema. El diagrama representa la organización lógica propuesta a partir de las tecnologías conocidas del proyecto.

Antes de considerar esta arquitectura como definitiva, se debe verificar que las conexiones, las bases de datos, los mecanismos de autenticación y el almacenamiento de fotografías coincidan con la implementación real.