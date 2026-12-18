import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { ESTADOS_PENDIENTES, clasificarAlerta, diasHasta, formatearFecha } from "../utils/mantenimientos";

function textoPlazo(dias) {
  if (dias === null) return "Fecha no definida";
  if (dias < 0) return `Vencido hace ${Math.abs(dias)} ${Math.abs(dias) === 1 ? "día" : "días"}`;
  if (dias === 0) return "Programado para hoy";
  if (dias === 1) return "Programado para mañana";
  return `Dentro de ${dias} días`;
}

export default function NotificationsPanel({ activos, mantenimientos }) {
  const [abierto, setAbierto] = useState(false);
  const panelRef = useRef(null);
  const hoy = new Date();
  const avisos = mantenimientos
    .filter((m) => ESTADOS_PENDIENTES.includes(m.estado))
    .map((m) => {
      const dias = diasHasta(m.fechaProgramada, hoy);
      return { ...m, dias, alerta: clasificarAlerta(dias), activo: activos.find((a) => String(a.id) === String(m.activoId)) };
    })
    .sort((a, b) => (a.dias ?? Infinity) - (b.dias ?? Infinity));
  const vencidos = avisos.filter((m) => m.dias !== null && m.dias < 0).length;

  useEffect(() => {
    if (!abierto) return undefined;
    const cerrarFuera = (event) => {
      if (!panelRef.current?.contains(event.target)) setAbierto(false);
    };
    const cerrarEscape = (event) => {
      if (event.key === "Escape") setAbierto(false);
    };
    document.addEventListener("pointerdown", cerrarFuera);
    document.addEventListener("keydown", cerrarEscape);
    return () => {
      document.removeEventListener("pointerdown", cerrarFuera);
      document.removeEventListener("keydown", cerrarEscape);
    };
  }, [abierto]);

  return (
    <div className="notificaciones-wrap" ref={panelRef}>
      <button
        className={`topbar-notifications${abierto ? " esta-abierto" : ""}`}
        type="button"
        aria-expanded={abierto}
        aria-controls="panel-notificaciones"
        aria-label={`Notificaciones: ${avisos.length} mantenimientos por atender`}
        title="Ver notificaciones de mantenimiento"
        onClick={() => setAbierto((valor) => !valor)}
      >
        <Icon name="bell" size={19}/>
        {avisos.length > 0 && <span className="notificaciones-badge">{avisos.length}</span>}
      </button>

      {abierto && (
        <section id="panel-notificaciones" className="notificaciones-panel" aria-label="Avisos de mantenimiento">
          <header className="notificaciones-cabecera">
            <div>
              <span className="notificaciones-kicker">SEGUIMIENTO TÉCNICO</span>
              <h2>Notificaciones</h2>
              <p>{avisos.length} {avisos.length === 1 ? "trabajo pendiente" : "trabajos pendientes"}{vencidos > 0 ? ` · ${vencidos} vencido${vencidos === 1 ? "" : "s"}` : ""}</p>
            </div>
            <button type="button" className="notificaciones-cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar notificaciones"><Icon name="close" size={18}/></button>
          </header>
          <div className="notificaciones-lista">
            {avisos.length === 0 ? (
              <div className="notificaciones-vacio"><span><Icon name="check" size={23}/></span><strong>¡Todo al día!</strong><p>No hay mantenimientos programados ni en proceso.</p></div>
            ) : (
              avisos.map((m) => (
                <Link key={m.id} className="notificacion-item" to={`/mantenimientos/${m.id}`} onClick={() => setAbierto(false)}>
                  <span className={`notificacion-icono prioridad-${m.alerta.clase}`}>
                    <Icon name={m.dias !== null && m.dias < 0 ? "warning" : "calendar"} size={18}/>
                  </span>
                  <span className="notificacion-detalle">
                    <strong>{m.activo?.nombre || "Activo no disponible"}</strong>
                    <small>{m.tipo} · {m.estado} · {formatearFecha(m.fechaProgramada)}</small>
                    <em className={`notificacion-plazo prioridad-${m.alerta.clase}`}>{textoPlazo(m.dias)}</em>
                  </span>
                  <Icon name="chevron" size={15} className="notificacion-ir"/>
                </Link>
              ))
            )}
          </div>
          <footer className="notificaciones-pie">
            <span>Estos avisos corresponden a trabajos pendientes, no a mensajes sin leer.</span>
            <Link to="/mantenimientos" onClick={() => setAbierto(false)}>Ver mantenimientos <Icon name="arrow" size={15}/></Link>
          </footer>
        </section>
      )}
    </div>
  );
}
