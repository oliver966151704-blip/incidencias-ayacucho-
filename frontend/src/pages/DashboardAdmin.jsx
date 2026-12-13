import React from "react";
import "./DashboardAdmin.css";

import {
  ESTADOS,
  CATEGORIAS,
  etiquetaCategoria,
  etiquetaEstado
} from "../constants";

function DashboardAdmin({ incidencias = [], onVerIncidencias }) {

  // Estadísticas calculadas con datos reales
  const total = incidencias.length;

  const registradas = incidencias.filter(
    (i) => i.estado === "REGISTRADA"
  ).length;

  const enProceso = incidencias.filter(
    (i) => i.estado === "EN_PROCESO"
  ).length;

  const resueltas = incidencias.filter(
    (i) => i.estado === "RESUELTA"
  ).length;

  const pendientes = registradas + enProceso;

  const porcentajeResueltas = total > 0
    ? Math.round((resueltas / total) * 100)
    : 0;

  // Estadísticas por categoría
  const categorias = Object.keys(CATEGORIAS).map((codigo) => ({
    codigo,
    nombre: etiquetaCategoria(codigo),
    cantidad: incidencias.filter(
      (i) => i.categoria === codigo
    ).length
  })).filter((c) => c.cantidad > 0);

  const maxCategoria = Math.max(
    1,
    ...categorias.map((c) => c.cantidad)
  );

  // Últimas incidencias
  const recientes = [...incidencias]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 6);

  const tarjetas = [
    {
      titulo: "Total de incidencias",
      valor: total,
      color: "azul",
      icono: "▣"
    },
    {
      titulo: "Registradas",
      valor: registradas,
      color: "naranja",
      icono: "◷"
    },
    {
      titulo: "En proceso",
      valor: enProceso,
      color: "morado",
      icono: "⚙"
    },
    {
      titulo: "Resueltas",
      valor: resueltas,
      color: "verde",
      icono: "✓"
    }
  ];

  return (
    <div className="dashboard-admin">

      {/* ENCABEZADO */}
      <div className="dashboard-bienvenida">
        <div>
          <span className="dashboard-etiqueta">
            CENTRO DE OPERACIONES MUNICIPALES
          </span>

          <h1>Panel de administración</h1>

          <p>
            Gestión y supervisión de incidencias ciudadanas
            del distrito de Jesús Nazareno.
          </p>
        </div>

        <div className="dashboard-fecha">
          <span>●</span> Sistema operativo
        </div>
      </div>

      {/* INDICADORES */}
      <section className="dashboard-indicadores">

        {tarjetas.map((tarjeta) => (
          <article
            className={`indicador-card ${tarjeta.color}`}
            key={tarjeta.titulo}
          >
            <div className="indicador-icono">
              {tarjeta.icono}
            </div>

            <div>
              <span>{tarjeta.titulo}</span>
              <strong>{tarjeta.valor}</strong>
            </div>
          </article>
        ))}

      </section>

      {/* RESUMEN OPERATIVO */}
      <section className="dashboard-resumen">

        <article className="dashboard-panel">
          <div className="dashboard-panel-titulo">
            <div>
              <h3>Estado de las incidencias</h3>
              <p>Distribución actual de reportes</p>
            </div>
          </div>

          <div className="estado-resumen">

            <div className="estado-linea">
              <div className="estado-linea-texto">
                <span>Registradas</span>
                <strong>{registradas}</strong>
              </div>
              <div className="estado-barra">
                <div
                  className="estado-relleno registrada"
                  style={{
                    width: `${total ? registradas / total * 100 : 0}%`
                  }}
                />
              </div>
            </div>

            <div className="estado-linea">
              <div className="estado-linea-texto">
                <span>En proceso</span>
                <strong>{enProceso}</strong>
              </div>
              <div className="estado-barra">
                <div
                  className="estado-relleno proceso"
                  style={{
                    width: `${total ? enProceso / total * 100 : 0}%`
                  }}
                />
              </div>
            </div>

            <div className="estado-linea">
              <div className="estado-linea-texto">
                <span>Resueltas</span>
                <strong>{resueltas}</strong>
              </div>
              <div className="estado-barra">
                <div
                  className="estado-relleno resuelta"
                  style={{
                    width: `${total ? resueltas / total * 100 : 0}%`
                  }}
                />
              </div>
            </div>

          </div>
        </article>

        <article className="dashboard-panel dashboard-atencion">
          <h3>Nivel de atención</h3>
          <p>Porcentaje de incidencias resueltas</p>

          <div
            className="atencion-circulo"
            style={{
              "--porcentaje": `${porcentajeResueltas}%`
            }}
          >
            <div>
              <strong>{porcentajeResueltas}%</strong>
              <span>Resueltas</span>
            </div>
          </div>

          <div className="atencion-detalle">
            <span>Total pendientes</span>
            <strong>{pendientes}</strong>
          </div>
        </article>

      </section>

      {/* CATEGORÍAS */}
      <section className="dashboard-panel dashboard-categorias">

        <div className="dashboard-panel-titulo">
          <div>
            <h3>Incidencias por categoría</h3>
            <p>Distribución de problemas reportados</p>
          </div>
        </div>

        {categorias.length === 0 ? (
          <p className="dashboard-vacio">
            Todavía no hay datos de categorías.
          </p>
        ) : (
          categorias.map((categoria) => (
            <div className="categoria-fila" key={categoria.codigo}>
              <div className="categoria-texto">
                <span>{categoria.nombre}</span>
                <strong>{categoria.cantidad}</strong>
              </div>

              <div className="categoria-barra">
                <div
                  style={{
                    width: `${categoria.cantidad / maxCategoria * 100}%`
                  }}
                />
              </div>
            </div>
          ))
        )}

      </section>

      {/* TABLA DE INCIDENCIAS */}
      <section className="dashboard-panel dashboard-tabla">

        <div className="dashboard-panel-titulo">
          <div>
            <h3>Últimas incidencias reportadas</h3>
            <p>Registro de incidencias del sistema</p>
          </div>
          
          {onVerIncidencias && (
            <button
              className="dashboard-boton"
              onClick={onVerIncidencias}
            >
              Ver todas →
            </button>
            )}
        </div>

        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Título</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th>Ubicación</th>
              </tr>
            </thead>

            <tbody>
              {recientes.map((incidencia) => (
                <tr key={incidencia.id}>
                  <td>#{incidencia.id}</td>

                  <td className="tabla-titulo">
                    {incidencia.titulo}
                  </td>

                  <td>
                    {etiquetaCategoria(incidencia.categoria)}
                  </td>

                  <td>
                    <span
                      className="estado-etiqueta"
                      style={{
                        background:
                          ESTADOS[incidencia.estado]?.fondo,
                        color:
                          ESTADOS[incidencia.estado]?.texto
                      }}
                    >
                      {etiquetaEstado(incidencia.estado)}
                    </span>
                  </td>

                  <td>
                    {incidencia.latitud != null &&
                     incidencia.longitud != null
                      ? `${Number(incidencia.latitud).toFixed(4)}, ${Number(incidencia.longitud).toFixed(4)}`
                      : "Sin ubicación"}
                  </td>
                </tr>
              ))}

              {recientes.length === 0 && (
                <tr>
                  <td colSpan="5" className="dashboard-vacio">
                    No hay incidencias registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      <footer className="dashboard-footer">
        Incidencias Ayacucho · Plataforma de gestión ciudadana
      </footer>

    </div>
  );
}

export default DashboardAdmin;
