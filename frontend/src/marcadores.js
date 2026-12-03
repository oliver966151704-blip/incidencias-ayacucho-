import L from "leaflet";
import { ESTADOS } from "./constants";

const pinSvg = (relleno, contorno, punto, escala = 1) => {
  const ancho = 30 * escala;
  const alto = 38 * escala;

  return `
    <svg width="${ancho}" height="${alto}" viewBox="0 0 30 38"
         style="filter: drop-shadow(0 2px 3px rgba(15,27,45,.35)); display:block">
      <path d="M15 37C6 26 1 20 1 14a14 14 0 1 1 28 0c0 6-5 12-14 23z"
            fill="${relleno}" stroke="${contorno}" stroke-width="2.5"/>
      <circle cx="15" cy="14" r="5.5" fill="${punto}"/>
    </svg>
  `;
};

// Marcador de una incidencia, coloreado según su estado
export const crearIconoEstado = (estado) => {
  const color = ESTADOS[estado]?.color || ESTADOS.REGISTRADA.color;

  return L.divIcon({
    className: "marcador-estado",
    html: pinSvg(color, "#FFFFFF", "#FFFFFF"),
    iconSize: [30, 38],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34]
  });
};

// Marcador de la ubicación elegida para una nueva incidencia
export const iconoNuevaUbicacion = L.divIcon({
  className: "marcador-estado",
  html: pinSvg("#0F2A47", "#FFFFFF", "#FFFFFF", 1.3),
  iconSize: [39, 49],
  iconAnchor: [19, 49],
  popupAnchor: [0, -44]
});
