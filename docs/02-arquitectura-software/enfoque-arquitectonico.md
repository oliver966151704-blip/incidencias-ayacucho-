
# Enfoque arquitectónico del sistema

## 1. Descripción del enfoque

| Elemento | Descripción aplicada al sistema de incidencias |
|---|---|
| Patrón / enfoque arquitectónico | Arquitectura de microservicios con principios de Clean Architecture. |
| Objetivo | Separar responsabilidades y orientar las dependencias hacia las reglas del negocio. |
| ¿Qué problema resuelve? | Reduce el acoplamiento entre React, los casos de uso, las reglas del negocio, FastAPI y las bases de datos. |
| Capas definidas | Presentación, Aplicación, Dominio e Infraestructura. |
| Beneficios | Facilita el mantenimiento, las pruebas, la separación de responsabilidades y la evolución del sistema. |

## 2. Diagrama de arquitectura interna

```mermaid
flowchart LR

    USUARIO["USUARIO<br/>Ciudadano / Administrador"]

    subgraph SISTEMA["SISTEMA GEOLOCALIZADO DE GESTIÓN DE INCIDENCIAS"]
      direction TB

      subgraph MARCO["ARQUITECTURA DE SOFTWARE"]
        direction LR

        subgraph PRESENTACION["PRESENTACIÓN<br/>React + Vite"]
          direction TB
          P1["LoginComponent<br/>Inicio de sesión"]
          P2["IncidenciasComponent<br/>Registro y listado"]
          P3["MapaComponent<br/>Visualización geográfica"]
          P4["PanelAdminComponent<br/>Gestión de incidencias"]
        end

        subgraph APLICACION["APLICACIÓN<br/>Casos de uso"]
          direction TB
          A1["AutenticarUsuario<br/>Validar acceso"]
          A2["RegistrarIncidencia<br/>Crear incidencia"]
          A3["ConsultarIncidencias<br/>Listar registros"]
          A4["BuscarIncidenciasCercanas<br/>Consulta por radio"]
          A5["CambiarEstadoIncidencia<br/>Actualizar estado"]
        end

        subgraph DOMINIO["DOMINIO<br/>Entidades y reglas"]
          direction TB

          subgraph MODELOS["Modelos"]
            direction TB
            D1["Usuario<br/>Identidad y rol"]
            D2["Incidencia<br/>Título, descripción y categoría"]
            D3["EstadoIncidencia<br/>Registrada, en proceso, resuelta"]
            D4["Ubicacion<br/>Latitud y longitud"]
          end

          subgraph CONTRATOS["Contratos / puertos conceptuales"]
            direction TB
            C1["Contrato de usuarios"]
            C2["Contrato de incidencias"]
            C3["Contrato geoespacial"]
          end
        end

        subgraph INFRAESTRUCTURA["INFRAESTRUCTURA<br/>Adaptadores y frameworks"]
          direction TB
          I1["API Usuarios<br/>FastAPI"]
          I2["API Incidencias<br/>FastAPI"]
          I3["SQLAlchemy<br/>Acceso a datos"]
          I4["JWT<br/>Autenticación y permisos"]
          I5["PostGIS<br/>Consultas geográficas"]
        end
      end

      COMPOSICION["CONFIGURACIÓN Y COMPOSICIÓN<br/>Variables de entorno · URLs de API · Docker Compose"]
    end

    subgraph EXTERNO["ALMACENAMIENTO"]
      direction TB
      DBU[("PostgreSQL<br/>Base de datos de usuarios")]
      DBI[("PostgreSQL + PostGIS<br/>Base de datos de incidencias")]
    end

    USUARIO --> P1
    USUARIO --> P2
    USUARIO --> P3
    USUARIO --> P4

    P1 --> A1
    P2 --> A2
    P2 --> A3
    P3 --> A4
    P4 --> A5

    A1 -.-> D1
    A2 -.-> D2
    A3 -.-> D2
    A4 -.-> D4
    A5 -.-> D3

    C1 -.-> I1
    C2 -.-> I2
    C3 -.-> I5

    A1 --> I1
    A2 --> I2
    A3 --> I2
    A4 --> I2
    A5 --> I2

    I1 --> I3
    I1 --> I4
    I2 --> I3
    I2 --> I5

    I3 --> DBU
    I3 --> DBI

    COMPOSICION -.-> I1
    COMPOSICION -.-> I2

    classDef presentacion fill:#DCEBFF,stroke:#2680D9,color:#111
    classDef aplicacion fill:#E0F4E4,stroke:#39A34A,color:#111
    classDef dominio fill:#FFF0C7,stroke:#D6A32A,color:#111
    classDef infraestructura fill:#EBDDFF,stroke:#8854C7,color:#111
    classDef externo fill:#F1F1F1,stroke:#555,color:#111
    classDef composicion fill:#FFFFFF,stroke:#444,color:#111

    class P1,P2,P3,P4 presentacion
    class A1,A2,A3,A4,A5 aplicacion
    class D1,D2,D3,D4,C1,C2,C3 dominio
    class I1,I2,I3,I4,I5 infraestructura
    class DBU,DBI externo
    class COMPOSICION composicion
```

## 3. Leyenda del diagrama

- **Flecha continua:** representa una llamada o interacción entre componentes.
- **Flecha discontinua:** representa una dependencia conceptual o una relación que debe verificarse en el código.
- **Azul:** capa de presentación.
- **Verde:** capa de aplicación.
- **Amarillo:** dominio y reglas del negocio.
- **Morado:** infraestructura y tecnologías.
- **Gris:** bases de datos externas a las capas lógicas.

## 4. Reglas de dependencia

1. El dominio no debe depender directamente de React, FastAPI ni de las bases de datos.
2. La capa de aplicación coordina los casos de uso del sistema.
3. La infraestructura implementa los mecanismos de persistencia y comunicación.
4. Los microservicios de Usuarios e Incidencias deben conservar responsabilidades diferenciadas.
5. Las consultas geográficas utilizan PostGIS para trabajar con ubicaciones y distancias.
6. La configuración de conexiones y servicios debe mantenerse fuera de las reglas del negocio.

## 5. Consideración de implementación

El diagrama representa una vista lógica de la arquitectura propuesta. Los componentes, contratos y dependencias deberán contrastarse con el código fuente real antes de considerarlos implementados.

La separación en cuatro capas describe la organización interna deseada; la arquitectura general del sistema continúa basándose en microservicios.
```
