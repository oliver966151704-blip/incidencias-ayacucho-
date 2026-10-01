# 5. Decisiones arquitectónicas

Las decisiones arquitectónicas definen las principales soluciones adoptadas
para responder a los drivers arquitectónicos identificados en el sistema.

## ADR-001 — Arquitectura basada en microservicios

### Driver relacionado

- DA01 - Escalabilidad
- DA06 - Mantenibilidad / evolución modular

### Decisión

Adoptar una arquitectura basada en microservicios para separar las
responsabilidades principales del sistema.

### Justificación

La separación de responsabilidades permite que la gestión de usuarios y la
gestión de incidencias evolucionen de manera independiente.

También permite que cada servicio pueda ser desplegado y mantenido de forma
independiente.

### Resultado

Se establecen inicialmente los siguientes microservicios:

- MS-Usuarios
- MS-Incidencias

---

## ADR-002 — Uso de API REST

### Driver relacionado

- DA05 - API REST

### Decisión

Utilizar API REST para la comunicación entre el frontend y los
microservicios.

### Justificación

El frontend necesita consumir las funcionalidades proporcionadas por los
servicios backend mediante una interfaz definida y desacoplada.

### Resultado

La comunicación se realiza mediante endpoints HTTP y datos en formato JSON.

---

## ADR-003 — Autenticación mediante JWT

### Driver relacionado

- DA03 - Seguridad

### Decisión

Utilizar JSON Web Token (JWT) para la autenticación de los usuarios.

### Justificación

El sistema necesita identificar al usuario autenticado y controlar el
acceso a determinadas operaciones.

### Resultado

El microservicio de usuarios genera el token después de una autenticación
correcta y el frontend utiliza dicho token para acceder a los endpoints
protegidos.

---

## ADR-004 — Autorización basada en roles

### Driver relacionado

- DA03 - Seguridad

### Decisión

Implementar control de acceso basado en roles.

### Justificación

No todos los usuarios deben disponer de las mismas operaciones. El sistema
debe diferenciar las acciones disponibles para ciudadanos y
administradores.

### Resultado

Se establecen principalmente los siguientes roles:

- CIUDADANO
- ADMINISTRADOR

El administrador puede realizar operaciones de gestión que no están
disponibles para un ciudadano, como modificar el estado de una incidencia.

---

## ADR-005 — Uso de PostGIS para información geográfica

### Driver relacionado

- DA04 - Geolocalización
- DA02 - Rendimiento

### Decisión

Utilizar PostgreSQL con la extensión PostGIS para gestionar la información
geográfica de las incidencias.

### Justificación

Las incidencias requieren almacenar coordenadas geográficas y realizar
consultas relacionadas con distancia y proximidad.

### Resultado

El microservicio de incidencias utiliza PostgreSQL + PostGIS para almacenar
la ubicación de las incidencias y realizar consultas espaciales.

---

## ADR-006 — Separación de bases de datos

### Driver relacionado

- DA06 - Mantenibilidad / evolución modular
- DA01 - Escalabilidad

### Decisión

Mantener una base de datos independiente para cada microservicio.

### Justificación

La separación de datos reduce el acoplamiento entre servicios y permite
que cada microservicio administre la información que le corresponde.

### Resultado

Se utilizan:

- `usuarios_db` para el microservicio de usuarios.
- `incidencias_db` para el microservicio de incidencias.

La base de datos de incidencias utiliza PostGIS.

---

## ADR-007 — Contenedorización mediante Docker

### Driver relacionado

- DA01 - Escalabilidad
- DA06 - Mantenibilidad / evolución modular

### Decisión

Utilizar Docker y Docker Compose para ejecutar los servicios y sus bases
de datos.

### Justificación

La contenedorización permite mantener separados los diferentes componentes
del sistema y facilita su ejecución y despliegue.

### Resultado

Los principales componentes se ejecutan como servicios independientes
dentro del entorno Docker.

---

## 5.1 Resumen de decisiones arquitectónicas

| ID | Decisión arquitectónica | Driver relacionado | Resultado |
|---|---|---|---|
| ADR-001 | Arquitectura basada en microservicios | DA01, DA06 | MS-Usuarios y MS-Incidencias |
| ADR-002 | Uso de API REST | DA05 | Comunicación mediante HTTP/JSON |
| ADR-003 | Autenticación mediante JWT | DA03 | Autenticación de usuarios |
| ADR-004 | Autorización basada en roles | DA03 | CIUDADANO y ADMINISTRADOR |
| ADR-005 | PostgreSQL + PostGIS | DA04, DA02 | Gestión de información geográfica |
| ADR-006 | Bases de datos independientes | DA06, DA01 | usuarios_db e incidencias_db |
| ADR-007 | Contenedorización con Docker | DA01, DA06 | Servicios ejecutados mediante contenedores |