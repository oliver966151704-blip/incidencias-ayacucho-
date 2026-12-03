# Incidencias Ayacucho – frontend integrado

Esta versión utiliza el rediseño visual entregado por Claude y conserva el flujo funcional del frontend original de Incidencias Ayacucho.

## Funcionalidades incluidas

- Inicio y cierre de sesión mediante JWT (`POST /login` del microservicio de usuarios).
- Consulta de incidencias (`GET /incidencias`).
- Registro con título, descripción, categoría, coordenadas y fotografía (`POST /incidencias`, `multipart/form-data`).
- Actualización del estado para el rol `ADMINISTRADOR` (`PATCH /incidencias/{id}/estado`).
- Selección de ubicación en Leaflet y geolocalización del dispositivo.
- Búsqueda de incidencias cercanas (`GET /incidencias/cercanas`).
- Filtros, búsqueda, estadísticas y marcadores por estado.
- Diseño adaptable a escritorio y móvil.

## Requisitos

- Node.js 20.19+ o 22.12+ (recomendado Node 22 o 24).
- npm.
- Microservicios de usuarios e incidencias ejecutándose y accesibles desde el navegador.

## Instalación en Windows 11

1. Descomprime esta carpeta en tu proyecto, por ejemplo `D:\Proyectos\incidencias-ayacucho\frontend-integrado`.
2. Abre una terminal dentro de esa carpeta.
3. Ejecuta:

```powershell
npm install
```

4. Copia `.env.example` a `.env` si necesitas configurar las direcciones de las API. Para el entorno local habitual, las direcciones por defecto ya son `http://localhost:8000` y `http://localhost:8001`.
5. Inicia el frontend:

```powershell
npm run dev
```

6. Abre la dirección que Vite muestre, normalmente `http://localhost:5173`.

## Comprobar la compilación

```powershell
npm run build
```

## Importante: conexión con Docker/FastAPI

Las variables `VITE_API_USUARIOS` y `VITE_API_INCIDENCIAS` se utilizan en el navegador. Si el navegador se ejecuta en el mismo Windows donde están publicados los puertos Docker, normalmente deben apuntar a `http://localhost:8000` y `http://localhost:8001`.

Si despliegas el frontend en otro equipo o servidor, cambia esas direcciones por las URLs que ese navegador pueda alcanzar. No uses nombres internos de servicios Docker como `ms-usuarios` o `ms-incidencias` en variables `VITE_` del navegador, salvo que el navegador realmente pueda resolverlos.

Los microservicios deben permitir CORS desde el origen del frontend (por ejemplo `http://localhost:5173`). El backend debe aceptar las mismas categorías y campos que el formulario envía. Las categorías incluidas son `TRANSITO`, `PISTA`, `SEGURIDAD`, `ALUMBRADO`, `LIMPIEZA`, `POSTE` y `OTROS`.

## Respaldo

No reemplaces ni elimines tu carpeta original hasta probar el login, el mapa, el registro con fotografía, las incidencias cercanas y el cambio de estado con tus servicios reales.
