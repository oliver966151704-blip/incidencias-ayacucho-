
import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { HeatLayer } from "leaflet.heat";

import "leaflet/dist/leaflet.css";
import "./MapaCalor.css";

// Registrar la instancia de Leaflet globalmente
window.L = L;

// Capa de calor
function CapaCalor({ puntos }) {
  const mapa = useMap();

  useEffect(() => {
    if (!puntos.length) return;

    const capa = new HeatLayer(puntos, {
      radius: 30,
      blur: 25,
      maxZoom: 17,
      max: 1,
      gradient: {
        0.2: "#22c55e",
        0.4: "#a3e635",
        0.6: "#facc15",
        0.8: "#f97316",
        1.0: "#dc2626"
      }
    });

    capa.addTo(mapa);

    return () => {
      mapa.removeLayer(capa);
    };
  }, [mapa, puntos]);

  return null;
}



function MapaCalor({ incidencias = [] }) {
  const [categoria, setCategoria] = useState("TODAS");
  const [estado, setEstado] = useState("TODOS");

  const categorias = useMemo(() => {
    return [
      ...new Set(
        incidencias
          .map((i) => i.categoria)
          .filter(Boolean)
      )
    ];
  }, [incidencias]);

  const filtradas = useMemo(() => {
    return incidencias.filter((i) => {
      const coincideCategoria =
        categoria === "TODAS" || i.categoria === categoria;

      const coincideEstado =
        estado === "TODOS" || i.estado === estado;

      return coincideCategoria && coincideEstado;
    });
  }, [incidencias, categoria, estado]);

  const puntos = useMemo(() => {
    return filtradas
      .filter((i) =>
        Number.isFinite(Number(i.latitud)) &&
        Number.isFinite(Number(i.longitud)) &&
        Number(i.latitud) >= -90 &&
        Number(i.latitud) <= 90 &&
        Number(i.longitud) >= -180 &&
        Number(i.longitud) <= 180
      )
      .map((i) => [
        Number(i.latitud),
        Number(i.longitud),
        0.7
      ]);
  }, [filtradas]);

  return (
    <div className="mapa-calor-admin">

      <div className="mapa-calor-encabezado">
        <div>
          <span className="mapa-calor-etiqueta">
            ANÁLISIS GEOGRÁFICO
          </span>

          <h1>Mapa de calor de incidencias</h1>

          <p>
            Identificación de las zonas con mayor concentración
            de incidencias ciudadanas en Jesús Nazareno.
          </p>
        </div>
      </div>

      <div className="mapa-calor-estadisticas">
        <article>
          <span>Incidencias filtradas</span>
          <strong>{filtradas.length}</strong>
        </article>

        <article>
          <span>Incidencias geolocalizadas</span>
          <strong>{puntos.length}</strong>
        </article>

        <article>
          <span>Sin coordenadas válidas</span>
          <strong>{filtradas.length - puntos.length}</strong>
        </article>
      </div>

      <section className="mapa-calor-filtros">
        <div>
          <label htmlFor="filtro-categoria">
            Categoría
          </label>

          <select
            id="filtro-categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="TODAS">Todas las categorías</option>

            {categorias.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filtro-estado">
            Estado
          </label>

          <select
            id="filtro-estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="REGISTRADA">Registradas</option>
            <option value="EN_PROCESO">En proceso</option>
            <option value="RESUELTA">Resueltas</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setCategoria("TODAS");
            setEstado("TODOS");
          }}
        >
          Limpiar filtros
        </button>
      </section>

      <section className="mapa-calor-contenedor">
        <div className="mapa-calor-leyenda">
          <strong>Concentración de incidencias</strong>

          <div>
            <span className="leyenda-color baja" />
            Baja
            <span className="leyenda-color media" />
            Media
            <span className="leyenda-color alta" />
            Alta
          </div>
        </div>

        <MapContainer
          center={[-13.1631, -74.2236]}
          zoom={14}
          scrollWheelZoom={true}
          className="mapa-calor-leaflet"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <CapaCalor puntos={puntos} />
        </MapContainer>

        {puntos.length === 0 && (
          <p className="mapa-calor-sin-datos">
            No hay incidencias con coordenadas válidas
            para los filtros seleccionados.
          </p>
        )}
      </section>

      <p className="mapa-calor-pie">
        Información geográfica obtenida del microservicio
        de incidencias.
      </p>

    </div>
  );
}

export default MapaCalor;
