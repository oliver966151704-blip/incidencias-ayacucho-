import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  ZoomControl,
  useMapEvents,
  useMap
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./App.css";

import Login from "./Login";
import DashboardAdmin from "./pages/DashboardAdmin";
import SidebarAdmin from "./components/SidebarAdmin";
import IncidenciasAdmin from "./pages/IncidenciasAdmin";
import EquiposAdmin from "./pages/EquiposAdmin";
import AsignacionesAdmin from "./pages/AsignacionesAdmin";
import ReportesAdmin from "./pages/ReportesAdmin";
import ZonasAdmin from "./pages/ZonasAdmin";
import MapaCalor from "./components/MapaCalor";
import { Icono } from "./iconos";
import { crearIconoEstado, iconoNuevaUbicacion } from "./marcadores";
import {
  API_USUARIOS,
  API_INCIDENCIAS,
  CENTRO_MAPA,
  ESTADOS,
  CATEGORIAS,
  etiquetaCategoria,
  etiquetaEstado
} from "./constants";
import { DivIcon } from "leaflet";

function SelectorUbicacion({ setUbicacion }) {
  useMapEvents({
    click(e) {
      setUbicacion({
        latitud: e.latlng.lat,
        longitud: e.latlng.lng
      });
    }
  });

  return null;
}

function AjustarMapa({ panelAbierto }) {
  const mapa = useMap();

  useEffect(() => {
    const tiempos = [100, 350, 700];

    const temporizadores = tiempos.map((tiempo) =>
      setTimeout(() => {
        mapa.invalidateSize();
      }, tiempo)
    );

    return () => {
      temporizadores.forEach(clearTimeout);
    };
  }, [panelAbierto, mapa]);

  return null;
}

function EtiquetaEstado({ estado }) {
  const datos = ESTADOS[estado];

  return (
    <span
      className="etiqueta"
      style={{
        background: datos?.fondo,
        color: datos?.texto
      }}
    >
      {etiquetaEstado(estado)}
    </span>
  );
}

function obtenerUrlFoto(fotoUrl) {
  if (!fotoUrl) return "";
  if (/^https?:\/\//i.test(fotoUrl)) return fotoUrl;
  return `${API_INCIDENCIAS}${fotoUrl.startsWith("/") ? "" : "/"}${fotoUrl}`;
}

function TarjetaIncidencia({
  incidencia,
  esAdministrador,
  onVerEnMapa,
  onCambiarEstado
}) {
  const color = ESTADOS[incidencia.estado]?.color;

  return (
    <article className="tarjeta-incidencia">
      <div className="tarjeta-cabecera">
        <EtiquetaEstado estado={incidencia.estado} />
        <span className="texto-suave">#{incidencia.id}</span>
      </div>

      <h4>{incidencia.titulo}</h4>

      <p className="texto-suave">
        {etiquetaCategoria(incidencia.categoria)}
      </p>

      {incidencia.descripcion && (
        <p className="descripcion">{incidencia.descripcion}</p>
      )}

      {incidencia.foto_url && (
        <img
          src={obtenerUrlFoto(incidencia.foto_url)}
          alt={`Evidencia de ${incidencia.titulo}`}
          className="foto-incidencia"
        />
      )}

      <div className="tarjeta-acciones">
        <button
          type="button"
          className="boton boton-borde"
          onClick={() => onVerEnMapa(incidencia)}
          style={{ borderColor: color, color: "#0F1B2D" }}
        >
          <Icono nombre="pin" tamano={16} />
          Ver en el mapa
        </button>

        {/* SELECT PARA CAMBIAR ESTADO (SOLO ADMINISTRADOR) */}
        {esAdministrador && (
          <select
            className="campo campo-compacto"
            aria-label={`Cambiar estado de la incidencia ${incidencia.id}`}
            value={incidencia.estado}
            onChange={(e) =>
              onCambiarEstado(incidencia.id, e.target.value)
            }
          >
            {Object.entries(ESTADOS).map(([codigo, datos]) => (
              <option key={codigo} value={codigo}>
                {datos.etiqueta}
              </option>
            ))}
          </select>
        )}
      </div>
    </article>
  );
}

function App() {
  const mapaRef = useRef(null);

  const [rol, setRol] = useState(localStorage.getItem("rol") || "");

  const [token, setToken] = useState(localStorage.getItem("token"));

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [iniciando, setIniciando] = useState(false);

  const [incidencias, setIncidencias] = useState([]);

  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");
  const [busqueda, setBusqueda] = useState("");

  const [pestana, setPestana] = useState("reportar");

  const [ubicacion, setUbicacion] = useState(null);

  const [seccionAdmin, setSeccionAdmin] = useState("dashboard");

  const [formulario, setFormulario] = useState({
    titulo: "",
    descripcion: "",
    categoria: ""
  });

  const [foto, setFoto] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(null);

  const [mensaje, setMensaje] = useState("");

  const [radio, setRadio] = useState(2000);
  const [incidenciasCercanas, setIncidenciasCercanas] = useState([]);
  const [buscandoCercanas, setBuscandoCercanas] = useState(false);

  const [panelAbierto, setPanelAbierto] = useState(true);

  // Estadísticas
  const totalIncidencias = incidencias.length;

  const contarPorEstado = (estado) =>
    incidencias.filter((i) => i.estado === estado).length;

  const registradas = contarPorEstado("REGISTRADA");
  const enProceso = contarPorEstado("EN_PROCESO");
  const resueltas = contarPorEstado("RESUELTA");

  const categorias = {};

  incidencias.forEach((incidencia) => {
    const categoria = incidencia.categoria || "SIN CATEGORÍA";
    categorias[categoria] = (categorias[categoria] || 0) + 1;
  });

  const maximoCategoria = Math.max(1, ...Object.values(categorias));

  const categoriasDisponibles = [
    ...new Set(incidencias.map((incidencia) => incidencia.categoria))
  ];

  const textoBusqueda = busqueda.trim().toLowerCase();

  const incidenciasFiltradas = incidencias.filter((incidencia) => {
    const coincideEstado =
      filtroEstado === "TODOS" || incidencia.estado === filtroEstado;

    const coincideCategoria =
      filtroCategoria === "TODAS" ||
      incidencia.categoria === filtroCategoria;

    const coincideTexto =
      !textoBusqueda ||
      `${incidencia.titulo} ${incidencia.descripcion}`
        .toLowerCase()
        .includes(textoBusqueda);

    return coincideEstado && coincideCategoria && coincideTexto;
  });

  // Obtener incidencias
  const cargarIncidencias = () => {
    fetch(`${API_INCIDENCIAS}/incidencias`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status} al cargar incidencias`);
        }
        return response.json();
      })
      .then((data) => {
        setIncidencias(Array.isArray(data) ? data : data.incidencias || []);
      })
      .catch((error) => {
        console.error("Error al obtener incidencias:", error);
      });
  };

  useEffect(() => {
    cargarIncidencias();
  }, []);

  // Los avisos desaparecen solos
  useEffect(() => {
    if (!mensaje) {
      return undefined;
    }

    const temporizador = setTimeout(() => setMensaje(""), 7000);

    return () => clearTimeout(temporizador);
  }, [mensaje]);

  const irA = (latitud, longitud, zoom = 16) => {
    if (mapaRef.current) {
      mapaRef.current.flyTo([latitud, longitud], zoom);
    }
  };

  // Login
  const iniciarSesion = async (e) => {
    e.preventDefault();

    setMensaje("Iniciando sesión...");
    setIniciando(true);

    try {
      const datosLogin = new URLSearchParams();

      datosLogin.append("username", correo);
      datosLogin.append("password", password);

      const response = await fetch(`${API_USUARIOS}/login`, {
        method: "POST",

        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },

        body: datosLogin
      });

      const data = await response.json();

      if (!response.ok) {
        let mensajeError = "Error al iniciar sesión";

        if (Array.isArray(data.detail)) {
          mensajeError = data.detail.map((error) => error.msg).join(", ");
        } else if (typeof data.detail === "string") {
          mensajeError = data.detail;
        }

        setMensaje(mensajeError);

        return;
      }

      localStorage.setItem("token", data.access_token);

      // Obtener el rol desde el JWT
      const segmentoPayload = data.access_token.split(".")[1];
      if (!segmentoPayload) {
        throw new Error("El servidor devolvió un token JWT inválido");
      }
      const payloadBase64 = segmentoPayload.replace(/-/g, "+").replace(/_/g, "/");
      const payloadTexto = decodeURIComponent(
        Array.from(atob(payloadBase64))
          .map((caracter) => `%${caracter.charCodeAt(0).toString(16).padStart(2, "0")}`)
          .join("")
      );
      const payload = JSON.parse(payloadTexto);
      const rolUsuario = payload.rol || "CIUDADANO";

      localStorage.setItem("rol", rolUsuario);

      setRol(rolUsuario);

      setToken(data.access_token);

      setMensaje("Sesión iniciada correctamente");
    } catch (error) {
      console.error(error);

      setMensaje("No se pudo conectar con el servidor");
    } finally {
      setIniciando(false);
    }
  };

  // Logout
  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");

    setRol("");

    setToken(null);

    setCorreo("");
    setPassword("");
  };

  // Cambiar campos
  const cambiarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  // Seleccionar foto
  const seleccionarFoto = (e) => {
    const archivo = e.target.files[0];

    if (!archivo) {
      return;
    }

    if (!archivo.type.startsWith("image/")) {
      setMensaje("Solo se permiten archivos de imagen");
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setMensaje("La imagen no puede superar los 5 MB");
      return;
    }

    if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    setFoto(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
    setMensaje("");
  };

  const quitarFoto = () => {
    if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    setFoto(null);
    setVistaPrevia(null);
  };

  useEffect(() => () => {
    if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
  }, [vistaPrevia]);

  // Usar la ubicación del dispositivo
  const usarMiUbicacion = () => {
    if (!navigator.geolocation) {
      setMensaje("Tu navegador no permite obtener la ubicación");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        const { latitude, longitude } = posicion.coords;

        setUbicacion({ latitud: latitude, longitud: longitude });
        irA(latitude, longitude);
      },
      () => {
        setMensaje("No se pudo obtener tu ubicación");
      }
    );
  };

  // Registrar incidencia
  const registrarIncidencia = async (e) => {
    e.preventDefault();

    if (!formulario.categoria) {
      setMensaje("Selecciona una categoría");

      return;
    }

    if (!ubicacion) {
      setMensaje(
        "Primero haz clic en el mapa para seleccionar la ubicación"
      );

      return;
    }

    if (!foto) {
      setMensaje("Debes tomar o seleccionar una fotografía del problema");
      return;
    }

    try {
      const datos = new FormData();

      datos.append("titulo", formulario.titulo);
      datos.append("descripcion", formulario.descripcion);
      datos.append("categoria", formulario.categoria);
      datos.append("latitud", ubicacion.latitud);
      datos.append("longitud", ubicacion.longitud);
      datos.append("foto", foto);

      const response = await fetch(`${API_INCIDENCIAS}/incidencias`, {
        method: "POST",

        headers: {
          Authorization: `Bearer ${token}`
        },

        body: datos
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          cerrarSesion();
          setMensaje("La sesión expiró. Inicia sesión nuevamente.");

          return;
        }

        setMensaje(data.detail || "No se pudo registrar la incidencia");

        return;
      }

      setMensaje("Incidencia registrada correctamente");

      setFormulario({
        titulo: "",
        descripcion: "",
        categoria: ""
      });

      setFoto(null);
      setVistaPrevia(null);
      setUbicacion(null);

      cargarIncidencias();
    } catch (error) {
      console.error(error);

      setMensaje("Error de conexión con el servidor");
    }
  };

  // Cambiar estado de incidencia
  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      const response = await fetch(
        `${API_INCIDENCIAS}/incidencias/${id}/estado`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            estado: nuevoEstado
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMensaje(data.detail || "No se pudo actualizar el estado");
        return;
      }

      setMensaje(`Incidencia #${id} actualizada a ${nuevoEstado}`);

      cargarIncidencias();
    } catch (error) {
      console.error(error);

      setMensaje("Error de conexión con el servidor");
    }
  };

  // Buscar incidencias cercanas
  const buscarIncidenciasCercanas = async () => {
    if (!ubicacion) {
      setMensaje("Primero selecciona una ubicación en el mapa");

      return;
    }

    setBuscandoCercanas(true);

    try {
      const url =
        `${API_INCIDENCIAS}/incidencias/cercanas` +
        `?latitud=${ubicacion.latitud}` +
        `&longitud=${ubicacion.longitud}` +
        `&radio_metros=${radio}`;

      const response = await fetch(url);

      const data = await response.json();

      if (!response.ok) {
        setMensaje(
          data.detail || "No se pudieron obtener las incidencias cercanas"
        );

        return;
      }

      setIncidenciasCercanas(data.incidencias || []);

      setMensaje(`Se encontraron ${data.total} incidencias cercanas`);
    } catch (error) {
      console.error(error);

      setMensaje("Error al buscar incidencias cercanas");
    } finally {
      setBuscandoCercanas(false);
    }
  };

  const verEnMapa = (incidencia) => {
    const latitud = Number(incidencia.latitud);
    const longitud = Number(incidencia.longitud);
    if (Number.isFinite(latitud) && Number.isFinite(longitud)) {
      irA(latitud, longitud);
    } else {
      setMensaje("Esta incidencia no tiene coordenadas válidas.");
    }
  };

  const filtrarPorEstado = (estado) => {
    setFiltroEstado(estado);
    setPestana("incidencias");
    setPanelAbierto(true);
  };

  // Pantalla de login
  if (!token) {
    return (
      <Login
        correo={correo}
        setCorreo={setCorreo}
        password={password}
        setPassword={setPassword}
        mensaje={mensaje}
        cargando={iniciando}
        onSubmit={iniciarSesion}
      />
    );
  }


  // PANEL EXCLUSIVO DEL ADMINISTRADOR
  
  if (rol === "ADMINISTRADOR") {
    const nombresSecciones = {
      dashboard: "Dashboard",
      incidencias: "Gestión de incidencias",
      asignaciones: "Asignaciones",
      equipos: "Equipos de atención",
      reportes: "Reportes y estadísticas",
      "mapa-calor": "Mapa de calor",
      zonas: "Zonas y sectores",
      usuarios: "Usuarios y roles",
      categorias: "Categorías",
      configuracion: "Configuración"
    };

    return (
      <div className="app admin-app">

        {/* MENÚ LATERAL */}
        <SidebarAdmin
          activeSection={seccionAdmin}
          onNavigate={setSeccionAdmin}
        />

        {/* CONTENIDO PRINCIPAL */}
        <div className="admin-main">

          {/* ENCABEZADO */}
          <header className="admin-encabezado">

            <div>
              <h2>{nombresSecciones[seccionAdmin]}</h2>
              <p>Centro de operaciones municipales</p>
            </div>

            <div className="encabezado-acciones">

              <span className="chip-sesion">
                <span className="punto-sesion" />
                Administrador
              </span>

              <button
                type="button"
                className="boton boton-borde"
                onClick={cerrarSesion}
              >
                <Icono nombre="salir" tamano={18} />
                Cerrar sesión
              </button>

            </div>  
          </header>

          {/* PANTALLAS ADMINISTRATIVAS */}
          <main className="admin-contenido">

            {/* DASHBOARD */}
            {seccionAdmin === "dashboard" && (
              <DashboardAdmin
                incidencias={incidencias}
                onVerIncidencias={() => setSeccionAdmin("incidencias")}
              />
            )}

            {/* GESTIÓN DE INCIDENCIAS */}
            {seccionAdmin === "incidencias" && (
              <IncidenciasAdmin
                incidencias={incidencias}
                onCambiarEstado={cambiarEstado}
              />
            )}

            {/* EQUIPOS DE ATENCIÓN */}
            {seccionAdmin === "equipos" && (
              <EquiposAdmin
                token={token}
                apiUrl={API_INCIDENCIAS}
              />
            )}

            {/* GESTIÓN DE ASIGNACIONES */}
            {seccionAdmin === "asignaciones" && (
              <AsignacionesAdmin
                token={token}
                apiUrl={API_INCIDENCIAS}
              />
            )}

            {/* MAPA DE CALOR */}
            {seccionAdmin === "mapa-calor" && (
              <MapaCalor incidencias={incidencias} />
            )}

            {/* REPORTES Y ESTADÍSTICAS */}
            {seccionAdmin === "reportes" && (
              <ReportesAdmin
                token={token}
                apiUrl={API_INCIDENCIAS}
              />
            )}

            {/* ZONAS Y SECTORES */}
            {seccionAdmin === "zonas" && (
              <ZonasAdmin
                token={token}
                apiUrl={API_INCIDENCIAS}
              />
            )}

            {/* OTROS MÓDULOS */}
            {seccionAdmin !== "dashboard" &&
              seccionAdmin !== "incidencias" && 
              seccionAdmin !== "equipos" && 
              seccionAdmin !== "asignaciones" && 
              seccionAdmin !== "reportes" && 
              seccionAdmin !== "mapa-calor" && 
              seccionAdmin !== "zonas" && (
                // Conserva aquí tu sección de módulos pendientes
                <section className="admin-modulo-pendiente"> 

                <span className="admin-modulo-etiqueta">
                  GESTIÓN MUNICIPAL
                </span>

                <h1>{nombresSecciones[seccionAdmin]}</h1>

                <p>
                  Este módulo será implementado e integrado
                  con los microservicios de Incidencias Ayacucho.
                </p>

                <div className="admin-modulo-info">
                  <span>◇</span>
                  <div>
                    <strong>Módulo en desarrollo</strong>
                    <p>
                      Próximamente estará disponible con
                      funcionalidades y datos del sistema.
                    </p>
                  </div>
                </div>

                <button
                  className="boton boton-primario"
                  onClick={() => setSeccionAdmin("dashboard")}
                >
                  Volver al Dashboard
                </button>

              </section>
            )}

          </main>

        </div>
      </div>
    );
 }


  const resumen = [
    { codigo: "TODOS", etiqueta: "Total", valor: totalIncidencias },
    { codigo: "REGISTRADA", etiqueta: "Registradas", valor: registradas },
    { codigo: "EN_PROCESO", etiqueta: "En proceso", valor: enProceso },
    { codigo: "RESUELTA", etiqueta: "Resueltas", valor: resueltas }
  ];

  // Aplicación principal
  return (
    <div className="app">
      <header className="encabezado">
        <div className="marca">
          <div className="logo">
            <Icono nombre="pin" tamano={20} />
          </div>

          <div>
            <div className="marca-titulo">Incidencias Ayacucho</div>
            <div className="marca-sub">
              Gestión geolocalizada de incidencias ciudadanas
            </div>
          </div>
        </div>

        <div className="buscador">
          <Icono nombre="buscar" tamano={18} />
          <input
            className="campo"
            type="search"
            aria-label="Buscar incidencia"
            placeholder="Buscar por título o descripción"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPestana("incidencias");
            }}
          />
        </div>

        <div className="encabezado-acciones">
          <span className="chip-sesion">
            <span className="punto-sesion" />
            {rol === "ADMINISTRADOR" ? "Administrador" : "Sesión iniciada"}
          </span>

          <button
            type="button"
            className="boton boton-borde"
            onClick={cerrarSesion}
          >
            <Icono nombre="salir" tamano={18} />
            Cerrar sesión
          </button>
        </div>
      </header>

      <main
        className={`contenido ${
          panelAbierto ? "panel-abierto" : "panel-cerrado"
        }`}
      >
        <aside className="panel" aria-label="Panel de incidencias">
          <div className="pestanas" role="tablist" aria-label="Secciones">
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "reportar"}
              className={pestana === "reportar" ? "activa" : ""}
              onClick={() => setPestana("reportar")}
            >
              Reportar
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={pestana === "cercanas"}
              className={pestana === "cercanas" ? "activa" : ""}
              onClick={() => setPestana("cercanas")}
            >
              Cercanas
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={pestana === "incidencias"}
              className={pestana === "incidencias" ? "activa" : ""}
              onClick={() => setPestana("incidencias")}
            >
              Incidencias
              <span className="contador">{incidencias.length}</span>
            </button>
          </div>

          {mensaje && (
            <div className="aviso" role="status">
              <span>{mensaje}</span>
              <button
                type="button"
                aria-label="Cerrar aviso"
                onClick={() => setMensaje("")}
              >
                <Icono nombre="cerrar" tamano={16} />
              </button>
            </div>
          )}

          {/* ---------- REPORTAR ---------- */}
          {pestana === "reportar" && (
            <form className="seccion" onSubmit={registrarIncidencia}>
              <div>
                <h2>Reportar una incidencia</h2>
                <p className="texto-suave">
                  Marca el lugar en el mapa y cuéntanos qué ocurre.
                </p>
              </div>

              <div className="grupo">
                <label htmlFor="titulo">Título</label>
                <input
                  id="titulo"
                  className="campo"
                  name="titulo"
                  value={formulario.titulo}
                  onChange={cambiarCampo}
                  placeholder="Ej. Poste de alumbrado dañado"
                  required
                />
              </div>

              <div className="grupo">
                <label htmlFor="descripcion">Descripción</label>
                <textarea
                  id="descripcion"
                  className="campo"
                  name="descripcion"
                  rows={3}
                  value={formulario.descripcion}
                  onChange={cambiarCampo}
                  placeholder="Describe qué ocurre y desde cuándo"
                  autoComplete="off"
                  required
                />
              </div>

              <div className="grupo">
                <span className="etiqueta-campo">Categoría</span>

                <div className="chips">
                  {Object.entries(CATEGORIAS).map(([codigo, nombre]) => (
                    <button
                      key={codigo}
                      type="button"
                      className={`chip ${
                        formulario.categoria === codigo ? "chip-activo" : ""
                      }`}
                      aria-pressed={formulario.categoria === codigo}
                      onClick={() =>
                        setFormulario({ ...formulario, categoria: codigo })
                      }
                    >
                      {nombre}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grupo">
                <span className="etiqueta-campo">Evidencia fotográfica</span>

                {vistaPrevia ? (
                  <div className="vista-previa-foto">
                    <img
                      src={vistaPrevia}
                      alt="Vista previa de la incidencia"
                    />
                    <button
                      type="button"
                      className="boton boton-borde"
                      onClick={quitarFoto}
                    >
                      Quitar foto
                    </button>
                  </div>
                ) : (
                  <label className="zona-foto" htmlFor="foto">
                    <span className="zona-foto-icono">
                      <Icono nombre="camara" tamano={22} />
                    </span>
                    <span>
                      <strong>Tomar o subir una foto</strong>
                      <small>Imagen JPG o PNG, hasta 5 MB</small>
                    </span>
                  </label>
                )}

                <input
                  id="foto"
                  className="oculto-accesible"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={seleccionarFoto}
                />
              </div>

              <div className="tarjeta-ubicacion">
                <span className="tarjeta-ubicacion-icono">
                  <Icono nombre="pin" tamano={24} />
                </span>

                <div className="tarjeta-ubicacion-texto">
                  <strong>Ubicación seleccionada</strong>

                  {ubicacion ? (
                    <>
                      <span>Latitud: {ubicacion.latitud.toFixed(6)}</span>
                      <span>Longitud: {ubicacion.longitud.toFixed(6)}</span>
                    </>
                  ) : (
                    <span>Haz clic en el mapa</span>
                  )}
                </div>

                <button
                  type="button"
                  className="boton boton-borde boton-compacto"
                  onClick={usarMiUbicacion}
                >
                  <Icono nombre="ubicacion" tamano={16} />
                  Mi ubicación
                </button>
              </div>

              <button
                type="submit"
                className="boton boton-primario boton-grande"
              >
                <Icono nombre="mas" tamano={20} />
                Registrar incidencia
              </button>
            </form>
          )}

          {/* ---------- CERCANAS ---------- */}
          {pestana === "cercanas" && (
            <div className="seccion">
              <div>
                <h2>Incidencias cercanas</h2>
                <p className="texto-suave">
                  Selecciona un punto en el mapa y elige el radio de
                  búsqueda.
                </p>
              </div>

              <div className="tarjeta-radio">
                <div className="radio-fila">
                  <label htmlFor="radio">Radio de búsqueda</label>
                  <strong>{radio} m</strong>
                </div>

                <input
                  id="radio"
                  type="range"
                  min="100"
                  max="10000"
                  step="100"
                  value={radio}
                  onChange={(e) => setRadio(Number(e.target.value))}
                />

                <button
                  type="button"
                  className="boton boton-primario"
                  onClick={buscarIncidenciasCercanas}
                  disabled={buscandoCercanas}
                >
                  <Icono nombre="radar" tamano={18} />
                  {buscandoCercanas ? "Buscando..." : "Buscar cercanas"}
                </button>

                {!ubicacion && (
                  <p className="texto-suave">
                    Aún no has marcado un punto en el mapa.
                  </p>
                )}
              </div>

              {incidenciasCercanas.length > 0 && (
                <div className="lista">
                  {incidenciasCercanas.map((incidencia) => (
                    <button
                      type="button"
                      className="fila-cercana"
                      key={incidencia.id}
                      onClick={() => verEnMapa(incidencia)}
                    >
                      <span
                        className="punto-estado"
                        style={{
                          background: ESTADOS[incidencia.estado]?.color
                        }}
                      />
                      <span className="fila-cercana-texto">
                        <strong>{incidencia.titulo}</strong>
                        <small>
                          {etiquetaCategoria(incidencia.categoria)} ·{" "}
                          {etiquetaEstado(incidencia.estado)}
                        </small>
                      </span>
                      <span className="distancia">
                        {incidencia.distancia_metros} m
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------- INCIDENCIAS ---------- */}
          {pestana === "incidencias" && (
            <div className="seccion">
              <div>
                <h2>Incidencias registradas</h2>
                <p className="texto-suave">
                  Mostrando {incidenciasFiltradas.length} de{" "}
                  {incidencias.length}
                </p>
              </div>

              <div className="chips">
                {resumen.map((item) => (
                  <button
                    key={item.codigo}
                    type="button"
                    className={`chip ${
                      filtroEstado === item.codigo ? "chip-activo" : ""
                    }`}
                    aria-pressed={filtroEstado === item.codigo}
                    onClick={() => setFiltroEstado(item.codigo)}
                  >
                    {item.etiqueta} {item.valor}
                  </button>
                ))}
              </div>

              <div className="grupo">
                <label htmlFor="filtro-categoria">Categoría</label>
                <select
                  id="filtro-categoria"
                  className="campo"
                  value={filtroCategoria}
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                >
                  <option value="TODAS">Todas</option>

                  {categoriasDisponibles.map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {etiquetaCategoria(categoria)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tarjeta-barras">
                <h3>Por categoría</h3>

                {Object.entries(categorias).map(([categoria, cantidad]) => (
                  <div className="barra-fila" key={categoria}>
                    <div className="barra-texto">
                      <span>{etiquetaCategoria(categoria)}</span>
                      <strong>{cantidad}</strong>
                    </div>
                    <div className="barra-fondo">
                      <div
                        className="barra-relleno"
                        style={{
                          width: `${(cantidad / maximoCategoria) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="lista">
                {incidenciasFiltradas.length === 0 && (
                  <p className="vacio">
                    No hay incidencias con estos filtros.
                  </p>
                )}

                {incidenciasFiltradas.map((incidencia) => (
                  <TarjetaIncidencia
                    key={incidencia.id}
                    incidencia={incidencia}
                    esAdministrador={rol === "ADMINISTRADOR"}
                    onVerEnMapa={verEnMapa}
                    onCambiarEstado={cambiarEstado}
                  />
                ))}
              </div>
            </div>
          )}
        </aside>

        <section className="mapa" aria-label="Mapa de incidencias">
          <button
            type="button"
            className="boton-panel"
            onClick={() => setPanelAbierto(!panelAbierto)}
            aria-label={panelAbierto ? "Ocultar panel" : "Mostrar panel"}
          >
            <Icono
              nombre={panelAbierto ? "izquierda" : "derecha"}
              tamano={22}
            />
          </button>

          <div className="mapa-resumen">
            {resumen.map((item) => (
              <button
                key={item.codigo}
                type="button"
                className="mapa-kpi"
                onClick={() => filtrarPorEstado(item.codigo)}
              >
                <strong
                  style={{
                    color:
                      item.codigo === "TODOS"
                        ? undefined
                        : ESTADOS[item.codigo].texto
                  }}
                >
                  {item.valor}
                </strong>
                <span>{item.etiqueta}</span>
              </button>
            ))}
          </div>

          <div className="leyenda">
            {Object.entries(ESTADOS).map(([codigo, datos]) => (
              <span key={codigo}>
                <i style={{ background: datos.color }} />
                {datos.etiqueta}
              </span>
            ))}
          </div>

          <MapContainer
            ref={mapaRef}
            center={CENTRO_MAPA}
            zoom={14}
            zoomControl={false}
            style={{
              height: "100%",
              width: "100%"
            }}
          >
            <ZoomControl position="topright" />

            <AjustarMapa panelAbierto={panelAbierto} />

            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <SelectorUbicacion setUbicacion={setUbicacion} />

            {ubicacion && (
              <>
                <Marker
                  position={[ubicacion.latitud, ubicacion.longitud]}
                  icon={iconoNuevaUbicacion}
                >
                  <Popup>Nueva ubicación seleccionada</Popup>
                </Marker>

                <Circle
                  center={[ubicacion.latitud, ubicacion.longitud]}
                  radius={radio}
                  pathOptions={{
                    color: "#1769E0",
                    fillColor: "#1769E0",
                    fillOpacity: 0.1,
                    weight: 2,
                    dashArray: "6 6"
                  }}
                />
              </>
            )}

            {incidenciasFiltradas
              .filter((incidencia) =>
                Number.isFinite(Number(incidencia.latitud)) &&
                Number.isFinite(Number(incidencia.longitud)) &&
                incidencia.latitud !== null && incidencia.longitud !== null &&
                incidencia.latitud !== "" && incidencia.longitud !== ""
              )
              .map((incidencia) => (
                <Marker
                  key={incidencia.id}
                  position={[Number(incidencia.latitud), Number(incidencia.longitud)]}
                  icon={crearIconoEstado(incidencia.estado)}
                >
                  <Popup>
                    <div className="popup-incidencia">
                      <div className="popup-cabecera">
                        <EtiquetaEstado estado={incidencia.estado} />
                        <span>#{incidencia.id}</span>
                      </div>

                      <h3>{incidencia.titulo}</h3>

                      <p>{incidencia.descripcion}</p>

                      <dl>
                        <dt>Categoría</dt>
                        <dd>{etiquetaCategoria(incidencia.categoria)}</dd>

                        <dt>Coordenadas</dt>
                        <dd>
                          {Number(incidencia.latitud).toFixed(6)},{" "}
                          {Number(incidencia.longitud).toFixed(6)}
                        </dd>
                      </dl>
                    </div>
                  </Popup>
                </Marker>
              ))}
          </MapContainer>
        </section>
      </main>
    </div>
  );
}

export default App;
