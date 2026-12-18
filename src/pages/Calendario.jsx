import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { formatearFecha, diasHasta, ESTADOS_PENDIENTES } from "../utils/mantenimientos";

const diasSemana = ["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
const iso = (y,m,d) => `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
const clases = (m) => m.estado === "Finalizado" ? "done" : m.estado === "Cancelado" ? "canceled" : diasHasta(m.fechaProgramada) < 0 && ESTADOS_PENDIENTES.includes(m.estado) ? "overdue" : "planned";
export default function Calendario({ mantenimientos, activos, puedeEditar = true }) {
  const hoy = new Date();
  const [mes,setMes] = useState(hoy.getMonth());
  const [anio,setAnio] = useState(hoy.getFullYear());
  const [seleccion,setSeleccion] = useState(iso(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()));
  const mapa = new Map();
  mantenimientos.forEach(m => {const actuales = mapa.get(m.fechaProgramada) || []; mapa.set(m.fechaProgramada,[...actuales,m]);});
  const primerDia = new Date(anio,mes,1).getDay();
  const inicio = (primerDia+6)%7;
  const diasDelMes = new Date(anio,mes+1,0).getDate();
  const celdas = Array.from({length: Math.ceil((inicio+diasDelMes)/7)*7},(_,indice) => {
    const dia = indice-inicio+1;
    return dia>0 && dia<=diasDelMes ? { dia,fecha:iso(anio,mes,dia) } : null;
  });
  const mover = pasos => {
    const nueva = new Date(anio,mes+pasos,1);
    setMes(nueva.getMonth());setAnio(nueva.getFullYear());setSeleccion(iso(nueva.getFullYear(),nueva.getMonth(),1));
  };
  const irHoy = () => {setMes(hoy.getMonth());setAnio(hoy.getFullYear());setSeleccion(iso(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()));};
  const titulo = new Intl.DateTimeFormat("es-PE",{month:"long",year:"numeric"}).format(new Date(anio,mes,1));
  const eventos = mapa.get(seleccion) || [];
  const activosPorId = new Map(activos.map(a => [a.id,a]));
  const cantidadMes = mantenimientos.filter(m => m.fechaProgramada.startsWith(`${anio}-${String(mes+1).padStart(2,"0")}`)).length;
  return <div>
    <div className="cabecera-pagina"><div className="titulo-pagina"><p>PLANIFICACIÓN VISUAL</p><h1>Calendario de mantenimientos</h1><span>Explora las intervenciones por día y distingue las que necesitan atención.</span></div>{puedeEditar && <Link to="/mantenimientos/nuevo" className="boton-principal enlace-boton"><Icon name="plus" size={17}/> Programar</Link>}</div>
    <div className="calendar-layout"><section className="panel calendar-panel" aria-label="Calendario mensual">
      <div className="calendar-heading"><div><span className="eyebrow">{cantidadMes} trabajo(s) en este mes</span><h2>{titulo.charAt(0).toUpperCase()+titulo.slice(1)}</h2></div><div className="calendar-controls"><button aria-label="Mes anterior" onClick={() => mover(-1)} type="button"><Icon name="previous" size={19}/></button><button onClick={irHoy} type="button">Hoy</button><button aria-label="Mes siguiente" onClick={() => mover(1)} type="button"><Icon name="chevron" size={19}/></button></div></div>
      <div className="calendar-grid">{diasSemana.map(d => <div key={d} className="calendar-weekday">{d}</div>)}
        {celdas.map((celda,indice) => <div key={indice} className="calendar-cell-wrap">{celda && <button type="button" aria-pressed={seleccion === celda.fecha} aria-label={`${formatearFecha(celda.fecha)}, ${(mapa.get(celda.fecha) || []).length} mantenimientos`} onClick={() => setSeleccion(celda.fecha)} className={`calendar-day ${seleccion === celda.fecha ? "selected" : ""} ${celda.fecha === iso(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()) ? "today" : ""}`}><span>{celda.dia}</span><div className="calendar-dots">{(mapa.get(celda.fecha) || []).slice(0,3).map(m => <i key={m.id} className={`dot-${clases(m)}`}/>)}</div>{(mapa.get(celda.fecha) || []).length>3 && <small>+{(mapa.get(celda.fecha) || []).length-3}</small>}</button>}</div>)}
      </div><div className="calendar-legend"><span><i className="dot-overdue"/> Vencido</span><span><i className="dot-planned"/> Programado / en proceso</span><span><i className="dot-done"/> Finalizado</span><span><i className="dot-canceled"/> Cancelado</span></div>
    </section><aside className="panel calendar-details"><span className="eyebrow">DETALLE DEL DÍA</span><h2>{formatearFecha(seleccion)}</h2><p>{eventos.length} intervenciones registradas</p>
      {eventos.length ? <div className="calendar-events">{eventos.map(m => <article className={`calendar-event ${clases(m)}`} key={m.id}><span className="event-type">{m.tipo} · {m.estado}</span><h3>{activosPorId.get(m.activoId)?.nombre || "Activo no encontrado"}</h3><p>{m.descripcion}</p><small>{m.tecnico}</small><Link to={`/mantenimientos/${m.id}`} className="accion ver">Ver detalle</Link></article>)}</div> : <div className="empty-state compact"><Icon name="calendar" size={26}/><h3>Día sin intervenciones</h3><p>Selecciona otro día o programa una revisión.</p></div>}
      <Link className="quick-outline enlace-boton" to="/mantenimientos">Ver todos los mantenimientos <Icon name="arrow" size={16}/></Link>
    </aside></div>
  </div>;
}
