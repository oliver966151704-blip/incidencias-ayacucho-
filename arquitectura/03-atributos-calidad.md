# 3. Atributos de calidad

Los atributos de calidad representan las características que debe cumplir la
arquitectura del sistema, además de las funcionalidades que proporciona.

## 3.1 Seguridad

El sistema debe proteger el acceso a las funcionalidades mediante
autenticación y autorización. El acceso a determinadas operaciones debe
depender del rol del usuario.

**Aplicación en el sistema:**

- Autenticación mediante JWT.
- Identificación del rol del usuario.
- Control de acceso a las operaciones.
- Protección de los endpoints mediante autorización.

## 3.2 Mantenibilidad

El sistema debe facilitar la modificación, corrección y evolución de sus
componentes sin afectar innecesariamente otras partes de la solución.

**Aplicación en el sistema:**

- Separación de responsabilidades.
- Microservicios independientes.
- Organización modular del sistema.
- Separación entre frontend, servicios y bases de datos.

## 3.3 Escalabilidad

El sistema debe permitir incrementar la capacidad de procesamiento cuando
aumente la cantidad de usuarios o incidencias registradas.

**Aplicación en el sistema:**

- Servicios independientes.
- Posibilidad de escalar los microservicios de manera independiente.
- Separación de las bases de datos de usuarios e incidencias.

## 3.4 Rendimiento

El sistema debe proporcionar tiempos de respuesta adecuados para las
operaciones de consulta y gestión de incidencias.

**Aplicación en el sistema:**

- Uso de consultas espaciales mediante PostGIS.
- Separación de responsabilidades entre microservicios.
- Consultas geográficas mediante mecanismos especializados.

## 3.5 Disponibilidad

Los componentes principales del sistema deben mantenerse disponibles para
permitir el registro, consulta y gestión de incidencias.

**Aplicación en el sistema:**

- Servicios ejecutados de manera independiente.
- Contenedorización mediante Docker.
- Separación de los servicios de usuarios e incidencias.

## 3.6 Interoperabilidad

El sistema debe permitir la comunicación entre sus diferentes componentes
mediante interfaces claramente definidas.

**Aplicación en el sistema:**

- Comunicación mediante API REST.
- Intercambio de información en formato JSON.
- Separación entre frontend y backend.

## 3.7 Prioridad de los atributos

Para el proyecto se consideran como atributos de calidad principales:

| Prioridad | Atributo | Justificación |
|---|---|---|
| Alta | Seguridad | El sistema gestiona cuentas de usuarios y operaciones restringidas por rol. |
| Alta | Mantenibilidad | La arquitectura debe facilitar la evolución independiente de los servicios. |
| Alta | Escalabilidad | La cantidad de usuarios e incidencias puede aumentar con el uso del sistema. |
| Alta | Rendimiento | Las consultas de incidencias y operaciones geográficas deben responder adecuadamente. |
| Media | Disponibilidad | Los servicios deben permanecer disponibles para registrar y consultar incidencias. |
| Media | Interoperabilidad | Los componentes necesitan comunicarse mediante APIs REST. |