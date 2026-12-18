import { useEffect, useState } from "react";
import Icon from "../Icon";

const INTERVALO = 5000;
const clase = (texto) => texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

function EscenaActivos({ activos }) {
  return (
    <ul className="mock-lista">
      {activos.slice(0, 4).map((a) => (
        <li key={a.id}>
          <span className="mock-codigo">{a.codigo}</span>
          <span className="mock-nombre">{a.nombre}<small>{a.area}</small></span>
          <span className={`pill pill-${clase(a.estado)}`}>{a.estado}</span>
        </li>
      ))}
    </ul>
  );
}

function EscenaMantenimiento({ activos, mantenimientos }) {
  const nombre = (id) => activos.find((a) => a.id === id)?.nombre ?? "Activo";
  return (
    <ul className="mock-lista">
      {mantenimientos.slice(0, 4).map((m) => (
        <li key={m.id}>
          <span className={`mock-tipo tipo-${clase(m.tipo)}`}><Icon name={m.tipo === "Preventivo" ? "shield" : "tools"} size={16}/></span>
          <span className="mock-nombre">{nombre(m.activoId)}<small>{m.tipo} · {m.tecnico}</small></span>
          <span className={`pill pill-${clase(m.estado)}`}>{m.estado}</span>
        </li>
      ))}
    </ul>
  );
}

function EscenaSupervision({ activos }) {
  const estados = ["Operativo", "En mantenimiento", "Fuera de servicio", "Dado de baja"];
  const total = activos.length;
  return (
    <ul className="mock-barras">
      {estados.map((e) => {
        const n = activos.filter((a) => a.estado === e).length;
        return (
          <li key={e}>
            <span>{e}</span>
            <span className="barra"><i className={`pill-${clase(e)}`} style={{ width: `${total ? (n / total) * 100 : 0}%` }}/></span>
            <b>{n}</b>
          </li>
        );
      })}
    </ul>
  );
}

const escenas = [
  { id: "activos", icon: "assets", titulo: "Administración de equipos y activos",
    texto: "Registra cada equipo con su código, área y responsable, y consulta su estado sin buscar en hojas sueltas.", Vista: EscenaActivos },
  { id: "mantenimiento", icon: "maintenance", titulo: "Mantenimiento preventivo y correctivo",
    texto: "Programa intervenciones, asígnalas a un técnico y sigue cada una desde que se agenda hasta que se finaliza.", Vista: EscenaMantenimiento },
  { id: "supervision", icon: "chart", titulo: "Supervisión, estadísticas y alertas",
    texto: "Mira cuántos equipos están operativos y cuáles tienen mantenimientos vencidos o próximos a vencer.", Vista: EscenaSupervision },
];

export default function ScenesCarousel({ activos = [], mantenimientos = [] }) {
  const [activa, setActiva] = useState(0);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (pausa) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiva((i) => (i + 1) % escenas.length);
    }, INTERVALO);
    return () => window.clearInterval(timer);
  }, [pausa, activa]);

  const ir = (delta) => setActiva((i) => (i + delta + escenas.length) % escenas.length);

  return (
    <div className="lp-carrusel" role="region" aria-roledescription="carrusel" aria-label="Escenas del sistema"
      onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)}
      onFocusCapture={() => setPausa(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPausa(false); }}>
      <div className="lp-escenas">
        {escenas.map(({ id, icon, titulo, texto, Vista }, i) => (
          <article key={id} className={`lp-escena${i === activa ? " activa" : ""}`} aria-hidden={i !== activa} inert={i !== activa}>
            <div className="lp-escena-texto">
              <span className="lp-escena-icono"><Icon name={icon} size={24}/></span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </div>
            <div className="lp-ventana" aria-hidden="true">
              <div className="lp-ventana-barra"><i/><i/><i/></div>
              <Vista activos={activos} mantenimientos={mantenimientos} />
            </div>
          </article>
        ))}
      </div>
      <div className="lp-carrusel-controles">
        <div className="lp-puntos" role="group" aria-label="Elegir escena">
          {escenas.map((e, i) => (
            <button key={e.id} type="button" aria-label={`Escena ${i + 1}: ${e.titulo}`} aria-pressed={i === activa}
              className={i === activa ? "sel" : ""} onClick={() => setActiva(i)}>
              {i === activa && !pausa && <span key={activa} className="progreso" style={{ animationDuration: `${INTERVALO}ms` }}/>}
            </button>
          ))}
        </div>
        <div className="lp-flechas">
          <button type="button" onClick={() => ir(-1)} aria-label="Escena anterior"><Icon name="previous" size={18}/></button>
          <button type="button" onClick={() => ir(1)} aria-label="Escena siguiente"><Icon name="chevron" size={18}/></button>
        </div>
      </div>
    </div>
  );
}
