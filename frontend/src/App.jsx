import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMapEvents,
  useMap
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

import "./App.css";


// Configuración de iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

const crearIconoEstado = (estado) => {

  let color = "#1976d2";

  if (estado === "EN_PROCESO") {
    color = "#f57c00";
  }

  if (estado === "RESUELTA") {
    color = "#2e7d32";
  }

  return L.divIcon({
    className: "marcador-estado",
    html: `
      <div
        style="
          width: 22px;
          height: 22px;
          background: ${color};
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        "
      ></div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11]
  });
};

const API_USUARIOS =
  import.meta.env.VITE_API_USUARIOS || "http://localhost:8000";

const API_INCIDENCIAS =
  import.meta.env.VITE_API_INCIDENCIAS || "http://localhost:8001";

  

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

function App() {

  

  const [rol, setRol] = useState(
    localStorage.getItem("rol") || ""
  )

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");

  const [incidencias, setIncidencias] = useState([]);

  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");

  const totalIncidencias = incidencias.length;

  const registradas = incidencias.filter(
    (i) => i.estado === "REGISTRADA"
  ).length;

  const enProceso = incidencias.filter(
    (i) => i.estado === "EN_PROCESO"
  ).length;

  const resueltas = incidencias.filter(
    (i) => i.estado === "RESUELTA"
  ).length;
  
  const categorias = {};

  const categoriasDisponibles = [
    ...new Set(
      incidencias.map(
        (incidencia) => incidencia.categoria
      )
    ) 
  ];

  const incidenciasFiltradas = incidencias.filter(
    (incidencia) => {

      const coincideEstado =
        filtroEstado === "TODOS" ||
        incidencia.estado === filtroEstado;

      const coincideCategoria =
        filtroCategoria === "TODAS" ||
        incidencia.categoria === filtroCategoria;

      return coincideEstado && coincideCategoria;
    }
  );

  incidencias.forEach((incidencia) => {
    const categoria = incidencia.categoria || "SIN CATEGORÍA";

    categorias[categoria] =
      (categorias[categoria] || 0) + 1;
  });

  const [ubicacion, setUbicacion] = useState(null);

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
  

  // Obtener incidencias
  const cargarIncidencias = () => {

    fetch(`${API_INCIDENCIAS}/incidencias`)
      .then(response => response.json())
      .then(data => {
        setIncidencias(data.incidencias || []);
      })
      .catch(error => {
        console.error(
          "Error al obtener incidencias:",
          error
        );
      });

  };


  useEffect(() => {

    cargarIncidencias();

  }, []);


  // Login
  const iniciarSesion = async (e) => {

    e.preventDefault();

    setMensaje("Iniciando sesión...");

    try {

      const datosLogin = new URLSearchParams();

      datosLogin.append("username", correo);
      datosLogin.append("password", password);

      const response = await fetch(
        `${API_USUARIOS}/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/x-www-form-urlencoded"
          },

          body: datosLogin
        }
      );

      const data = await response.json();

      if (!response.ok) {

       let mensajeError = "Error al iniciar sesión";

       if (Array.isArray(data.detail)) {

          mensajeError = data.detail
            .map(error => error.msg)
            .join(", ");

        } else if (typeof data.detail === "string") {

          mensajeError = data.detail;
        }

        setMensaje(mensajeError);

        return;
      }

      localStorage.setItem(
        "token",
        data.access_token
      );

      // Obtener el rol desde el JWT
      const payload = JSON.parse(
      atob(data.access_token.split(".")[1])
      )

      localStorage.setItem("rol", payload.rol)

      setRol(payload.rol);

      setToken(data.access_token);

      setMensaje("Sesión iniciada correctamente");

    } catch (error) {

      console.error(error);

      setMensaje(
        "No se pudo conectar con el servidor"
      );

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

    setFoto(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
    setMensaje("");
  };

  // Registrar incidencia
  const registrarIncidencia = async (e) => {

    e.preventDefault();

    if (!ubicacion) {

      setMensaje(
        "Primero haz clic en el mapa para seleccionar la ubicación"
      );

      return;
    }

    if (!foto) {
      setMensaje(
        "Debes tomar o seleccionar una fotografía del problema"
      );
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

      const response = await fetch(
        `${API_INCIDENCIAS}/incidencias`,
        {
          method: "POST",

          headers: {
            
            "Authorization": `Bearer ${token}`
          },

          body: datos
        }
      );

      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 401) {
          
          cerrarSesion();
          setMensaje(
            "La sesión expiró. Inicia sesión nuevamente."
          );

          return;
        }

        setMensaje(
          data.detail ||
          "No se pudo registrar la incidencia"
        );

        return;
      }
      
      setMensaje(
        "Incidencia registrada correctamente"
      );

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

      setMensaje(
        "Error de conexión con el servidor"
      );
      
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
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            estado: nuevoEstado
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMensaje(
          data.detail || "No se pudo actualizar el estado"
        );
        return;
      }

      setMensaje(
        `Incidencia #${id} actualizada a ${nuevoEstado}`
      );

      cargarIncidencias();

    } catch (error) {
      console.error(error);

      setMensaje(
        "Error de conexión con el servidor"
      );
    }
  };

  // buscar incidencias cercanas
  const buscarIncidenciasCercanas = async () => {

   if (!ubicacion) {

     setMensaje(
       "Primero selecciona una ubicación en el mapa"
      );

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
         data.detail ||
         "No se pudieron obtener las incidencias cercanas"
        );

        return;
      }

      setIncidenciasCercanas(
       data.incidencias || []
      );

      setMensaje(
       `Se encontraron ${data.total} incidencias cercanas`
      );

    } catch (error) {

      console.error(error);

      setMensaje(
       "Error al buscar incidencias cercanas"
      );

    } finally {

     setBuscandoCercanas(false);

    }
  };

  // Pantalla de login
  if (!token) {

    return (

      <div className="login-container">

        <div className="login-card">

          <h1>
            Incidencias Ciudadanas
          </h1>

          <p>
            Sistema geolocalizado - Ayacucho
          </p>


          <form onSubmit={iniciarSesion}>

            <label>
              Correo
            </label>

            <input
              type="email"
              value={correo}
              onChange={(e) =>
                setCorreo(e.target.value)
              }
              placeholder="correo@example.com"
              required
            />


            <label>
              Contraseña
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Contraseña"
              required
            />


            <button type="submit">
              Iniciar sesión
            </button>

          </form>


          {mensaje && (
            <p className="mensaje">
              {mensaje}
            </p>
          )}

        </div>

      </div>

    );

  }


  // Aplicación principal
  return (

    <div className="app">

      <header className="header">

        <div>

          <h1>
            Sistema de Incidencias Ciudadanas
          </h1>

          <p>
            Gestión geolocalizada de incidencias - Ayacucho
          </p>

        </div>


        <button
          className="logout"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>

      </header>
      
      <main
        className={`contenido ${
          panelAbierto 
            ? "panel-abierto" 
            : "panel-cerrado"
        }`}
      >


        <aside className="panel">


          <h2>
            Registrar incidencia
          </h2>


          <form onSubmit={registrarIncidencia}>


            <label>
              Título
            </label>

            <input
              name="titulo"
              value={formulario.titulo}
              onChange={cambiarCampo}
              placeholder="Ej. Poste dañado"
              required
            />


            <label>
              Descripción
            </label>

            <textarea
              name="descripcion"
              value={formulario.descripcion}
              onChange={cambiarCampo}
              placeholder="Describe la incidencia"
              autoComplete="off"
              required
            />


            <label>
              Categoría
            </label>

            <select
              name="categoria"
              value={formulario.categoria}
              onChange={cambiarCampo}
              required
            >

              <option value="">
                Seleccionar
              </option>

              <option value="TRANSITO">
                Tránsito
              </option>

              <option value="PISTA">
                Pista
              </option>

              <option value="SEGURIDAD">
                Seguridad
              </option>

              <option value="ALUMBRADO">
                Alumbrado público
              </option>

              <option value="LIMPIEZA">
                Limpieza
              </option>

              <option value="POSTE">
                Poste
              </option>

              <option value="OTROS">
                Otros
              </option>

            </select>

            <div className="evidencia-foto">

              <label>
               📷 Evidencia fotográfica
              </label>

              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={seleccionarFoto}
              />

              {vistaPrevia && (
                <div className="vista-previa-foto">
                  <p>Vista previa:</p>

                  <img
                    src={vistaPrevia}
                    alt="Vista previa de la incidencia"
                  />
                </div>
             )}

            </div>


            <div className="ubicacion">

              <strong>
                Ubicación seleccionada
              </strong>

              {ubicacion ? (

                <>
                  <span>
                    Latitud: {ubicacion.latitud.toFixed(6)}
                  </span>

                  <span>
                    Longitud: {ubicacion.longitud.toFixed(6)}
                  </span>
                </>

              ) : (

                <span>
                  Haz clic en el mapa
                </span>

              )}

            </div>

            <div className="cercanas">

              <h3>
                Buscar incidencias cercanas
              </h3>

              <label>
                Radio en metros
              </label>

              <input
                type="number"
                min="100"
                max="10000"
                value={radio}
                onChange={(e) =>
                  setRadio(Number(e.target.value))
                }
              />

              <button
                type="button"
                onClick={buscarIncidenciasCercanas}
                disabled={buscandoCercanas}
              >
                {buscandoCercanas
                  ? "Buscando..."
                  : "Buscar cercanas"}
              </button>

            </div>


            <button
              className="registrar"
              type="submit"
            >
              Registrar incidencia
            </button>


          </form>


          {mensaje && (

            <div className="mensaje">
              {mensaje}
            </div>

          )}


          <hr />

          {/* PANEL DE ESTADÍSTICAS */}
          <div className="panel-estadisticas">

            <h2>Resumen de incidencias</h2>

            <div className="estadisticas-grid">

              <div className="estadistica">
                <strong>{totalIncidencias}</strong>
                <span>Total</span>
              </div>

              <div className="estadistica">
                <strong>{registradas}</strong>
                <span>Registradas</span>
              </div>

              <div className="estadistica">
                <strong>{enProceso}</strong>
                <span>En proceso</span>
              </div>

              <div className="estadistica">
                <strong>{resueltas}</strong>
                <span>Resueltas</span>
              </div>

            </div>

          </div>
          
          {/* PANEL DE CATEGORÍAS */}
          <div className="panel-categorias">

            <h3>Incidencias por categoría</h3>

            {Object.entries(categorias).map(
              ([categoria, cantidad]) => (
                <div
                  className="fila-categoria"
                  key={categoria}
                >
                  <span>{categoria}</span>
                  <strong>{cantidad}</strong>
                </div>
              )
            )}

          </div>

          <div className="panel-filtros">

            <h3>
              Filtrar incidencias
            </h3>

            <label>
             Estado
            </label>

            <select
              value={filtroEstado}
              onChange={(e) =>
                setFiltroEstado(e.target.value)
              }
            >
              <option value="TODOS">
                Todos
              </option>

              <option value="REGISTRADA">
                Registradas
              </option>

              <option value="EN_PROCESO">
                En proceso
              </option>

              <option value="RESUELTA">
                Resueltas
              </option>
            </select>


            <label>
              Categoría
            </label>

            <select
              value={filtroCategoria}
              onChange={(e) =>
               setFiltroCategoria(e.target.value)
              }
            >
              <option value="TODAS">
               Todas
              </option>

              {categoriasDisponibles.map(
                (categoria) => (
                  <option
                   key={categoria}
                   value={categoria}
                  >
                   {categoria}
                  </option>
                )
              )}

            </select>

          </div>

          {/* LISTADO DE INCIDENCIAS */}
          <h2>
            Incidencias registradas
          </h2>

          <p>
            Mostrando: {incidenciasFiltradas.length} de {incidencias.length}
          </p>


         {incidenciasFiltradas.map((incidencia) => (

           <div
             className="incidencia"
             key={incidencia.id}
            >

             <strong>
               {incidencia.id} - {incidencia.titulo}
             </strong>

             <span>
               Categoría: {incidencia.categoria}
             </span>

             <span>
               Estado actual: <strong>{incidencia.estado}</strong>
             </span>

             {incidencia.foto_url && (
               <img
                 src={`${API_INCIDENCIAS}${incidencia.foto_url}`}
                 alt={`Evidencia de ${incidencia.titulo}`}
                 className="foto-incidencia"
                />
             )}


             {/* SELECT PARA CAMBIAR ESTADO(SOLO ADMINISTRADOR) */}
             {rol === "ADMINISTRADOR" && (

               <select
                 value={incidencia.estado}
                 onChange={(e) =>
                   cambiarEstado(
                     incidencia.id,
                     e.target.value
                    )
                  }
                >
                  <option value="REGISTRADA">
                    REGISTRADA
                  </option>

                  <option value="EN_PROCESO">
                    EN_PROCESO
                  </option>

                  <option value="RESUELTA">
                    RESUELTA
                  </option>
                </select>
              )}
            </div>

          ))}
          
          {/* NUEVO: RESULTADOS CERCANOS */}

          {incidenciasCercanas.length > 0 && (
          
            <div className="resultados-cercanos">

              <h3> 
                Incidencias cercanas
              </h3>

              {incidenciasCercanas.map((incidencia) => (

                <div
                  className="incidencia cercana"
                  key={incidencia.id}
                >

                  <strong>
                    {incidencia.titulo}
                  </strong>

                  <span>
                    Categoría: {incidencia.categoria}
                  </span>

                  <span>
                    Estado: {incidencia.estado}
                  </span>

                  <span>
                    Distancia:{" "}
                    {incidencia.distancia_metros} m
                  </span>

                </div>

              ))}

            </div>

          )}

        </aside>

        <button
          type="button"
          className="boton-panel"
          onClick={() => 
            setPanelAbierto(!panelAbierto)
          }
          aria-label={
            panelAbierto
              ? "Ocultar panel"
              : "Mostrar panel"
          }
        >
          {panelAbierto ? "‹" : "›"}
        </button>


        <section className="mapa">

          <MapContainer
            center={[-13.1631, -74.2236]}
            zoom={14}
            style={{
              height: "100%",
              width: "100%"
            }}
          >

            <AjustarMapa
              panelAbierto={panelAbierto}
            />

            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <SelectorUbicacion
              setUbicacion={setUbicacion}
            />


            {ubicacion && (
              <>

                <Marker
                  position={[
                    ubicacion.latitud,
                    ubicacion.longitud
                  ]}
                >
                  <Popup>
                  Nueva ubicación seleccionada
                  </Popup>
                </Marker>

                <Circle
                  center={[
                    ubicacion.latitud,
                    ubicacion.longitud
                  ]}
                  
                  radius={radio}
                  pathOptions={{
                    color: "#1976d2",
                    fillColor: "#1976d2",
                    fillOpacity: 0.15,
                    weight: 3
                  }}
                />
              </>
            )}
            
            {incidenciasFiltradas
              .filter(
                incidencia =>
                  incidencia.latitud !== 0 &&
                  incidencia.longitud !== 0
              )
              .map((incidencia) => (

           
                <Marker
                  key={incidencia.id}
                  position={[
                    incidencia.latitud,
                    incidencia.longitud
                  ]}
                  icon={crearIconoEstado(incidencia.estado)}
                >

                  <Popup>

                    <h3>
                      #{incidencia.id} - {incidencia.titulo}
                    </h3>

                    <p>
                      {incidencia.descripcion}
                    </p>

                    <p>
                      <strong>
                        Categoría:
                      </strong>{" "}
                      {incidencia.categoria}
                    </p>

                    <p>
                      <strong>
                        Estado:
                      </strong>{" "}
                      {incidencia.estado}
                    </p>

                    <p>
                      <strong>
                        Coordenadas:
                      </strong>
                      <br />

                      {incidencia.latitud.toFixed(6)},
                      {" "}
                      {incidencia.longitud}

                    </p>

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