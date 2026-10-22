# Historias de usuario

## HU-01 Iniciar sesión
Como usuario registrado, quiero autenticarme con correo y contraseña para acceder a las funciones autorizadas.
- Credenciales válidas producen un token.
- Credenciales inválidas muestran un error y no abren la sesión.

## HU-02 Registrar incidencia
Como ciudadano, quiero registrar un problema con título, descripción, categoría, ubicación y fotografía para reportarlo con evidencia.
- La ubicación es obligatoria.
- Los datos se validan.
- La interfaz informa el resultado.

## HU-03 Consultar el mapa
Como usuario, quiero visualizar reportes en el mapa para identificar dónde ocurren.
- Se muestran marcadores según las coordenadas guardadas.
- La información incluye título, categoría y estado cuando estén disponibles.

## HU-04 Buscar incidencias cercanas
Como usuario, quiero buscar reportes dentro de un radio para conocer problemas próximos.
- Se reciben latitud, longitud y radio en metros.
- Se devuelven coincidencias y distancias.

## HU-05 Actualizar estado
Como administrador, quiero cambiar el estado de una incidencia para reflejar su atención.
- Solo usuarios autorizados pueden modificarlo.
- Las solicitudes no autorizadas son rechazadas.

## HU-06 Filtrar y consultar estadísticas
Como usuario, quiero filtrar reportes por estado/categoría y revisar totales para entender la situación general.

## HU-07 Cerrar sesión
Como usuario autenticado, quiero cerrar sesión para evitar que otra persona use mi acceso en el mismo navegador.
