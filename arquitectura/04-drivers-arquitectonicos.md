# 4. Drivers arquitectónicos

Los drivers arquitectónicos son los requisitos, atributos de calidad y
restricciones que tienen una influencia significativa sobre las decisiones
de arquitectura del sistema.

Para el sistema geolocalizado de gestión de incidencias ciudadanas en
Ayacucho se identifican los siguientes drivers arquitectónicos.

## 4.1 Drivers arquitectónicos identificados

| ID | Driver arquitectónico | Origen | ¿Por qué influye? |
|---|---|---|---|
| DA01 | Escalabilidad | AC03 - Escalabilidad | La cantidad de usuarios e incidencias puede aumentar, por lo que los servicios deben poder escalar de manera independiente. |
| DA02 | Rendimiento | AC04 - Rendimiento | El sistema debe responder adecuadamente a las consultas de incidencias y consultas geográficas. |
| DA03 | Seguridad | AC01 - Seguridad | El sistema gestiona usuarios y operaciones que deben estar protegidas mediante autenticación y autorización. |
| DA04 | Geolocalización | RF05 / RNF04 | Las incidencias deben almacenar coordenadas y permitir consultas espaciales mediante PostGIS. |
| DA05 | API REST | R02 / RNF02 | El frontend y los microservicios necesitan comunicarse mediante interfaces REST claramente definidas. |
| DA06 | Mantenibilidad / evolución modular | AC02 - Mantenibilidad | El sistema debe permitir modificar funcionalidades sin afectar innecesariamente otros servicios o módulos. |

## 4.2 DA01 - Escalabilidad

### Problema que plantea

La cantidad de usuarios e incidencias puede aumentar con el uso del
sistema.

### Decisión que responde

Utilizar una arquitectura basada en microservicios que permita escalar los
servicios de manera independiente.

### Influencia arquitectónica

La separación entre el microservicio de usuarios y el microservicio de
incidencias permite distribuir la carga y realizar modificaciones o
escalamiento de cada servicio de acuerdo con sus necesidades.

---

## 4.3 DA02 - Rendimiento

### Problema que plantea

El sistema debe realizar consultas de incidencias y consultas geográficas
manteniendo tiempos de respuesta adecuados.

### Decisión que responde

Utilizar PostgreSQL con PostGIS para las operaciones relacionadas con
información espacial y separar las responsabilidades mediante servicios
independientes.

### Influencia arquitectónica

Las operaciones geográficas se concentran en el microservicio de
incidencias, evitando mezclar estas responsabilidades con la gestión de
usuarios.

---

## 4.4 DA03 - Seguridad

### Problema que plantea

El sistema debe controlar el acceso a las funcionalidades y diferenciar
las operaciones disponibles para ciudadanos y administradores.

### Decisión que responde

Utilizar autenticación mediante JWT y autorización basada en roles.

### Influencia arquitectónica

El microservicio de usuarios gestiona la autenticación y proporciona la
información necesaria para identificar al usuario y su rol.

---

## 4.5 DA04 - Geolocalización

### Problema que plantea

Cada incidencia debe estar asociada con una ubicación geográfica y el
sistema debe permitir consultar incidencias cercanas.

### Decisión que responde

Utilizar PostgreSQL con PostGIS para almacenar y consultar información
geográfica.

### Influencia arquitectónica

El microservicio de incidencias será responsable de las operaciones
relacionadas con la ubicación y las consultas espaciales.

---

## 4.6 DA05 - API REST

### Problema que plantea

El frontend necesita comunicarse con los diferentes servicios backend de
forma independiente.

### Decisión que responde

Utilizar API REST para la comunicación entre el frontend y los
microservicios.

### Influencia arquitectónica

Se establece una separación entre la interfaz de usuario y los servicios
backend, permitiendo que el frontend consuma las funcionalidades mediante
endpoints definidos.

---

## 4.7 DA06 - Mantenibilidad / evolución modular

### Problema que plantea

Los cambios realizados en una funcionalidad no deben afectar
innecesariamente a otros componentes del sistema.

### Decisión que responde

Utilizar microservicios y una organización modular de responsabilidades.

### Influencia arquitectónica

La separación de la gestión de usuarios y la gestión de incidencias
permite modificar o ampliar un servicio sin tener que modificar
innecesariamente los demás.

## 4.8 Drivers priorizados

| Prioridad | Driver | Justificación |
|---|---|---|
| Alta | DA03 - Seguridad | Controla el acceso al sistema y las operaciones según el rol. |
| Alta | DA06 - Mantenibilidad | Permite la evolución del sistema reduciendo el impacto de los cambios. |
| Alta | DA04 - Geolocalización | Es una característica central para localizar y consultar incidencias cercanas. |
| Alta | DA05 - API REST | Permite separar el frontend de los servicios backend. |
| Media | DA02 - Rendimiento | Permite atender adecuadamente las consultas del sistema y operaciones geográficas. |
| Media | DA01 - Escalabilidad | Permite responder al crecimiento de usuarios e incidencias. |