import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import AnimatedNumber from "../components/AnimatedNumber";
import HeroCarousel from "../components/HeroCarousel";
import { ESTADOS_PENDIENTES, diasHasta, formatearFecha, clasificarAlerta } from "../utils/mantenimientos";

const COLORES_ESTADO = [
  { nombre: "Operativo", clase: "operativo", color: "#10b981" },
  { nombre: "En mantenimiento", clase: "mantenimiento", color: "#f59e0b" },
  { nombre: "Fuera de servicio", clase: "fuera-servicio", color: "#f43f5e" },
  { nombre: "Dado de baja", clase: "baja", color: "#8b5cf6" },
];

export default function Dashboard({ activos, mantenimientos, puedeEditar = true }) {
  const total = activos.length;
  const distribucion = COLORES_ESTADO.map((tipo) => ({
    ...tipo, cantidad: activos.filter((a) => a.estado === tipo.nombre).length,
  }));
  const operativos = distribucion[0].cantidad;
  const enMantenimiento = distribucion[1].cantidad;
  const hoy = new Date();
  const pendientes = mantenimientos
    .filter((m) => ESTADOS_PENDIENTES.includes(m.estado))
    .map((m) => {
      const dias = diasHasta(m.fechaProgramada, hoy);
      return { ...m, dias, activo: activos.find((a) => a.id === m.activoId), alerta: clasificarAlerta(dias) };
    })
    .sort((a, b) => (a.dias ?? Infinity) - (b.dias ?? Infinity));
  const vencidos = pendientes.filter((m) => m.dias !== null && m.dias < 0).length;
  const proximos = pendientes.filter((m) => m.dias !== null && m.dias >= 0 && m.dias <= 7).length;

  const cards = [
    { label: "Total de activos", value: total, desc: "Inventario registrado", icon: "assets", tone: "indigo" },
    { label: "Equipos operativos", value: operativos, desc: "Funcionando con normalidad", icon: "check", tone: "green" },
    { label: "En mantenimiento", value: enMantenimiento, desc: "Equipos en revisión", icon: "maintenance", tone: "amber" },
    { label: "Trabajos pendientes", value: pendientes.length, desc: "Por finalizar", icon: "calendar", tone: "purple" },
  ];
  const segments = distribucion.reduce((acc, item, index) => {
    const prior = index ? acc[index - 1].end : 0;
    return [...acc, { ...item, start: prior, end: prior + (total ? 100 * item.cantidad / total : 0) }];
  }, []);
  const gradient = total ? `conic-gradient(${segments.map((item) => `${item.color} ${item.start}% ${item.end}%`).join(",")})` : "#e2e8f0";

  return (
    <div className="dashboard">
      <Reveal className="dashboard-page-heading">
        <div>
          <span className="eyebrow"><Icon name="sparkle" size={15}/> PANEL DE CONTROL</span>
          <h1>Bienvenido a tu espacio de gestión <span className="wave">✦</span></h1>
          <p>Una vista completa del equipamiento y las tareas de mantenimiento de tu institución.</p>
        </div>
        <span className="overview-chip"><span className="live-indicator"/> Datos obtenidos de la API</span>
      </Reveal>

      <Reveal delay={70}>
        <HeroCarousel puedeEditar={puedeEditar} />
      </Reveal>

      <Reveal delay={80} className="dashboard-section-head">
        <div><span className="eyebrow">PANORAMA GENERAL</span><h2>Indicadores principales</h2></div>
        <Link className="text-link" to="/activos">Ver inventario <Icon name="arrow" size={17}/></Link>
      </Reveal>
      <div className="tarjetas stats-grid">
        {cards.map((card, index) => (
          <Reveal as="article" key={card.label} delay={index * 85} className={`tarjeta stat-card tone-${card.tone}`}>
            <div className="stat-head"><span className="stat-symbol"><Icon name={card.icon} size={21}/></span><Icon name="arrowup" size={17} className="stat-arrow"/></div>
            <span className="stat-title">{card.label}</span>
            <strong><AnimatedNumber value={card.value}/></strong>
            <small>{card.desc}</small>
          </Reveal>
        ))}
      </div>

      <div className="dashboard-lower-grid">
        <Reveal as="section" className="panel distribution-panel">
          <div className="dashboard-panel-cabecera"><div><span className="eyebrow">INVENTARIO</span><h2>Estado de los activos</h2><p>Distribución actual por condición.</p></div><Icon name="chart" className="panel-header-icon" size={21}/></div>
          <div className="distribution-body">
            <div className="donut" style={{ background: gradient }} role="img" aria-label={`Total ${total} activos; ${distribucion.map((x) => `${x.nombre}: ${x.cantidad}`).join(", ")}`}>
              <div className="donut-hole"><strong>{total}</strong><span>Activos</span></div>
            </div>
            <div className="distribution-legend">
              {distribucion.map((item) => (
                <div className="legend-row" key={item.nombre}>
                  <span className="legend-dot" style={{ background: item.color }}/>
                  <span className="legend-name">{item.nombre}</span>
                  <strong>{item.cantidad}</strong>
                  <small>{total ? Math.round(item.cantidad / total * 100) : 0}%</small>
                </div>
              ))}
            </div>
          </div>
          <Link className="text-link panel-footer-link" to="/activos">Gestionar equipos <Icon name="arrow" size={16}/></Link>
        </Reveal>

        <Reveal as="section" className="panel maintenance-summary" delay={110}>
          <div className="dashboard-panel-cabecera"><div><span className="eyebrow">SEGUIMIENTO</span><h2>Atención requerida</h2><p>Prioriza los mantenimientos pendientes.</p></div><Icon name="activity" className="panel-header-icon" size={21}/></div>
          <div className="alert-card urgent"><div className="alert-icon"><Icon name="warning" size={23}/></div><div><span>Trabajos vencidos</span><strong><AnimatedNumber value={vencidos}/></strong><small>Requieren revisión prioritaria</small></div></div>
          <div className="alert-card upcoming"><div className="alert-icon"><Icon name="calendar" size={23}/></div><div><span>Próximos 7 días</span><strong><AnimatedNumber value={proximos}/></strong><small>Incluye mantenimientos de hoy</small></div></div>
          <Link className="text-link panel-footer-link" to="/mantenimientos">Ver planificación <Icon name="arrow" size={16}/></Link>
        </Reveal>
      </div>

      <Reveal as="section" className="panel dashboard-panel-mantenimientos">
        <div className="dashboard-panel-cabecera"><div><span className="eyebrow">AGENDA DE TRABAJO</span><h2>Mantenimientos por atender</h2><p>Los cinco trabajos pendientes más cercanos, incluidos los vencidos.</p></div><Link className="panel-view-all" to="/mantenimientos">Ver todos <Icon name="arrow" size={16}/></Link></div>
        {pendientes.length === 0 ? <p className="dashboard-vacio">No hay mantenimientos pendientes.</p> : (
          <div className="contenedor-tabla"><table className="tabla-activos dashboard-tabla responsive-table">
            <thead><tr><th>Activo</th><th>Tipo</th><th>Programado</th><th>Técnico</th><th>Prioridad</th><th>Acción</th></tr></thead>
            <tbody>{pendientes.slice(0, 5).map((m) => (
              <tr key={m.id}><td data-label="Activo"><div className="nombre-activo"><strong>{m.activo?.nombre || "Activo no encontrado"}</strong><span>{m.activo?.codigo || "Sin código"}</span></div></td><td data-label="Tipo">{m.tipo}</td><td data-label="Programado">{formatearFecha(m.fechaProgramada)}</td><td data-label="Técnico">{m.tecnico}</td><td data-label="Prioridad"><span className={`dashboard-etiqueta ${m.alerta.clase}`}>{m.alerta.texto}</span></td><td data-label="Acción" className="mobile-td-actions"><Link className="accion editar" to={`/mantenimientos/${m.id}`}>Revisar <Icon name="chevron" size={12}/></Link></td></tr>
            ))}</tbody>
          </table></div>
        )}
      </Reveal>
      <Reveal as="section" className="quick-actions">
        <div><span className="eyebrow">SIGUIENTE PASO</span><h2>¿Qué deseas hacer ahora?</h2><p>Mantén tu inventario y tus mantenimientos siempre actualizados.</p></div>
        <div className="quick-links">{puedeEditar && <Link className="boton-principal enlace-boton" to="/activos/nuevo"><Icon name="plus" size={18}/> Nuevo activo</Link>}{puedeEditar && <Link className="quick-outline" to="/mantenimientos/nuevo"><Icon name="maintenance" size={18}/> Programar mantenimiento</Link>}</div>
      </Reveal>
    </div>
  );
}
