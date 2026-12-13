
import React, { useMemo, useState } from "react";
import "./IncidenciasAdmin.css";

import {
  ESTADOS,
  CATEGORIAS,
  etiquetaCategoria,
  etiquetaEstado,
  API_INCIDENCIAS
} from "../constants";

function obtenerFoto(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;

  return `${API_INCIDENCIAS}${url.startsWith("/") ? "" : "/"}${url}`;
}

function IncidenciasAdmin({
  incidencias = [],
  onCambiarEstado
}) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");
  const [incidenciaSeleccionada, setIncidenciaSeleccionada] =
    useState(null);

  const categoriasDisponibles = useMemo(() => {
    return [...new Set(
      incidencias
        .map((i) => i.categoria)
        .filter(Boolean)
    )];
  }, [incidencias]);

  const incidenciasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return incidencias.filter((i) => {
      const coincideTexto =
        !texto ||
        String(i.id).includes(texto) ||
        (i.titulo || "").toLowerCase().includes(texto) ||
        (i.descripcion || "").toLowerCase().includes(texto);

      const coincideEstado =
        filtroEstado === "TODOS" ||
        i.estado === filtroEstado;

      const coincideCategoria =
        filtroCategoria === "TODAS" ||
        i.categoria === filtroCategoria;

      return coincideTexto && coincideEstado && coincideCategoria;
    });
  }, [incidencias, busqueda, filtroEstado, filtroCategoria]);

  const resumen = [
    {
      nombre: "Total de incidencias",
      cantidad: incidencias.length,
      color: "total"
    },
    {
      nombre: "Registradas",
      cantidad: incidencias.filter(
        (i) => i.estado === "REGISTRADA"
      ).length,
      color: "registrada"
    },
    {
      nombre: "En proceso",
      cantidad: incidencias.filter(
        (i) => i.estado === "EN_PROCESO"
      ).length,
      color: "proceso"
    },
    {
      nombre: "Resueltas",
      cantidad: incidencias.filter(
        (i) => i.estado === "RESUELTA"
      ).length,
      color: "resuelta"
    }
  ];

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("TODOS");
    setFiltroCategoria("TODAS");
  };

  const coordenadas = (incidencia) => {
    const lat = Number(incidencia.latitud);
    const lng = Number(incidencia.longitud);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return "Sin ubicación";
    }

    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  };

  const fechaIncidencia = (incidencia) => {
    const fecha =
      incidencia.fecha_creacion ||
      incidencia.created_at ||
      incidencia.fecha;

    if (!fecha) return "No disponible";

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) return "No disponible";

    return valor.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  return (
    <div className="incidencias-admin">

      {/* ENCABEZADO */}
      <div className="incidencias-titulo">
        <div>
          <span className="incidencias-superior">
            CENTRO DE OPERACIONES MUNICIPALES
          </span>

          <h1>Gestión de incidencias</h1>

          <p>
            Administración, seguimiento y control de reportes ciudadanos.
          </p>
        </div>

        <div className="incidencias-total-etiqueta">
          {incidencias.length} reportes registrados
        </div>
      </div>

      {/* TARJETAS RESUMEN */}
      <section className="incidencias-resumen">

        {resumen.map((item) => (
          <article
            className={`incidencia-resumen-card ${item.color}`}
            key={item.nombre}
          >
            <span>{item.nombre}</span>
            <strong>{item.cantidad}</strong>
          </article>
        ))}

      </section>

      {/* FILTROS */}
      <section className="incidencias-filtros">

        <div className="incidencias-busqueda">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Buscar por ID, título o descripción..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="TODOS">Todos los estados</option>

          {Object.entries(ESTADOS).map(([codigo, datos]) => (
            <option key={codigo} value={codigo}>
              {datos.etiqueta}
            </option>
          ))}
        </select>

        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
        >
          <option value="TODAS">Todas las categorías</option>

          {categoriasDisponibles.map((codigo) => (
            <option key={codigo} value={codigo}>
              {etiquetaCategoria(codigo)}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="incidencias-limpiar"
          onClick={limpiarFiltros}
        >
          Limpiar
        </button>

      </section>

      {/* TABLA */}
      <section className="incidencias-tabla-panel">

        <div className="incidencias-tabla-encabezado">
          <div>
            <h3>Registro de incidencias</h3>
            <p>
              Mostrando {incidenciasFiltradas.length} de {incidencias.length} reportes
            </p>
          </div>
        </div>

        <div className="incidencias-tabla-scroll">
          <table className="incidencias-tabla">

            <thead>
              <tr>
                <th>ID</th>
                <th>Incidencia</th>
                <th>Categoría</th>
                <th>Fecha</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>

              {incidenciasFiltradas.map((incidencia) => {
                const estado = ESTADOS[incidencia.estado];

                return (
                  <tr key={incidencia.id}>

                    <td className="incidencia-id">
                      #{incidencia.id}
                    </td>

                    <td>
                      <div className="incidencia-nombre">
                        {incidencia.titulo || "Sin título"}
                      </div>

                      <div className="incidencia-descripcion">
                        {incidencia.descripcion || "Sin descripción"}
                      </div>
                    </td>

                    <td>
                      {etiquetaCategoria(incidencia.categoria)}
                    </td>

                    <td>
                      {fechaIncidencia(incidencia)}
                    </td>

                    <td className="incidencia-coordenadas">
                      {coordenadas(incidencia)}
                    </td>

                    <td>
                      <span
                        className="incidencia-estado"
                        style={{
                          background: estado?.fondo || "#edf0f5",
                          color: estado?.texto || "#475569"
                        }}
                      >
                        {etiquetaEstado(incidencia.estado)}
                      </span>
                    </td>

                    <td>
                      <div className="incidencia-acciones">

                        <button
                          type="button"
                          className="incidencia-ver"
                          onClick={() => setIncidenciaSeleccionada(incidencia)}
                        >
                          Ver detalle
                        </button>

                        <select
                          className="incidencia-cambiar-estado"
                          aria-label={`Cambiar estado de incidencia ${incidencia.id}`}
                          value={incidencia.estado}
                          onChange={(e) =>
                            onCambiarEstado(
                              incidencia.id,
                              e.target.value
                            )
                          }
                        >
                          {Object.entries(ESTADOS).map(([codigo, datos]) => (
                            <option key={codigo} value={codigo}>
                              {datos.etiqueta}
                            </option>
                          ))}
                        </select>

                      </div>
                    </td>

                  </tr>
                );
              })}

              {incidenciasFiltradas.length === 0 && (
                <tr>
                  <td colSpan="7" className="incidencias-sin-resultados">
                    No se encontraron incidencias con los filtros seleccionados.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </section>

      {/* VENTANA DE DETALLE */}
      {incidenciaSeleccionada && (
        <div
          className="incidencia-modal-fondo"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setIncidenciaSeleccionada(null);
            }
          }}
        >
          <section className="incidencia-modal">

            <div className="incidencia-modal-cabecera">
              <div>
                <span>DETALLE DEL REPORTE</span>
                <h2>Incidencia #{incidenciaSeleccionada.id}</h2>
              </div>

              <button
                type="button"
                onClick={() => setIncidenciaSeleccionada(null)}
                aria-label="Cerrar detalle"
              >
                ×
              </button>
            </div>

            <div className="incidencia-modal-contenido">

              <h3>{incidenciaSeleccionada.titulo}</h3>

              <p>
                {incidenciaSeleccionada.descripcion || "Sin descripción"}
              </p>

              <div className="incidencia-detalle-grid">

                <div>
                  <span>Categoría</span>
                  <strong>
                    {etiquetaCategoria(incidenciaSeleccionada.categoria)}
                  </strong>
                </div>

                <div>
                  <span>Estado</span>
                  <strong>
                    {etiquetaEstado(incidenciaSeleccionada.estado)}
                  </strong>
                </div>

                <div>
                  <span>Fecha</span>
                  <strong>
                    {fechaIncidencia(incidenciaSeleccionada)}
                  </strong>
                </div>

                <div>
                  <span>Coordenadas</span>
                  <strong>
                    {coordenadas(incidenciaSeleccionada)}
                  </strong>
                </div>

              </div>

              {incidenciaSeleccionada.foto_url && (
                <div className="incidencia-evidencia">
                  <span>Evidencia fotográfica</span>

                  <img
                    src={obtenerFoto(incidenciaSeleccionada.foto_url)}
                    alt={`Evidencia de ${incidenciaSeleccionada.titulo}`}
                  />
                </div>
              )}

            </div>

            <div className="incidencia-modal-pie">
              <button
                type="button"
                onClick={() => setIncidenciaSeleccionada(null)}
              >
                Cerrar
              </button>
            </div>

          </section>
        </div>
      )}

    </div>
  );
}

export default IncidenciasAdmin;
