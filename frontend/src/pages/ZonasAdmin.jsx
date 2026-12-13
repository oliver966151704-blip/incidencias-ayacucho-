
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  useMap
} from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";

import "./ZonasAdmin.css";

const CENTRO_MAPA = [-13.1631, -74.2236];

function ControlDibujo({ modo, onGeometria 

}) {
  const mapa = useMap();
  const grupoRef = useRef(null);
  const callbackRef = useRef(onGeometria);

  useEffect(() => {
    callbackRef.current = onGeometria;
  }, [onGeometria]);

  useEffect(() => {
    const grupo = new L.FeatureGroup();
    grupoRef.current = grupo;
    mapa.addLayer(grupo);

    const control = new L.Control.Draw({
      position: "topleft",
      draw: {
        polygon: {
          allowIntersection: false,
          showArea: true,
          shapeOptions: {
            color: modo === "zona" ? "#2563eb" : "#16a34a",
            weight: 3,
            fillOpacity: 0.2
          }
        },
        rectangle: false,
        circle: false,
        circlemarker: false,
        marker: false,
        polyline: false
      },
      edit: {
        featureGroup: grupo,
        
        remove: true
      }
    });

    mapa.addControl(control);

    const alCrear = (evento) => {
      grupo.clearLayers();
      grupo.addLayer(evento.layer);

      callbackRef.current(evento.layer.toGeoJSON().geometry);
    };

    const alEditar = () => {
      const capas = grupo.getLayers();

      if (capas.length > 0) {
        callbackRef.current(capas[0].toGeoJSON().geometry);
      }
    };

    const alEliminar = () => {
      callbackRef.current(null);
    };

    mapa.on(L.Draw.Event.CREATED, alCrear);
    mapa.on(L.Draw.Event.EDITED, alEditar);
    mapa.on(L.Draw.Event.DELETED, alEliminar);

    return () => {
      mapa.off(L.Draw.Event.CREATED, alCrear);
      mapa.off(L.Draw.Event.EDITED, alEditar);
      mapa.off(L.Draw.Event.DELETED, alEliminar);
      mapa.removeControl(control);
      mapa.removeLayer(grupo);
    };
  }, [mapa, modo]);

  return null;
}

export default function ZonasAdmin({ token, apiUrl }) {
  const [zonas, setZonas] = useState([]);
  const [sectores, setSectores] = useState([]);
  const [modo, setModo] = useState("zona");
  const [zonaSeleccionada, setZonaSeleccionada] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [color, setColor] = useState("#2563eb");
  const [geometria, setGeometria] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [registroEditando, setRegistroEditando] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const cabeceras = {
        Authorization: `Bearer ${token}`
      };

      const [respuestaZonas, respuestaSectores] = await Promise.all([
        fetch(`${apiUrl}/zonas`, { headers: cabeceras }),
        fetch(`${apiUrl}/sectores`, { headers: cabeceras })
      ]);

      if (!respuestaZonas.ok || !respuestaSectores.ok) {
        throw new Error("No se pudieron cargar las zonas y sectores");
      }

      const datosZonas = await respuestaZonas.json();
      const datosSectores = await respuestaSectores.json();

      setZonas(datosZonas.zonas || []);
      setSectores(datosSectores.sectores || []);
    } catch (err) {
      setError(err.message || "Error al cargar los datos");
    } finally {
      setCargando(false);
    }
  }, [apiUrl, token]);

  const editarZona = (zona) => {
    setModo("zona");
    setRegistroEditando({ tipo: "zona", id: zona.id });
    setNombre(zona.nombre || "");
    setDescripcion(zona.descripcion || "");
    setColor(zona.color || "#2563eb");
    setGeometria(null);
    setMensaje("");
    setError("");
  };

  const editarSector = (sector) => {
    setModo("sector");
    setRegistroEditando({ tipo: "sector", id: sector.id });
    setNombre(sector.nombre || "");
    setDescripcion(sector.descripcion || "");
    setZonaSeleccionada(String(sector.zona_id));
    setGeometria(null);
    setMensaje("");
    setError("");
  };


  const cambiarEstado = async (tipo, registro) => {
    setError("");
    setMensaje("");

    const esZona = tipo === "zona";
    const estaActivo = esZona ? registro.activa : registro.activo;

    const endpoint = esZona
      ? `zonas/${registro.id}/estado`
      : `sectores/${registro.id}/estado`;

    const datos = esZona
      ? { activa: !estaActivo }
      : { activo: !estaActivo };

    try {
      const respuesta = await fetch(`${apiUrl}/${endpoint}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(datos)
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          typeof resultado.detail === "string"
            ? resultado.detail
            : "No se pudo cambiar el estado."
        );
      }

      setMensaje(
        resultado.mensaje ||
        `${esZona ? "Zona" : "Sector"} ${
          estaActivo ? "desactivado" : "activado"
        } correctamente.`
      );

      await cargarDatos();

    } catch (err) {
      setError(err.message || "Error al cambiar el estado.");
    }
  };


  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const limpiarFormulario = () => {
    setNombre("");
    setDescripcion("");
    setGeometria(null);
    setRegistroEditando(null);
    setMensaje("");
    setError("");
  };

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    limpiarFormulario();
  };


  const guardarRegistro = async (evento) => {
    evento.preventDefault();

    setError("");
    setMensaje("");

    const estaEditando = Boolean(registroEditando);

    if (!nombre.trim()) {
      setError("Ingresa el nombre de la zona o sector.");
      return;
    }

    // Al registrar es obligatorio dibujar el polígono.
    // Al editar conservamos el polígono existente.
    if (!estaEditando && !geometria) {
      setError("Primero dibuja el polígono en el mapa.");
      return;
    }

    if (modo === "sector" && !zonaSeleccionada) {
      setError("Selecciona la zona a la que pertenece el sector.");
      return;
    }
  
    const datos = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null
    };

    if (estaEditando) {
      // No enviar limite: conservamos la geometría existente.
      if (modo === "zona") {
        datos.color = color;
      } else {
        datos.zona_id = Number(zonaSeleccionada);
      }
    } else {
      datos.limite = geometria;

      if (modo === "zona") {
        datos.color = color;
      } else {
        datos.zona_id = Number(zonaSeleccionada);
      }
    }
  

    const tipoRegistro = modo === "zona" ? "zonas" : "sectores";

    const url = estaEditando
      ? `${apiUrl}/${tipoRegistro}/${registroEditando.id}`
      : `${apiUrl}/${tipoRegistro}`;

    setGuardando(true);

    try {
      const respuesta = await fetch(url, {
        method: estaEditando ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(datos)
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          typeof resultado.detail === "string"
            ? resultado.detail
            : "No se pudo guardar el registro."
        );
      }

      setMensaje(
        resultado.mensaje ||
        (estaEditando
          ? "Registro actualizado correctamente."
          : "Registro guardado correctamente.")
      );

      limpiarFormulario();
      await cargarDatos();

    } catch (err) {
      setError(err.message || "Error al guardar el registro.");
    } finally {
      setGuardando(false);
    }
  };


  const sectoresFiltrados = zonaSeleccionada
    ? sectores.filter(
        (sector) => sector.zona_id === Number(zonaSeleccionada)
      )
    : sectores;

  return (
    <div className="zonas-admin">
      <div className="zonas-encabezado">
        <div>
          <span className="zonas-etiqueta">GESTIÓN GEOGRÁFICA</span>
          <h1>Zonas y sectores</h1>
          <p>
            Delimita y administra las zonas territoriales de Jesús Nazareno.
          </p>
        </div>

        <button
          type="button"
          className="zonas-btn-actualizar"
          onClick={cargarDatos}
          disabled={cargando}
        >
          {cargando ? "Actualizando..." : "Actualizar datos"}
        </button>
      </div>

      <div className="zonas-estadisticas">
        <div className="zona-estadistica">
          <span>Zonas registradas</span>
          <strong>{zonas.length}</strong>
        </div>

        <div className="zona-estadistica">
          <span>Sectores registrados</span>
          <strong>{sectores.length}</strong>
        </div>

        <div className="zona-estadistica">
          <span>Zonas activas</span>
          <strong>{zonas.filter((zona) => zona.activa).length}</strong>
        </div>
      </div>

      <div className="zonas-contenido">
        <section className="zonas-panel-formulario">
          <h2>
            {registroEditando
              ? `Editar ${modo}`
              : "Registrar delimitación"}
          </h2>

          <div className="zonas-selector-modo">
            <button
              type="button"
              className={modo === "zona" ? "activo" : ""}
              onClick={() => cambiarModo("zona")}
            >
              Nueva zona
            </button>

            <button
              type="button"
              className={modo === "sector" ? "activo" : ""}
              onClick={() => cambiarModo("sector")}
            >
              Nuevo sector
            </button>
          </div>

          <form onSubmit={guardarRegistro}>
            <label htmlFor="nombre-zona">Nombre</label>
            <input
              id="nombre-zona"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={modo === "zona" ? "Ej. Zona Norte" : "Ej. Sector 1"}
              maxLength={120}
              required
            />

            <label htmlFor="descripcion-zona">Descripción</label>
            <textarea
              id="descripcion-zona"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Información adicional..."
              maxLength={1000}
              rows={3}
            />

            {modo === "zona" ? (
              <>
                <label htmlFor="color-zona">Color de la zona</label>
                <input
                  id="color-zona"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </>
            ) : (
              <>
                <label htmlFor="zona-padre">Zona a la que pertenece</label>
                <select
                  id="zona-padre"
                  value={zonaSeleccionada}
                  onChange={(e) => setZonaSeleccionada(e.target.value)}
                  required
                >
                  <option value="">Selecciona una zona</option>
                  {zonas.filter((zona) => zona.activa).map((zona) => (
                    <option key={zona.id} value={zona.id}>
                      {zona.nombre}
                    </option>
                  ))}
                </select>
              </>
            )}

            <div className="zonas-instruccion">
              <strong>Delimitación en el mapa</strong>
              <p>
                Utiliza la herramienta de polígono del mapa para dibujar el
                límite. Puedes editarlo antes de guardar.
              </p>
              <span>
                {geometria
                  ? "Polígono dibujado correctamente."
                  : "Todavía no has dibujado un polígono."}
              </span>
            </div>

            {error && <div className="zonas-mensaje error">{error}</div>}
            {mensaje && <div className="zonas-mensaje exito">{mensaje}</div>}

            <button
              type="submit"
              className="zonas-btn-guardar"
              disabled={guardando || cargando}
            >
              {guardando 
                ? "Guardando..."
                : registroEditando
                  ? "Actualizar registro"
                  : `Guardar ${modo}`}
            </button>

            <button
              type="button"
              className="zonas-btn-limpiar"
              onClick={limpiarFormulario}
            >
              {registroEditando ? "Cancelar edición" : "Limpiar formulario"}
            </button>
          </form>
        </section>

        <section className="zonas-panel-mapa">
          <div className="zonas-mapa-titulo">
            <h2>Mapa de delimitación</h2>
            <span>Jesús Nazareno, Ayacucho</span>
          </div>

          <MapContainer
            center={CENTRO_MAPA}
            zoom={14}
            scrollWheelZoom
            className="zonas-mapa"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ControlDibujo
              modo={modo}
              onGeometria={setGeometria}
            />
          </MapContainer>

          <p className="zonas-nota-mapa">
            Las delimitaciones deben corresponder a límites territoriales
            verificados. El centro del mapa es solo una referencia inicial.
          </p>
        </section>
      </div>


      <section className="zonas-listado">
        <h2>Zonas registradas</h2>

        {zonas.length === 0 ? (
          <p className="zonas-vacio">
            Todavía no hay zonas registradas.
          </p>
        ) : (
          <div className="zonas-tabla-contenedor">
            <table className="zonas-tabla">
              <thead>
                <tr>
                  <th>Zona</th>
                  <th>Descripción</th>
                  <th>Sectores</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {zonas.map((zona) => (
                  <tr key={zona.id}>
                    <td>
                      <span
                        className="zonas-color"
                        style={{ backgroundColor: zona.color }}
                      />
                      {zona.nombre}
                    </td>

                    <td>{zona.descripcion || "Sin descripción"}</td>

                    <td>
                      {sectores.filter(
                        (sector) => sector.zona_id === zona.id
                      ).length}
                    </td>

                    <td>
                      <span
                        className={`zonas-estado ${
                          zona.activa ? "activa" : "inactiva"
                        }`}
                      >
                        {zona.activa ? "Activa" : "Inactiva"}
                      </span>
                    </td>

                    <td>
                      <div className="zonas-acciones">
                        <button
                          type="button"
                          className="zonas-btn-editar"
                          onClick={() => editarZona(zona)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={
                            zona.activa
                              ? "zonas-btn-desactivar"
                              : "zonas-btn-activar"
                          }
                          onClick={() => cambiarEstado("zona", zona)}
                        >
                          {zona.activa ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>


      <section className="zonas-listado">
        <h2>Sectores registrados</h2>

        {sectoresFiltrados.length === 0 ? (
          <p className="zonas-vacio">
            Todavía no hay sectores registrados.
          </p>
        ) : (
          <div className="zonas-tabla-contenedor">
            <table className="zonas-tabla">
              <thead>
                <tr>
                  <th>Sector</th>
                  <th>Zona</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {sectoresFiltrados.map((sector) => (
                  <tr key={sector.id}>
                    <td>{sector.nombre}</td>

                    <td>
                      {zonas.find(
                        (zona) => zona.id === sector.zona_id
                      )?.nombre || "Sin zona"}
                    </td>

                    <td>
                      {sector.descripcion || "Sin descripción"}
                    </td>

                    <td>
                      <span
                        className={`zonas-estado ${
                          sector.activo ? "activa" : "inactiva"
                        }`}
                      >
                        {sector.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    <td>
                      <div className="zonas-acciones">
                        <button
                          type="button"
                          className="zonas-btn-editar"
                          onClick={() => editarSector(sector)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={
                            sector.activo
                              ? "zonas-btn-desactivar"
                              : "zonas-btn-activar"
                          }
                          onClick={() =>
                            cambiarEstado("sector", sector)
                          }
                        >
                          {sector.activo ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
