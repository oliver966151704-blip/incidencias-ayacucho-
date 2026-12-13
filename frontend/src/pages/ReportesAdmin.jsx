
import { useCallback, useEffect, useState } from "react";
import "./ReportesAdmin.css";

function ReportesAdmin({ token, apiUrl }) {
  const [incidencias, setIncidencias] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [asignaciones, setAsignaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarReportes = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [rIncidencias, rEquipos, rAsignaciones] =
        await Promise.all([
          fetch(`${apiUrl}/incidencias`, { headers }),
          fetch(`${apiUrl}/equipos`, { headers }),
          fetch(`${apiUrl}/asignaciones`, { headers })
        ]);

      const dIncidencias = await rIncidencias.json();
      const dEquipos = await rEquipos.json();
      const dAsignaciones = await rAsignaciones.json();

      if (!rIncidencias.ok) {
        throw new Error(dIncidencias.detail || "Error al cargar incidencias");
      }

      if (!rEquipos.ok) {
        throw new Error(dEquipos.detail || "Error al cargar equipos");
      }

      if (!rAsignaciones.ok) {
        throw new Error(dAsignaciones.detail || "Error al cargar asignaciones");
      }

      setIncidencias(dIncidencias.incidencias || []);
      setEquipos(dEquipos.equipos || []);
      setAsignaciones(dAsignaciones.asignaciones || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    cargarReportes();
  }, [cargarReportes]);

  const contar = (lista, campo, valor) =>
    lista.filter((item) => item[campo] === valor).length;

  const total = incidencias.length;
  const registradas = contar(incidencias, "estado", "REGISTRADA");
  const enProceso = contar(incidencias, "estado", "EN_PROCESO");
  const resueltas = contar(incidencias, "estado", "RESUELTA");

  const disponibles = equipos.filter(
    (e) => e.activo && e.estado === "DISPONIBLE"
  ).length;

  const inactivos = equipos.filter((e) => !e.activo).length;

  const pendientes = contar(asignaciones, "estado", "PENDIENTE");
  const enAtencion = contar(asignaciones, "estado", "EN_ATENCION");
  const finalizadas = contar(asignaciones, "estado", "FINALIZADA");

  const porcentajeResueltas = total
    ? Math.round((resueltas / total) * 100)
    : 0;

  const categorias = incidencias.reduce((resultado, incidencia) => {
    const nombre = incidencia.categoria || "Sin categoría";
    resultado[nombre] = (resultado[nombre] || 0) + 1;
    return resultado;
  }, {});

  const coloresEstado = [
    { nombre: "Registradas", valor: registradas, clase: "registradas" },
    { nombre: "En proceso", valor: enProceso, clase: "proceso" },
    { nombre: "Resueltas", valor: resueltas, clase: "resueltas" }
  ];

  const coloresAsignaciones = [
    { nombre: "Pendientes", valor: pendientes, clase: "pendientes" },
    { nombre: "En atención", valor: enAtencion, clase: "proceso" },
    { nombre: "Finalizadas", valor: finalizadas, clase: "resueltas" }
  ];

  return (
    <div className="reportes-admin">
      <div className="reportes-encabezado">
        <div>
          <span className="reportes-etiqueta">ANÁLISIS MUNICIPAL</span>
          <h1>Reportes y estadísticas</h1>
          <p>
            Resumen del comportamiento de las incidencias y la atención
            municipal.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarReportes}
          disabled={cargando}
          className="reportes-actualizar"
        >
          ↻ Actualizar datos
        </button>
      </div>

      {error && (
        <div className="reportes-alerta">{error}</div>
      )}

      {cargando ? (
        <div className="reportes-cargando">
          Cargando estadísticas del sistema...
        </div>
      ) : (
        <>
          <div className="reportes-kpis">
            <article>
              <span>Total de incidencias</span>
              <strong>{total}</strong>
            </article>

            <article>
              <span>Equipos registrados</span>
              <strong>{equipos.length}</strong>
            </article>

            <article>
              <span>Total de asignaciones</span>
              <strong>{asignaciones.length}</strong>
            </article>

            <article>
              <span>Incidencias resueltas</span>
              <strong className="reporte-verde">{porcentajeResueltas}%</strong>
            </article>
          </div>

          <div className="reportes-grid">
            <section className="reporte-panel">
              <h2>Incidencias por estado</h2>
              <p>Distribución de los reportes ciudadanos.</p>

              {coloresEstado.map((item) => (
                <div className="reporte-barra-item" key={item.nombre}>
                  <div className="reporte-barra-info">
                    <span>{item.nombre}</span>
                    <strong>{item.valor}</strong>
                  </div>
                  <div className="reporte-barra-fondo">
                    <div
                      className={`reporte-barra ${item.clase}`}
                      style={{
                        width: `${total ? (item.valor / total) * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>

            <section className="reporte-panel">
              <h2>Estado de las asignaciones</h2>
              <p>Seguimiento de los equipos municipales.</p>

              {coloresAsignaciones.map((item) => (
                <div className="reporte-barra-item" key={item.nombre}>
                  <div className="reporte-barra-info">
                    <span>{item.nombre}</span>
                    <strong>{item.valor}</strong>
                  </div>
                  <div className="reporte-barra-fondo">
                    <div
                      className={`reporte-barra ${item.clase}`}
                      style={{
                        width: `${
                          asignaciones.length
                            ? (item.valor / asignaciones.length) * 100
                            : 0
                        }%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>

            <section className="reporte-panel">
              <h2>Incidencias por categoría</h2>
              <p>Cantidad de reportes según su clasificación.</p>

              {Object.keys(categorias).length === 0 ? (
                <p>No hay categorías registradas.</p>
              ) : (
                Object.entries(categorias)
                  .sort((a, b) => b[1] - a[1])
                  .map(([nombre, cantidad]) => (
                    <div className="reporte-barra-item" key={nombre}>
                      <div className="reporte-barra-info">
                        <span>{nombre}</span>
                        <strong>{cantidad}</strong>
                      </div>
                      <div className="reporte-barra-fondo">
                        <div
                          className="reporte-barra categoria"
                          style={{
                            width: `${(cantidad / total) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  ))
              )}
            </section>

            <section className="reporte-panel">
              <h2>Estado de los equipos</h2>
              <p>Disponibilidad de los equipos de atención.</p>

              <div className="reporte-resumen">
                <div>
                  <span className="indicador disponible" />
                  <span>Disponibles</span>
                  <strong>{disponibles}</strong>
                </div>

                <div>
                  <span className="indicador inactivo" />
                  <span>Inactivos</span>
                  <strong>{inactivos}</strong>
                </div>

                <div>
                  <span className="indicador disponible" />
                  <span>Total de equipos</span>
                  <strong>{equipos.length}</strong>
                </div>
              </div>
            </section>
          </div>

          <div className="reportes-pie">
            <span>Datos obtenidos directamente de los microservicios.</span>
            <span>Incidencias Ayacucho · Centro de operaciones municipales</span>
          </div>
        </>
      )}
    </div>
  );
}

export default ReportesAdmin;
