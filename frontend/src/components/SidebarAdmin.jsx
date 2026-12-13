
import React from "react";
import "./SidebarAdmin.css";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "incidencias", label: "Incidencias", icon: "▤" },
  { id: "asignaciones", label: "Asignaciones", icon: "⇄" },
  { id: "equipos", label: "Equipos de atención", icon: "♙" },
  { id: "reportes", label: "Reportes y estadísticas", icon: "▥" },
  { id: "mapa-calor", label: "Mapa de calor", icon: "◉" },
  { id: "zonas", label: "Zonas y sectores", icon: "⌖" },
  { id: "usuarios", label: "Usuarios y roles", icon: "♧" },
  { id: "categorias", label: "Categorías", icon: "◇" },
  { id: "configuracion", label: "Configuración", icon: "⚙" }
];

function SidebarAdmin({
  activeSection = "dashboard",
  onNavigate = () => {}
}) {
  return (
    <aside className="sidebar-admin">

      <div className="sidebar-marca">
        <div className="sidebar-logo">
          <span>⌖</span>
        </div>

        <div>
          <h2>Incidencias Ayacucho</h2>
          <p>Centro de operaciones</p>
        </div>
      </div>

      <nav className="sidebar-menu">

        <span className="sidebar-titulo">
          MENÚ PRINCIPAL
        </span>

        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sidebar-item ${
              activeSection === item.id ? "activo" : ""
            }`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-icono">
              {item.icon}
            </span>

            <span>{item.label}</span>
          </button>
        ))}

      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-ilustracion">
          <span>✦</span>
          <div className="sidebar-montanas">▲ ▲ ▲</div>
          <div className="sidebar-edificio">▥</div>
        </div>

        <h3>Jesús Nazareno</h3>
        <p>Ayacucho · Perú</p>
      </div>

    </aside>
  );
}

export default SidebarAdmin;
