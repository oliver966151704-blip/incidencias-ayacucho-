export const API_USUARIOS = "/api/usuarios";

export const API_INCIDENCIAS = "/api/incidencias";

export const CENTRO_MAPA = [-13.1631, -74.2236];

// Colores por estado (los mismos del mapa y de las etiquetas)
export const ESTADOS = {
  REGISTRADA: {
    etiqueta: "Registrada",
    color: "#1769E0",
    fondo: "#E8F1FD",
    texto: "#1F4F9A"
  },
  EN_PROCESO: {
    etiqueta: "En proceso",
    color: "#F28C0F",
    fondo: "#FFF1DE",
    texto: "#9A4B00"
  },
  RESUELTA: {
    etiqueta: "Resuelta",
    color: "#1E9E57",
    fondo: "#E4F5EA",
    texto: "#146B3A"
  }
};

export const CATEGORIAS = {
  TRANSITO: "Tránsito",
  PISTA: "Pista",
  SEGURIDAD: "Seguridad",
  ALUMBRADO: "Alumbrado público",
  LIMPIEZA: "Limpieza",
  POSTE: "Poste",
  OTROS: "Otros"
};

export const etiquetaCategoria = (codigo) =>
  CATEGORIAS[codigo] || codigo || "Sin categoría";

export const etiquetaEstado = (codigo) =>
  ESTADOS[codigo]?.etiqueta || codigo;
