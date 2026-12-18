import { useState } from "react";
import { Link } from "react-router-dom";
import useToast from "../components/useToast";
import Icon from "../components/Icon";
import { normalizar, ordenarDatos } from "../utils/tablas";
import { diasHasta, ESTADOS_PENDIENTES, formatearFecha } from "../utils/mantenimientos";

const TAMANIO = 8;
const badge = { "Programado":"programado", "En proceso":"proceso", "Finalizado":"finalizado", "Cancelado":"cancelado" };
export default function Mantenimientos({ mantenimientos, activos, eliminarMantenimiento, puedeEditar = true }) {
  const avisar = useToast();
  const [busqueda,setBusqueda] = useState("");
  const [tipo,setTipo] = useState("");
  const [estado,setEstado] = useState("");
  const [urgencia,setUrgencia] = useState("");
  const [desde,setDesde] = useState("");
  const [hasta,setHasta] = useState("");
  const [orden,setOrden] = useState("fecha-asc");
  const [pagina,setPagina] = useState(1);
  const [eliminando,setEliminando] = useState(null);
  const cambiar = (set,v) => {set(v);setPagina(1);};
  const porId = new Map(activos.map(a => [a.id,a]));
  const opcionesOrden = { "fecha-asc":["fechaProgramada",1], "fecha-desc":["fechaProgramada",-1], "tipo-asc":["tipo",1], "estado-asc":["estado",1], "costo-desc":["costo",-1] };
  const filtrados = ordenarDatos(mantenimientos.filter(m => {
    const a = porId.get(m.activoId);
    const dias = diasHasta(m.fechaProgramada);
    const pendiente = ESTADOS_PENDIENTES.includes(m.estado);
    const cumpleUrgencia = !urgencia || (urgencia === "vencidos" && pendiente && dias !== null && dias < 0) || (urgencia === "proximos" && pendiente && dias !== null && dias >= 0 && dias <= 7) || (urgencia === "pendientes" && pendiente);
    return normalizar(`${a?.codigo} ${a?.nombre} ${m.tecnico} ${m.descripcion}`).includes(normalizar(busqueda)) &&
      (!tipo || m.tipo === tipo) && (!estado || m.estado === estado) && cumpleUrgencia &&
      (!desde || m.fechaProgramada >= desde) && (!hasta || m.fechaProgramada <= hasta);
  }), ...opcionesOrden[orden]);
  const totalPaginas = Math.max(1,Math.ceil(filtrados.length/TAMANIO));
  const actual = Math.min(pagina,totalPaginas);
  const visibles = filtrados.slice((actual-1)*TAMANIO,actual*TAMANIO);
  const reset = () => {setBusqueda("");setTipo("");setEstado("");setUrgencia("");setDesde("");setHasta("");setOrden("fecha-asc");setPagina(1);};
  const borrar = async m => {
    if (!window.confirm("¿Eliminar definitivamente este mantenimiento?")) return;
    setEliminando(m.id);
    try {
      await eliminarMantenimiento(m.id);
      avisar("Mantenimiento eliminado.");
    } catch (error) {
      avisar(error.message || "No se pudo eliminar el mantenimiento.", "error");
    } finally { setEliminando(null); }
  };
  return <div><div className="cabecera-pagina"><div className="titulo-pagina"><p>CONTROL TÉCNICO</p><h1>Mantenimientos</h1><span>Programa, consulta y da seguimiento a todas las intervenciones.</span></div><div className="acciones-superiores"><Link className="boton-editar enlace-boton" to="/calendario"><Icon name="calendar" size={17}/> Ver calendario</Link>{puedeEditar && <Link className="boton-principal enlace-boton" to="/mantenimientos/nuevo"><Icon name="plus" size={17}/> Programar mantenimiento</Link>}</div></div>
    <div className="panel filtros-activos filtros-extendidos">
      <div><label htmlFor="mt-buscar">Buscar</label><input id="mt-buscar" type="search" placeholder="Equipo, técnico o descripción…" value={busqueda} onChange={e => cambiar(setBusqueda,e.target.value)}/></div>
      <div><label htmlFor="mt-tipo">Tipo</label><select id="mt-tipo" value={tipo} onChange={e => cambiar(setTipo,e.target.value)}><option value="">Todos</option><option>Preventivo</option><option>Correctivo</option></select></div>
      <div><label htmlFor="mt-estado">Estado</label><select id="mt-estado" value={estado} onChange={e => cambiar(setEstado,e.target.value)}><option value="">Todos</option>{["Programado","En proceso","Finalizado","Cancelado"].map(x => <option key={x}>{x}</option>)}</select></div>
      <div><label htmlFor="mt-urgencia">Prioridad</label><select id="mt-urgencia" value={urgencia} onChange={e => cambiar(setUrgencia,e.target.value)}><option value="">Todas</option><option value="vencidos">Vencidos</option><option value="proximos">Próximos 7 días</option><option value="pendientes">Pendientes</option></select></div>
      <div><label htmlFor="mt-desde">Desde</label><input id="mt-desde" type="date" value={desde} max={hasta || undefined} onChange={e => cambiar(setDesde,e.target.value)}/></div>
      <div><label htmlFor="mt-hasta">Hasta</label><input id="mt-hasta" type="date" value={hasta} min={desde || undefined} onChange={e => cambiar(setHasta,e.target.value)}/></div>
      <div><label htmlFor="mt-orden">Ordenar</label><select id="mt-orden" value={orden} onChange={e => cambiar(setOrden,e.target.value)}><option value="fecha-asc">Fecha más antigua</option><option value="fecha-desc">Fecha más reciente</option><option value="tipo-asc">Tipo A–Z</option><option value="estado-asc">Estado A–Z</option><option value="costo-desc">Mayor costo</option></select></div>
      <button type="button" className="filter-clear" onClick={reset}>Limpiar filtros</button>
    </div>
    <div className="resultado-filtros">Mostrando {filtrados.length} de {mantenimientos.length} mantenimientos · Página {actual} de {totalPaginas}</div>
    <div className="contenedor-tabla"><table className="tabla-activos responsive-table"><thead><tr><th>Activo</th><th>Tipo</th><th>Fecha programada</th><th>Técnico</th><th>Costo</th><th>Estado / alerta</th><th>Acciones</th></tr></thead><tbody>
      {visibles.length ? visibles.map(m => {
        const a = porId.get(m.activoId);
        const dias = diasHasta(m.fechaProgramada);
        const vencido = ESTADOS_PENDIENTES.includes(m.estado) && dias !== null && dias < 0;
        return <tr key={m.id}><td data-label="Activo"><div className="nombre-activo"><strong>{a ? <Link className="table-name-link" to={`/activos/${a.id}`}>{a.nombre}</Link> : "Activo no encontrado"}</strong><span>{a?.codigo || "—"}</span></div></td><td data-label="Tipo">{m.tipo}</td><td data-label="Fecha programada">{formatearFecha(m.fechaProgramada)}</td><td data-label="Técnico">{m.tecnico}</td><td data-label="Costo">S/ {Number(m.costo || 0).toFixed(2)}</td><td data-label="Estado"><span className={`estado-mantenimiento ${badge[m.estado]}`}>{m.estado}</span>{vencido && <small className="overdue-inline">Vencido</small>}</td><td data-label="Acciones" className="mobile-td-actions"><div className="acciones-tabla"><Link to={`/mantenimientos/${m.id}`} className="accion ver">Ver</Link>{puedeEditar && <Link to={`/mantenimientos/${m.id}/editar`} className="accion editar">Editar</Link>}{puedeEditar && <button type="button" className="accion eliminar" disabled={eliminando !== null} onClick={() => borrar(m)}>{eliminando === m.id ? "Eliminando…" : "Eliminar"}</button>}</div></td></tr>;
      }) : <tr className="table-empty-row"><td colSpan="7"><div className="empty-state compact"><Icon name="calendar" size={30}/><h3>No hay mantenimientos con esos criterios</h3><p>Prueba otra fecha, estado o búsqueda.</p><button type="button" className="boton-editar" onClick={reset}>Ver todos</button></div></td></tr>}
    </tbody></table></div>
    {totalPaginas>1 && <div className="pager"><button type="button" disabled={actual===1} onClick={() => setPagina(actual-1)}>← Anterior</button><span>Página {actual} de {totalPaginas}</span><button type="button" disabled={actual===totalPaginas} onClick={() => setPagina(actual+1)}>Siguiente →</button></div>}
    <div className="help-inline"><Icon name="info" size={17}/> Las alertas vencidas se calculan según la fecha programada. Un registro solo se considera realizado cuando su estado es <strong>Finalizado</strong>.</div>
  </div>;
}
