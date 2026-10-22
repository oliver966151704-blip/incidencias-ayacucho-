
# Estilo arquitectónico

## 1. Descripción del estilo arquitectónico

El sistema geolocalizado de gestión de incidencias ciudadanas en el distrito de Jesús Nazareno, Ayacucho, utiliza un estilo arquitectónico basado en microservicios, con separación por capas de responsabilidades dentro de los servicios.

La solución se compone de un frontend web desarrollado con React y Vite, y dos microservicios implementados con FastAPI: el microservicio de Usuarios y el microservicio de Incidencias. Cada microservicio dispone de su propia base de datos, mientras que PostGIS permite gestionar la información geográfica asociada a las incidencias ciudadanas.

La comunicación entre el frontend y los microservicios se realiza mediante API REST, utilizando solicitudes HTTP y datos en formato JSON.

## 2. Características del estilo arquitectónico

| Elemento | Descripción aplicada al sistema |
|---|---|
| Estilo arquitectónico | Arquitectura de microservicios con organización por capas. |
| Organización | Frontend web y dos microservicios independientes por responsabilidad. |
| Capa de presentación | React, Vite y Leaflet para la interacción con los usuarios y la visualización geográfica. |
| Capa de API | FastAPI para exponer los endpoints REST de los microservicios. |
| Capa de lógica de negocio | Operaciones de autenticación, gestión de usuarios, registro y consulta de incidencias, y actualización de estados. |
| Capa de persistencia | SQLAlchemy y conexiones a las bases de datos correspondientes. |
| Almacenamiento | PostgreSQL para usuarios y PostgreSQL con PostGIS para incidencias geolocalizadas. |
| Comunicación | API REST mediante HTTP y JSON. |
| Seguridad | Autenticación mediante JWT y control de permisos según el rol del usuario. |

## 3. Diagrama del estilo arquitectónico

El siguiente diagrama representa la organización lógica del sistema, tomando como referencia el esquema por capas del ejemplo.

```mermaid
flowchart TB

    subgraph ACTORES["ACTORES DEL SISTEMA"]
        direction LR
        CIU["Ciudadano"]
        ADM["Administrador"]
    end

    WEB["CLIENTE WEB<br/>React + Vite + Leaflet<br/>Navegador web"]

    subgraph SISTEMA["ARQUITECTURA DE MICROSERVICIOS - INCIDENCIAS AYACUCHO"]
        direction TB

        subgraph API["COMUNICACIÓN Y API REST"]
            direction LR
            APIU["API de Usuarios<br/>FastAPI :8000"]
            APII["API de Incidencias<br/>FastAPI :8001"]
        end

        subgraph CAPAS["ORGANIZACIÓN LÓGICA POR CAPAS"]
            direction TB

            subgraph PRESENTACION["1. CAPA DE PRESENTACIÓN"]
                direction LR
                P1["Interfaz de acceso<br/>Inicio de sesión"]
                P2["Interfaz de incidencias<br/>Registro y consulta"]
                P3["Mapa geográfico<br/>Leaflet"]
                P4["Panel administrativo<br/>Gestión de estados"]
            end

            subgraph NEGOCIO["2. CAPA DE LÓGICA DE NEGOCIO"]
                direction LR
                N1["Usuarios<br/>Autenticación y roles"]
                N2["Incidencias<br/>Registro y consulta"]
                N3["Geolocalización<br/>Búsqueda por radio"]
                N4["Estados<br/>Actualización autorizada"]
            end

            subgraph DATOS["3. CAPA DE ACCESO A DATOS"]
                direction LR
                D1["Persistencia de usuarios<br/>SQLAlchemy"]
                D2["Persistencia de incidencias<br/>SQLAlchemy"]
                D3["Consultas espaciales<br/>PostGIS"]
            end
        end
    end

    subgraph BDS["BASES DE DATOS INDEPENDIENTES"]
        direction LR
        DBU[("PostgreSQL<br/>usuarios_db")]
        DBI[("PostgreSQL + PostGIS<br/>incidencias_db")]
    end

    CIU --> WEB
    ADM --> WEB

    WEB -->|"HTTP / JSON / REST"| APIU
    WEB -->|"HTTP / JSON / REST"| APII

    APIU --> N1
    APII --> N2
    APII --> N3
    APII --> N4

    N1 --> D1
    N2 --> D2
    N3 --> D3
    N4 --> D2

    D1 --> DBU
    D2 --> DBI
    D3 --> DBI

    classDef actores fill:#F2F2F2,stroke:#555,color:#111
    classDef web fill:#DCEBFF,stroke:#2878C8,color:#111
    classDef api fill:#EBDDFF,stroke:#8854C7,color:#111
    classDef presentacion fill:#DCEBFF,stroke:#2878C8,color:#111
    classDef negocio fill:#E1F4E4,stroke:#39A34A,color:#111
    classDef datos fill:#FFF0C7,stroke:#D6A32A,color:#111
    classDef bd fill:#F1F1F1,stroke:#555,color:#111

    class CIU,ADM actores
    class WEB web
    class APIU,APII api
    class P1,P2,P3,P4 presentacion
    class N1,N2,N3,N4 negocio
    class D1,D2,D3 datos
    class DBU,DBI bd
```

## 4. Descripción de las capas

### 4.1. Capa de presentación

Es la capa que permite a los ciudadanos y administradores interactuar con el sistema. Está implementada mediante React y Vite, e incorpora Leaflet para mostrar el mapa de incidencias.

Sus principales responsabilidades son:
- Mostrar formularios de inicio de sesión.
- Registrar y consultar incidencias ciudadanas.
- Visualizar ubicaciones en el mapa.
- Presentar información y estados de las incidencias.
- Mostrar las opciones administrativas según el rol autorizado.

### 4.2. Capa de API y lógica de negocio

Los microservicios desarrollados con FastAPI reciben las solicitudes del frontend y ejecutan las operaciones correspondientes.

**Microservicio de Usuarios:**
- Gestionar la autenticación.
- Validar credenciales.
- Emitir tokens JWT.
- Proporcionar información de usuarios y roles según las funcionalidades implementadas.

**Microservicio de Incidencias:**
- Registrar incidencias ciudadanas.
- Consultar y listar incidencias.
- Buscar incidencias cercanas según coordenadas y radio.
- Actualizar estados de incidencias con la autorización correspondiente.

### 4.3. Capa de acceso a datos

Esta capa contiene los mecanismos para consultar y persistir información en las bases de datos.

- SQLAlchemy facilita la interacción entre el backend y PostgreSQL.
- PostgreSQL almacena la información correspondiente a los usuarios.
- PostgreSQL con PostGIS almacena y procesa información geoespacial de las incidencias.
- Las consultas espaciales permiten calcular distancias y recuperar incidencias dentro de un radio determinado.

## 5. Comunicación entre componentes

La comunicación se realiza mediante solicitudes HTTP hacia las API REST.

| Origen | Destino | Propósito |
|---|---|---|
| Cliente web | Microservicio de Usuarios | Autenticación y operaciones relacionadas con usuarios. |
| Cliente web | Microservicio de Incidencias | Registro, consulta y actualización de incidencias. |
| Microservicio de Usuarios | Base de datos de usuarios | Consultar y persistir información de usuarios. |
| Microservicio de Incidencias | Base de datos de incidencias | Persistir incidencias y consultar sus ubicaciones geográficas. |

## 6. Leyenda del diagrama

- **Flecha continua:** interacción o flujo de solicitudes entre componentes.
- **Azul:** interfaz de usuario y presentación.
- **Morado:** servicios de API.
- **Verde:** lógica de negocio.
- **Amarillo:** acceso y persistencia de datos.
- **Gris:** actores y bases de datos.

## 7. Reglas de la arquitectura

1. La interfaz web se comunica con el backend mediante las API REST.
2. El microservicio de Usuarios gestiona las funciones correspondientes a usuarios y autenticación.
3. El microservicio de Incidencias gestiona las operaciones de incidencias y geolocalización.
4. Cada microservicio utiliza su propia base de datos para mantener separadas sus responsabilidades.
5. Las operaciones administrativas deben validar los permisos del usuario.
6. Las consultas geográficas se apoyan en PostGIS.
7. La separación interna por capas debe respetar la estructura efectiva del código fuente.

## 8. Ventajas del estilo arquitectónico

- **Modularidad:** separa las responsabilidades de usuarios e incidencias.
- **Mantenibilidad:** permite modificar componentes con menor impacto sobre otras funcionalidades.
- **Escalabilidad:** permite evaluar el escalamiento independiente de los servicios.
- **Persistencia geoespacial:** permite almacenar y consultar ubicaciones de incidencias.
- **Seguridad:** permite centralizar la autenticación y aplicar controles de autorización.
- **Evolución:** facilita incorporar nuevas funcionalidades sin concentrar toda la lógica en un único backend.

## 9. Conclusión

El estilo arquitectónico del sistema se fundamenta en la arquitectura de microservicios y en la separación de responsabilidades por capas. La combinación de React, FastAPI, PostgreSQL y PostGIS permite estructurar una solución web orientada a la gestión de incidencias ciudadanas, con funcionalidades de autenticación, administración y consulta geolocalizada.

El diagrama representa la organización lógica de referencia y debe contrastarse con los módulos y las dependencias existentes en el código fuente para confirmar que refleja fielmente la implementación.
```
