
import { useCallback, useEffect, useState } from "react";
import "./AsignacionesAdmin.css";

function AsignacionesAdmin({ token, apiUrl }) {
  const [asignaciones, setAsignaciones] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [incidencias, setIncidencias] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const [historial, setHistorial] = useState([]);
  const [asignacionHistorial, setAsignacionHistorial] = useState(null);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  const [formulario, setFormulario] = useState({
    incidencia_id: "",
    equipo_id: "",
    responsable_id: "",
    prioridad: "MEDIA",
    fecha_limite: ""
  });

  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [resAsignaciones, resEquipos, resIncidencias] =
        await Promise.all([
          fetch(`${apiUrl}/asignaciones`, { headers }),
          fetch(`${apiUrl}/equipos`, { headers }),
          fetch(`${apiUrl}/incidencias`)
        ]);

      const dataAsignaciones = await resAsignaciones.json();
      const dataEquipos = await resEquipos.json();
      const dataIncidencias = await resIncidencias.json();

      if (!resAsignaciones.ok) {
        throw new Error(
          dataAsignaciones.detail || "No se pudieron cargar las asignaciones"
        );
      }

      if (!resEquipos.ok) {
        throw new Error(
          dataEquipos.detail || "No se pudieron cargar los equipos"
        );
      }

      if (!resIncidencias.ok) {
        throw new Error(
          dataIncidencias.detail || "No se pudieron cargar las incidencias"
        );
      }

      setAsignaciones(dataAsignaciones.asignaciones || []);
      setEquipos(
        (dataEquipos.equipos || []).filter((equipo) => equipo.activo)
      );
      setIncidencias(dataIncidencias.incidencias || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const cambiarCampo = (e) => {
    setFormulario((anterior) => ({
      ...anterior,
      [e.target.name]: e.target.value
    }));
  };

  const registrarAsignacion = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (!formulario.incidencia_id || !formulario.equipo_id) {
      setError("Selecciona una incidencia y un equipo.");
      return;
    }

    if (!formulario.responsable_id || Number(formulario.responsable_id) < 1) {
      setError("Ingresa el ID del responsable.");
      return;
    }

    setGuardando(true);

    try {
      const cuerpo = {
        incidencia_id: Number(formulario.incidencia_id),
        equipo_id: Number(formulario.equipo_id),
        responsable_id: Number(formulario.responsable_id),
        prioridad: formulario.prioridad,
        fecha_limite: formulario.fecha_limite
          ? new Date(formulario.fecha_limite).toISOString()
          : null
      };

      const response = await fetch(`${apiUrl}/asignaciones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(cuerpo)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "No se pudo crear la asignación");
      }

      setMensaje("Asignación creada correctamente.");

      setFormulario({
        incidencia_id: "",
        equipo_id: "",
        responsable_id: "",
        prioridad: "MEDIA",
        fecha_limite: ""
      });

      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstadoAsignacion = async (id, estado) => {
    setMensaje("");
    setError("");

    const observacion = window.prompt(
      "Escribe una observación para el historial:"
    );

    if (observacion === null) return;

    try {
      const response = await fetch(
        `${apiUrl}/asignaciones/${id}/estado`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            estado,
            observacion
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "No se pudo actualizar el estado");
      }

      setMensaje("Estado de la asignación actualizado correctamente.");
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const consultarHistorial = async (asignacion) => {
    setAsignacionHistorial(asignacion);
    setHistorial([]);
    setCargandoHistorial(true);
    setError("");

    try {
      const response = await fetch(
        `${apiUrl}/asignaciones/${asignacion.id}/historial`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "No se pudo consultar el historial");
      }

      setHistorial(data.historial || []);
    } catch (err) {
      setError(err.message);
      setAsignacionHistorial(null);
    } finally {
      setCargandoHistorial(false);
    }
  };

  const pendientes = asignaciones.filter(
    (a) => a.estado === "PENDIENTE"
  ).length;

  const enAtencion = asignaciones.filter(
    (a) => a.estado === "EN_ATENCION"
  ).length;

  const finalizadas = asignaciones.filter(
    (a) => a.estado === "FINALIZADA"
  ).length;

  const asignacionesFiltradas = asignaciones.filter(
    (a) => filtroEstado === "TODOS" || a.estado === filtroEstado
  );

  const nombreIncidencia = (id) => {
    const incidencia = incidencias.find((i) => i.id === id);
    return incidencia
      ? `#${incidencia.id} - ${incidencia.titulo}`
      : `Incidencia #${id}`;
  };

  const nombreEquipo = (id) => {
    const equipo = equipos.find((e) => e.id === id);
    return equipo ? equipo.nombre : `Equipo #${id}`;
  };

  const formatoFecha = (fecha) => {
    if (!fecha) return "Sin fecha límite";

    return new Date(fecha).toLocaleString("es-PE", {
      dateStyle: "short",
      timeStyle: "short"
    });
  };

  return (
    <div className="asignaciones-admin">
      <div className="asignaciones-titulo">
        <div>
          <span className="asignaciones-etiqueta">GESTIÓN MUNICIPAL</span>
          <h1>Gestión de asignaciones</h1>
          <p>
            Distribución y seguimiento de incidencias entre los equipos
            municipales de atención.
          </p>
        </div>

        <button
          type="button"
          className="asignaciones-recargar"
          onClick={cargarDatos}
          disabled={cargando}
        >
          ↻ Actualizar
        </button>
      </div>

      {error && <div className="asignaciones-alerta error">{error}</div>}
      {mensaje && (
        <div className="asignaciones-alerta exitoso">{mensaje}</div>
      )}

      <div className="asignaciones-estadisticas">
        <article className="asignacion-kpi">
          <span>Total de asignaciones</span>
          <strong>{asignaciones.length}</strong>
        </article>

        <article className="asignacion-kpi">
          <span>Pendientes</span>
          <strong className="asignacion-naranja">{pendientes}</strong>
        </article>

        <article className="asignacion-kpi">
          <span>En atención</span>
          <strong className="asignacion-azul">{enAtencion}</strong>
        </article>

        <article className="asignacion-kpi">
          <span>Finalizadas</span>
          <strong className="asignacion-verde">{finalizadas}</strong>
        </article>
      </div>

      <div className="asignaciones-contenido">
        <section className="asignaciones-formulario">
          <h2>Nueva asignación</h2>
          <p>Selecciona la incidencia y el equipo que se encargará de atenderla.</p>

          <form onSubmit={registrarAsignacion}>
            <div className="asignaciones-campo">
              <label htmlFor="incidencia-asignacion">Incidencia</label>
              <select
                id="incidencia-asignacion"
                name="incidencia_id"
                value={formulario.incidencia_id}
                onChange={cambiarCampo}
                required
              >
                <option value="">Seleccionar incidencia</option>
                {incidencias
                  .filter((i) => i.estado !== "RESUELTA")
                  .map((incidencia) => (
                    <option key={incidencia.id} value={incidencia.id}>
                      #{incidencia.id} - {incidencia.titulo}
                    </option>
                  ))}
              </select>
            </div>

            <div className="asignaciones-campo">
              <label htmlFor="equipo-asignacion">Equipo de atención</label>
              <select
                id="equipo-asignacion"
                name="equipo_id"
                value={formulario.equipo_id}
                onChange={cambiarCampo}
                required
              >
                <option value="">Seleccionar equipo</option>
                {equipos.map((equipo) => (
                  <option key={equipo.id} value={equipo.id}>
                    {equipo.nombre} - {equipo.especialidad}
                  </option>
                ))}
              </select>
            </div>

            <div className="asignaciones-campo">
              <label htmlFor="responsable-asignacion">ID del responsable</label>
              <input
                id="responsable-asignacion"
                name="responsable_id"
                type="number"
                min="1"
                value={formulario.responsable_id}
                onChange={cambiarCampo}
                placeholder="Ej. 1"
                required
              />
            </div>

            <div className="asignaciones-campo">
              <label htmlFor="prioridad-asignacion">Prioridad</label>
              <select
                id="prioridad-asignacion"
                name="prioridad"
                value={formulario.prioridad}
                onChange={cambiarCampo}
              >
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
                <option value="CRITICA">Crítica</option>
              </select>
            </div>

            <div className="asignaciones-campo">
              <label htmlFor="fecha-limite">Fecha límite (opcional)</label>
              <input
                id="fecha-limite"
                name="fecha_limite"
                type="datetime-local"
                value={formulario.fecha_limite}
                onChange={cambiarCampo}
              />
            </div>

            <button
              type="submit"
              className="asignaciones-guardar"
              disabled={guardando || equipos.length === 0}
            >
              {guardando ? "Guardando..." : "+ Crear asignación"}
            </button>

            {equipos.length === 0 && (
              <p className="asignaciones-nota">
                Primero debes registrar un equipo activo.
              </p>
            )}
          </form>
        </section>

        <section className="asignaciones-listado">
          <div className="asignaciones-listado-cabecera">
            <div>
              <h2>Asignaciones registradas</h2>
              <p>{asignacionesFiltradas.length} registros encontrados</p>
            </div>

            <select
              aria-label="Filtrar asignaciones por estado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="TODOS">Todos los estados</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="EN_ATENCION">En atención</option>
              <option value="FINALIZADA">Finalizadas</option>
            </select>
          </div>

          {cargando ? (
            <p className="asignaciones-vacio">Cargando asignaciones...</p>
          ) : asignacionesFiltradas.length === 0 ? (
            <p className="asignaciones-vacio">
              No hay asignaciones para mostrar.
            </p>
          ) : (
            <div className="asignaciones-tabla-contenedor">
              <table className="asignaciones-tabla">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Incidencia</th>
                    <th>Equipo</th>
                    <th>Responsable</th>
                    <th>Prioridad</th>
                    <th>Estado</th>
                    <th>Fecha límite</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {asignacionesFiltradas.map((asignacion) => (
                    <tr key={asignacion.id}>
                      <td>#{asignacion.id}</td>
                      <td>{nombreIncidencia(asignacion.incidencia_id)}</td>
                      <td>{nombreEquipo(asignacion.equipo_id)}</td>
                      <td>Usuario #{asignacion.responsable_id}</td>
                      <td>
                        <span
                          className={`asignacion-prioridad ${asignacion.prioridad?.toLowerCase()}`}
                        >
                          {asignacion.prioridad}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`asignacion-estado ${asignacion.estado?.toLowerCase()}`}
                        >
                          {asignacion.estado?.replace("_", " ")}
                        </span>
                      </td>
                      <td>{formatoFecha(asignacion.fecha_limite)}</td>
                      <td>
                        <div className="asignaciones-acciones">
                          {asignacion.estado === "PENDIENTE" && (
                            <button
                              type="button"
                              onClick={() =>
                                cambiarEstadoAsignacion(
                                  asignacion.id,
                                  "EN_ATENCION"
                                )
                              }
                            >
                              Iniciar
                            </button>
                          )}

                          {asignacion.estado === "EN_ATENCION" && (
                            <button
                              type="button"
                              className="finalizar"
                              onClick={() =>
                                cambiarEstadoAsignacion(
                                  asignacion.id,
                                  "FINALIZADA"
                                )
                              }
                            >
                              Finalizar
                            </button>
                          )}

                          <button
                            type="button"
                            className="historial"
                            onClick={() => consultarHistorial(asignacion)}
                          >
                            Historial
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

      {asignacionHistorial && (
        <div className="asignaciones-modal-fondo">
          <section className="asignaciones-modal">
            <div className="asignaciones-modal-cabecera">
              <div>
                <h2>Historial de atención</h2>
                <p>Asignación #{asignacionHistorial.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setAsignacionHistorial(null)}
                aria-label="Cerrar historial"
              >
                ×
              </button>
            </div>

            {cargandoHistorial ? (
              <p>Cargando historial...</p>
            ) : historial.length === 0 ? (
              <p>No hay movimientos registrados.</p>
            ) : (
              <div className="asignaciones-historial">
                {historial.map((item) => (
                  <article key={item.id}>
                    <strong>{item.accion.replaceAll("_", " ")}</strong>
                    <p>{item.observacion || "Sin observaciones"}</p>
                    <small>
                      Usuario #{item.usuario_id} · {formatoFecha(item.fecha)}
                    </small>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default AsignacionesAdmin;
