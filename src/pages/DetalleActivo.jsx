import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useToast from "../components/useToast";
import { ESTADOS_PENDIENTES, diasHasta, formatearFecha } from "../utils/mantenimientos";
import Icon from "../components/Icon";

const moneda = (n) => `S/ ${Number(n || 0).toLocaleString("es-PE", { minimumFractionDigits:2, maximumFractionDigits:2 })}`;
export default function DetalleActivo({ activos, mantenimientos, eliminarActivo, puedeEditar = true }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [eliminando, setEliminando] = useState(false);
  const activo = activos.find(a => String(a.id) === id);
  if (!activo) return <div className="panel"><h2>Activo no encontrado</h2><p>Este equipo ya no existe.</p><Link to="/activos" className="boton-principal enlace-boton">Volver a activos</Link></div>;
  const historial = mantenimientos.filter(m => m.activoId === activo.id).sort((a,b) => b.fechaProgramada.localeCompare(a.fechaProgramada));
  const pendientes = historial.filter(m => ESTADOS_PENDIENTES.includes(m.estado));
  const eliminable = historial.length === 0;
  const campos = [
    ["Código", activo.codigo], ["Categoría", activo.categoria], ["Marca", activo.marca],
    ["Modelo", activo.modelo], ["Número de serie", activo.serie], ["Área", activo.area],
    ["Responsable", activo.responsable], ["Fecha de adquisición", formatearFecha(activo.fechaAdquisicion)],
  ];
  const eliminar = async () => {
    if (!eliminable) { notify(`No se puede eliminar: el equipo tiene ${historial.length} mantenimiento(s) asociado(s).`, "error"); return; }
    if (!window.confirm(`¿Eliminar definitivamente ${activo.codigo} — ${activo.nombre}?`)) return;
    setEliminando(true);
    try {
      await eliminarActivo(activo.id);
      notify("Activo eliminado correctamente.");
      navigate("/activos");
    } catch (error) {
      notify(error.message || "No se pudo eliminar el activo.", "error");
    } finally { setEliminando(false); }
  };
  return <div>
    <div className="cabecera-pagina"><div className="titulo-pagina"><p>FICHA INSTITUCIONAL</p><h1>{activo.nombre}</h1><span>Código {activo.codigo} · Historial y seguimiento del equipo</span></div>
      <div className="acciones-superiores"><Link to="/activos" className="boton-cancelar enlace-boton">← Volver</Link>{puedeEditar && <Link to={`/activos/${activo.id}/editar`} className="boton-editar enlace-boton">Editar</Link>}{puedeEditar && <button type="button" onClick={eliminar} disabled={eliminando} className="boton-eliminar">{eliminando ? "Eliminando…" : "Eliminar"}</button>}</div>
    </div>
    <div className="detail-summary-grid">
      <div className="panel detail-hero"><div className="detail-hero-icon"><Icon name="assets" size={29}/></div><div><span className="eyebrow">EQUIPO REGISTRADO</span><h2>{activo.nombre}</h2><p>Ubicado en {activo.area}</p></div><span className={`estado ${activo.estado === "Operativo" ? "operativo" : activo.estado === "En mantenimiento" ? "mantenimiento" : activo.estado === "Fuera de servicio" ? "fuera-servicio" : "baja"}`}>{activo.estado}</span></div>
      <div className="panel detail-mini"><span>Mantenimientos registrados</span><strong>{historial.length}</strong><small>{pendientes.length} por atender</small></div>
      <div className="panel detail-mini"><span>Costo registrado</span><strong>{moneda(historial.reduce((a,m) => a+Number(m.costo||0),0))}</strong><small>Estimados y realizados</small></div>
    </div>
    <section className="detalle-activo" aria-label="Características del activo"><div className="detalle-cabecera"><h2>Características del equipo</h2></div><div className="detalle-grid">{campos.map(([titulo, valor]) => <div key={titulo}><span>{titulo}</span><strong>{valor || "No especificado"}</strong></div>)}</div></section>
    <section className="panel history-section" aria-label="Historial de mantenimiento">
      <div className="section-head-inline"><div><span className="eyebrow">SEGUIMIENTO TÉCNICO</span><h2>Historial de mantenimientos</h2><p>Consulta las intervenciones vinculadas a este equipo, sin salir de su ficha.</p></div>
        {puedeEditar && <Link className="boton-principal enlace-boton" to={`/mantenimientos/nuevo?activoId=${activo.id}`}><Icon name="plus" size={16}/> Programar mantenimiento</Link>}
      </div>
      {!eliminable && <div className="integrity-note"><Icon name="shield" size={18}/> Para conservar la trazabilidad, no es posible eliminar un activo mientras tenga mantenimientos registrados.</div>}
      {historial.length === 0 ? <div className="empty-state"><Icon name="calendar" size={32}/><h3>Este activo aún no tiene intervenciones</h3><p>Programa el primer mantenimiento para empezar su historial.</p>{puedeEditar && <Link to={`/mantenimientos/nuevo?activoId=${activo.id}`} className="boton-editar enlace-boton">Programar primera revisión</Link>}</div> :
        <div className="history-list">{historial.map(m => {
          const vencido = ESTADOS_PENDIENTES.includes(m.estado) && diasHasta(m.fechaProgramada) < 0;
          return <article className="history-item" key={m.id}><div className={`history-symbol ${vencido ? "urgent" : ""}`}><Icon name={vencido ? "warning" : m.estado === "Finalizado" ? "check" : "tools"} size={20}/></div>
            <div className="history-content"><div className="history-title-row"><h3>{m.tipo} · {m.estado}</h3><span className={`estado-mantenimiento ${m.estado === "Finalizado" ? "finalizado" : m.estado === "En proceso" ? "proceso" : m.estado === "Cancelado" ? "cancelado" : "programado"}`}>{vencido ? "Vencido" : m.estado}</span></div>
              <p>{m.descripcion}</p><div className="history-meta"><span><Icon name="calendar" size={14}/> {formatearFecha(m.fechaProgramada)}</span><span><Icon name="user" size={14}/> {m.tecnico}</span><span>{moneda(m.costo)}</span>{m.fechaRealizada && <span>Realizado: {formatearFecha(m.fechaRealizada)}</span>}</div></div>
            {puedeEditar && <Link to={`/mantenimientos/${m.id}/editar`} className="accion editar">Editar</Link>}</article>;
        })}</div>}
    </section>
  </div>;
}
