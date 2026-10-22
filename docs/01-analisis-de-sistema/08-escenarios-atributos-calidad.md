# Escenarios de atributos de calidad del sistema de incidencias ciudadanas

Los escenarios de atributos de calidad describen cómo debe responder el sistema ante determinadas situaciones. Permiten definir medidas y pruebas para evaluar el rendimiento, la disponibilidad, la escalabilidad, la seguridad y la mantenibilidad de la arquitectura.

## EQ-01. Rendimiento: consulta de incidencias

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Rendimiento |
| **Fuente** | Ciudadano que utiliza el sistema. |
| **Estímulo** | El ciudadano consulta la lista de incidencias o solicita información sobre una incidencia. |
| **Condición** | El sistema funciona normalmente y la base de datos contiene registros representativos. |
| **Respuesta esperada** | El sistema devuelve la información solicitada y presenta los resultados sin errores técnicos inesperados. |
| **Medida** | **Propuesta por validar:** el 95 % de las consultas responde en 2 segundos o menos durante una prueba con 50 usuarios simultáneos. |
| **Verificación** | Ejecutar pruebas de carga y registrar los tiempos de respuesta, los errores y la cantidad de usuarios simultáneos. |
| **Estado** | Pendiente de validación mediante pruebas de rendimiento. |

## EQ-02. Disponibilidad: continuidad del servicio

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Disponibilidad |
| **Fuente** | Ciudadano que necesita registrar o consultar una incidencia. |
| **Estímulo** | El usuario intenta acceder al sistema para registrar una incidencia o consultar su estado. |
| **Condición** | Los servicios, las bases de datos y la infraestructura de despliegue se encuentran operativos. |
| **Respuesta esperada** | El sistema permite acceder a las funcionalidades disponibles y muestra mensajes claros cuando ocurre un error o una interrupción. |
| **Medida** | **Propuesta por validar:** comprobar la disponibilidad del sistema durante un periodo de observación de 7 días y registrar las interrupciones detectadas. |
| **Verificación** | Realizar comprobaciones periódicas del frontend y de las API, y revisar los registros de errores de Railway. |
| **Estado** | Pendiente de medición en el entorno desplegado. |

## EQ-03. Escalabilidad: aumento de solicitudes

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Escalabilidad |
| **Fuente** | Incremento de ciudadanos que utilizan el sistema. |
| **Estímulo** | Aumenta la cantidad de usuarios que registran y consultan incidencias simultáneamente. |
| **Condición** | El sistema opera dentro de los límites de recursos disponibles en la infraestructura de despliegue. |
| **Respuesta esperada** | Los microservicios continúan procesando las solicitudes sin una degradación significativa del funcionamiento. |
| **Medida** | **Propuesta por validar:** incrementar progresivamente la carga de usuarios y medir los tiempos de respuesta, los errores y el consumo de recursos. |
| **Verificación** | Ejecutar pruebas de carga con diferentes niveles de concurrencia y analizar el comportamiento de cada microservicio. |
| **Estado** | Pendiente de pruebas de carga y evaluación de recursos. |

## EQ-04. Seguridad: acceso a operaciones protegidas

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Seguridad |
| **Fuente** | Ciudadano, administrador o usuario no autenticado. |
| **Estímulo** | Un usuario intenta acceder a una operación protegida o ejecutar una acción para la que no tiene permisos. |
| **Condición** | El sistema dispone de autenticación mediante JWT y mecanismos de autorización por roles. |
| **Respuesta esperada** | El sistema permite la operación únicamente cuando el token es válido y el usuario cuenta con los permisos necesarios; de lo contrario, rechaza la solicitud. |
| **Medida** | **Propuesta por validar:** el 100 % de los casos definidos de acceso no autorizado debe ser rechazado durante las pruebas de seguridad. |
| **Verificación** | Probar solicitudes sin token, con token inválido o vencido y con usuarios que no tengan el rol requerido. |
| **Estado** | Pendiente de completar y documentar las pruebas de seguridad. |

## EQ-05. Mantenibilidad: modificación de funcionalidades

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Mantenibilidad |
| **Fuente** | Desarrollador o responsable del mantenimiento. |
| **Estímulo** | Se necesita modificar una funcionalidad del microservicio de usuarios o del microservicio de incidencias. |
| **Condición** | El código se encuentra organizado por servicios y responsabilidades. |
| **Respuesta esperada** | El cambio puede realizarse en el componente correspondiente sin afectar innecesariamente las funcionalidades de los demás servicios. |
| **Medida** | **Propuesta por validar:** comprobar que los cambios definidos para cada servicio superen las pruebas de regresión de las funcionalidades relacionadas. |
| **Verificación** | Modificar una funcionalidad de prueba, ejecutar las pruebas correspondientes y registrar los componentes afectados y los errores detectados. |
| **Estado** | Pendiente de validación mediante pruebas de mantenimiento y regresión. |

## EQ-06. Precisión geoespacial: consulta de incidencias cercanas

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Precisión geoespacial |
| **Fuente** | Ciudadano que consulta incidencias próximas a su ubicación. |
| **Estímulo** | El usuario solicita incidencias cercanas indicando latitud, longitud y un radio de búsqueda en metros. |
| **Condición** | Las coordenadas son válidas y las incidencias tienen ubicaciones geográficas almacenadas correctamente. |
| **Respuesta esperada** | El sistema devuelve las incidencias que cumplen el criterio de distancia y presenta sus ubicaciones y distancias calculadas. |
| **Medida** | **Propuesta por validar:** comprobar que todos los resultados de prueba estén dentro del radio solicitado y que no se omitan incidencias que deban incluirse según los datos de referencia. |
| **Verificación** | Comparar los resultados de la API con casos de prueba de coordenadas y distancias conocidas utilizando PostGIS. |
| **Estado** | Pendiente de documentar los resultados de las pruebas geoespaciales. |

## EQ-07. Persistencia: conservación de incidencias y fotografías

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Persistencia |
| **Fuente** | Ciudadano que registra una incidencia con información y fotografías. |
| **Estímulo** | El usuario registra una incidencia y posteriormente se reinicia o vuelve a desplegar el servicio. |
| **Condición** | Las bases de datos y el mecanismo de almacenamiento de fotografías están configurados para conservar los datos. |
| **Respuesta esperada** | La información registrada y las fotografías continúan disponibles después del reinicio o despliegue. |
| **Medida** | **Propuesta por validar:** comprobar la conservación del 100 % de los registros y archivos de prueba después del procedimiento de reinicio definido. |
| **Verificación** | Registrar incidencias de prueba, reiniciar o volver a desplegar el servicio y comprobar que los datos y archivos sigan disponibles. |
| **Estado** | Pendiente de verificar especialmente la persistencia de fotografías en producción. |

## Resumen de escenarios

| Código | Atributo de calidad | Qué se busca comprobar |
|---|---|---|
| EQ-01 | Rendimiento | Que las consultas de incidencias respondan dentro del tiempo establecido. |
| EQ-02 | Disponibilidad | Que las operaciones necesarias estén accesibles mientras los servicios estén operativos. |
| EQ-03 | Escalabilidad | Que el sistema soporte un aumento de usuarios dentro de los límites definidos. |
| EQ-04 | Seguridad | Que las operaciones protegidas rechacen solicitudes sin autorización válida. |
| EQ-05 | Mantenibilidad | Que los cambios puedan realizarse sin afectar innecesariamente otras funcionalidades. |
| EQ-06 | Precisión geoespacial | Que las consultas devuelvan las incidencias correctas según las coordenadas y el radio solicitado. |
| EQ-07 | Persistencia | Que las incidencias y fotografías de prueba se conserven después de reinicios o despliegues. |

**Nota metodológica:** las cifras y criterios indicados como propuestas son objetivos para futuras pruebas, no resultados obtenidos. Deben ajustarse al alcance, los recursos disponibles y los resultados reales de la evaluación del sistema.