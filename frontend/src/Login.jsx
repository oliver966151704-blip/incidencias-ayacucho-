import { Icono } from "./iconos";

import catedralAyacucho from "./assets/catedral-ayacucho.webp";

export default function Login({
  correo,
  setCorreo,
  password,
  setPassword,
  mensaje,
  cargando,
  onSubmit
}) {
  return (
    <div className="login">
      <aside className="login-marca">
        <div className="login-contenido">
          <div className="logo logo-claro">
            <Icono nombre="pin" tamano={24} />
          </div>

          <h1>Incidencias Ciudadanas</h1>

          <p>
            Reporta problemas de tu barrio, ubícalos en el mapa y haz 
            seguimiento hasta que se resuelvan.
          </p>

          <ul className="login-puntos">
            <li>Ubicación exacta en el mapa de Ayacucho</li>
            <li>Evidencia fotográfica de cada reporte</li>
            <li>Seguimiento del estado en tiempo real</li>
          </ul>
        </div>

        <div className="login-imagen">
          <img
            src={catedralAyacucho}
            alt="Catedral de Ayacucho"
          />
          <span>Catedral de Ayacucho</span>
        </div>
      </aside>

      <main className="login-formulario">
        <form className="login-tarjeta" onSubmit={onSubmit}>
          <h2>Iniciar sesión</h2>
          <p className="texto-suave">
            Ingresa con tu cuenta para registrar y consultar incidencias.
          </p>

          <label htmlFor="correo">Correo</label>
          <input
            id="correo"
            className="campo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="correo@example.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            className="campo"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            className="boton boton-primario boton-grande"
            disabled={cargando}
          >
            {cargando ? "Ingresando..." : "Iniciar sesión"}
          </button>

          {mensaje && (
            <div className="aviso" role="status">
              {mensaje}
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
