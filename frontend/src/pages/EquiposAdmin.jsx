
import { useCallback, useEffect, useState } from "react";
import "./EquiposAdmin.css";

function EquiposAdmin({ token, apiUrl }) {
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [equipoEditando, setEquipoEditando] = useState(null);

  const [formulario, setFormulario] = useState({
    nombre: "",
    especialidad: "",
    responsable_id: ""
  });

  const cargarEquipos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const response = await fetch(`${apiUrl}/equipos`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "No se pudieron cargar los equipos"
        );
      }

      setEquipos(data.equipos || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    cargarEquipos();
  }, [cargarEquipos]);

  const cambiarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const limpiarFormulario = () => {
    setFormulario({
      nombre: "",
      especialidad: "",
      responsable_id: ""
    });

    setEquipoEditando(null);
  };

  // =====================================
  // REGISTRAR EQUIPO
  // =====================================

  const registrarEquipo = async (e) => {
    e.preventDefault();

    setMensaje("");
    setError("");
    setGuardando(true);

    try {
      const response = await fetch(`${apiUrl}/equipos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nombre: formulario.nombre.trim(),
          especialidad: formulario.especialidad.trim(),
          responsable_id: formulario.responsable_id
            ? Number(formulario.responsable_id)
            : null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "No se pudo registrar el equipo"
        );
      }

      setMensaje("Equipo registrado correctamente.");

      limpiarFormulario();

      await cargarEquipos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  // =====================================
  // PREPARAR EDICION
  // =====================================

  const iniciarEdicion = (equipo) => {
    setEquipoEditando(equipo);

    setFormulario({
      nombre: equipo.nombre,
      especialidad: equipo.especialidad,
      responsable_id: equipo.responsable_id ?? ""
    });

    setMensaje("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // =====================================
  // ACTUALIZAR EQUIPO
  // =====================================

  const actualizarEquipo = async (e) => {
    e.preventDefault();

    if (!equipoEditando) return;

    setMensaje("");
    setError("");
    setGuardando(true);

    try {
      const response = await fetch(
        `${apiUrl}/equipos/${equipoEditando.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            nombre: formulario.nombre.trim(),
            especialidad: formulario.especialidad.trim(),
            responsable_id: formulario.responsable_id
              ? Number(formulario.responsable_id)
              : null
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "No se pudo actualizar el equipo"
        );
      }

      setMensaje("Equipo actualizado correctamente.");

      limpiarFormulario();

      await cargarEquipos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  // =====================================
  // ACTIVAR / DESACTIVAR EQUIPO
  // =====================================

  const cambiarEstadoEquipo = async (equipo) => {
    const nuevoEstado = !equipo.activo;

    const confirmacion = window.confirm(
      `¿Deseas ${nuevoEstado ? "activar" : "desactivar"} el equipo "${equipo.nombre}"?`
    );

    if (!confirmacion) return;

    setMensaje("");
    setError("");
    setGuardando(true);

    try {
      const response = await fetch(
        `${apiUrl}/equipos/${equipo.id}/estado`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            activo: nuevoEstado
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "No se pudo cambiar el estado del equipo"
        );
      }

      setMensaje(
        nuevoEstado
          ? "Equipo activado correctamente."
          : "Equipo desactivado correctamente."
      );

      await cargarEquipos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  // =====================================
  // ESTADISTICAS
  // =====================================

  const disponibles = equipos.filter(
    (equipo) =>
      equipo.estado === "DISPONIBLE" && equipo.activo
  ).length;

  const inactivos = equipos.filter(
    (equipo) => !equipo.activo
  ).length;

  // =====================================
  // INTERFAZ
  // =====================================

  return (
    <div className="equipos-admin">

      <div className="equipos-titulo">
        <div>
          <span className="equipos-etiqueta">
            GESTIÓN MUNICIPAL
          </span>

          <h1>Equipos de atención</h1>

          <p>
            Administración y registro de los equipos encargados
            de atender las incidencias ciudadanas.
          </p>
        </div>

        <button
          type="button"
          className="equipos-boton-recargar"
          onClick={cargarEquipos}
          disabled={cargando || guardando}
        >
          ↻ Actualizar
        </button>
      </div>

      <div className="equipos-estadisticas">

        <article className="equipo-kpi">
          <span>Total de equipos</span>
          <strong>{equipos.length}</strong>
        </article>

        <article className="equipo-kpi">
          <span>Disponibles</span>
          <strong className="equipo-verde">
            {disponibles}
          </strong>
        </article>

        <article className="equipo-kpi">
          <span>Inactivos</span>
          <strong className="equipo-rojo">
            {inactivos}
          </strong>
        </article>

      </div>

      <div className="equipos-contenido">

        {/* FORMULARIO */}

        <section className="equipos-formulario">

          <h2>
            {equipoEditando
              ? "Editar equipo"
              : "Registrar nuevo equipo"}
          </h2>

          <p>
            {equipoEditando
              ? `Modificando el equipo #${equipoEditando.id}.`
              : "Completa los datos para incorporar un equipo de atención."}
          </p>

          <form
            onSubmit={
              equipoEditando
                ? actualizarEquipo
                : registrarEquipo
            }
          >

            <div className="equipos-campo">
              <label htmlFor="nombre-equipo">
                Nombre del equipo
              </label>

              <input
                id="nombre-equipo"
                name="nombre"
                value={formulario.nombre}
                onChange={cambiarCampo}
                placeholder="Ej. Cuadrilla de Seguridad"
                maxLength={120}
                minLength={3}
                required
              />
            </div>

            <div className="equipos-campo">
              <label htmlFor="especialidad-equipo">
                Especialidad
              </label>

              <input
                id="especialidad-equipo"
                name="especialidad"
                value={formulario.especialidad}
                onChange={cambiarCampo}
                placeholder="Ej. Seguridad ciudadana"
                maxLength={100}
                minLength={3}
                required
              />
            </div>

            <div className="equipos-campo">
              <label htmlFor="responsable-equipo">
                ID del responsable (opcional)
              </label>

              <input
                id="responsable-equipo"
                name="responsable_id"
                type="number"
                min="1"
                value={formulario.responsable_id}
                onChange={cambiarCampo}
                placeholder="Dejar vacío si no está asignado"
              />
            </div>

            <button
              type="submit"
              className="equipos-boton-guardar"
              disabled={guardando}
            >
              {guardando
                ? "Guardando..."
                : equipoEditando
                  ? "Guardar cambios"
                  : "+ Registrar equipo"}
            </button>

            {equipoEditando && (
              <button
                type="button"
                className="equipos-boton-cancelar"
                onClick={limpiarFormulario}
                disabled={guardando}
              >
                Cancelar edición
              </button>
            )}

          </form>

          {mensaje && (
            <div className="equipos-mensaje exitoso">
              {mensaje}
            </div>
          )}

          {error && (
            <div className="equipos-mensaje error">
              {error}
            </div>
          )}

        </section>

        {/* LISTADO */}

        <section className="equipos-listado">

          <div className="equipos-listado-cabecera">
            <div>
              <h2>Equipos registrados</h2>
              <p>
                {equipos.length} equipos en el sistema
              </p>
            </div>
          </div>

          {cargando ? (
            <p className="equipos-vacio">
              Cargando equipos...
            </p>
          ) : equipos.length === 0 ? (
            <p className="equipos-vacio">
              Todavía no hay equipos registrados.
            </p>
          ) : (

            <div className="equipos-tabla-contenedor">

              <table className="equipos-tabla">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Equipo</th>
                    <th>Especialidad</th>
                    <th>Responsable</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>

                  {equipos.map((equipo) => (

                    <tr key={equipo.id}>

                      <td>#{equipo.id}</td>

                      <td>
                        <strong>{equipo.nombre}</strong>
                      </td>

                      <td>{equipo.especialidad}</td>

                      <td>
                        {equipo.responsable_id
                          ? `Usuario #${equipo.responsable_id}`
                          : "Sin asignar"}
                      </td>

                      <td>
                        <span
                          className={`equipo-estado ${
                            equipo.activo
                              ? "disponible"
                              : "inactivo"
                          }`}
                        >
                          {equipo.activo
                            ? equipo.estado
                            : "INACTIVO"}
                        </span>
                      </td>

                      <td>
                        <div className="equipos-acciones">

                          <button
                            type="button"
                            className="equipo-boton-editar"
                            onClick={() => iniciarEdicion(equipo)}
                            disabled={guardando}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className={
                              equipo.activo
                                ? "equipo-boton-desactivar"
                                : "equipo-boton-activar"
                            }
                            onClick={() =>
                              cambiarEstadoEquipo(equipo)
                            }
                            disabled={guardando}
                          >
                            {equipo.activo
                              ? "Desactivar"
                              : "Activar"}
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
    </div>
  );
}

export default EquiposAdmin;
