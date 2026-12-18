import { useState } from "react";
import { Link } from "react-router-dom";
import useToast from "../components/useToast";
import Icon from "../components/Icon";
import { normalizar, ordenarDatos } from "../utils/tablas";

const TAMANIO = 8;
export default function Activos({ activos, mantenimientos, eliminarActivo, puedeEditar = true }) {
  const notify = useToast();
  const [busqueda,setBusqueda] = useState("");
  const [estado,setEstado] = useState("");
  const [categoria,setCategoria] = useState("");
  const [area,setArea] = useState("");
  const [orden,setOrden] = useState("codigo-asc");
  const [pagina,setPagina] = useState(1);
  const [eliminando,setEliminando] = useState(null);
  const setFiltro = (set, valor) => { set(valor); setPagina(1); };
  const opciones = (campo) => [...new Set(activos.map(a => a[campo]).filter(Boolean))].sort((a,b) => a.localeCompare(b,"es"));
  const camposOrden = { "codigo-asc":["codigo",1],"codigo-desc":["codigo",-1],"nombre-asc":["nombre",1],"nombre-desc":["nombre",-1],"area-asc":["area",1],"estado-asc":["estado",1] };
  const filtrados = ordenarDatos(activos.filter(a => normalizar(`${a.codigo} ${a.nombre} ${a.categoria} ${a.marca} ${a.modelo} ${a.responsable} ${a.area}`).includes(normalizar(busqueda)) &&
    (!estado || a.estado === estado) && (!categoria || a.categoria === categoria) && (!area || a.area === area)), ...camposOrden[orden]);
  const totalPaginas = Math.max(1,Math.ceil(filtrados.length/TAMANIO));
  const actual = Math.min(pagina,totalPaginas);
  const visibles = filtrados.slice((actual-1)*TAMANIO,actual*TAMANIO);
  const confirmar = async a => {
    const cantidad = mantenimientos.filter(m => m.activoId === a.id).length;
    if (cantidad) { notify(`No se puede eliminar ${a.codigo}: tiene ${cantidad} mantenimiento(s) asociado(s). Revisa su historial.`, "error"); return; }
    if (!window.confirm(`¿Eliminar definitivamente ${a.codigo} — ${a.nombre}?`)) return;
    setEliminando(a.id);
    try {
      await eliminarActivo(a.id);
      notify("Activo eliminado correctamente.");
    } catch (error) {
      notify(error.message || "No se pudo eliminar el activo.", "error");
    } finally { setEliminando(null); }
  };
  return <div><div className="cabecera-pagina"><div className="titulo-pagina"><p>GESTIÓN INSTITUCIONAL</p><h1>Activos y equipos</h1><span>Explora, filtra y organiza el inventario.</span></div>{puedeEditar && <Link to="/activos/nuevo" className="boton-principal enlace-boton"><Icon name="plus" size={16}/> Registrar activo</Link>}</div>
    <div className="panel filtros-activos filtros-extendidos">
      <div><label htmlFor="busca-activo">Buscar</label><input id="busca-activo" type="search" placeholder="Código, nombre, marca o responsable…" value={busqueda} onChange={e => setFiltro(setBusqueda,e.target.value)}/></div>
      <div><label htmlFor="f-estado">Estado</label><select id="f-estado" value={estado} onChange={e => setFiltro(setEstado,e.target.value)}><option value="">Todos</option>{opciones("estado").map(x => <option key={x}>{x}</option>)}</select></div>
      <div><label htmlFor="f-categoria">Categoría</label><select id="f-categoria" value={categoria} onChange={e => setFiltro(setCategoria,e.target.value)}><option value="">Todas</option>{opciones("categoria").map(x => <option key={x}>{x}</option>)}</select></div>
      <div><label htmlFor="f-area">Área</label><select id="f-area" value={area} onChange={e => setFiltro(setArea,e.target.value)}><option value="">Todas</option>{opciones("area").map(x => <option key={x}>{x}</option>)}</select></div>
      <div><label htmlFor="a-orden">Ordenar</label><select id="a-orden" value={orden} onChange={e => setFiltro(setOrden,e.target.value)}><option value="codigo-asc">Código A–Z</option><option value="codigo-desc">Código Z–A</option><option value="nombre-asc">Nombre A–Z</option><option value="nombre-desc">Nombre Z–A</option><option value="area-asc">Área A–Z</option><option value="estado-asc">Estado A–Z</option></select></div>
      <button className="filter-clear" type="button" onClick={() => {setBusqueda("");setEstado("");setCategoria("");setArea("");setOrden("codigo-asc");setPagina(1);}}>Limpiar filtros</button>
    </div>
    <div className="resultado-filtros">Mostrando {filtrados.length} de {activos.length} activos · Página {actual} de {totalPaginas}</div>
    <div className="contenedor-tabla"><table className="tabla-activos responsive-table"><thead><tr><th>Código</th><th>Activo</th><th>Categoría</th><th>Área</th><th>Responsable</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
      {visibles.length ? visibles.map(a => <tr key={a.id}><td data-label="Código"><strong>{a.codigo}</strong></td><td data-label="Activo"><div className="nombre-activo"><strong>{a.nombre}</strong><span>{a.marca} {a.modelo}</span></div></td><td data-label="Categoría">{a.categoria}</td><td data-label="Área">{a.area}</td><td data-label="Responsable">{a.responsable || "Sin asignar"}</td><td data-label="Estado"><span className={`estado ${a.estado === "Operativo" ? "operativo" : a.estado === "En mantenimiento" ? "mantenimiento" : a.estado === "Fuera de servicio" ? "fuera-servicio" : "baja"}`}>{a.estado}</span></td><td data-label="Acciones" className="mobile-td-actions"><div className="acciones-tabla"><Link className="accion ver" to={`/activos/${a.id}`}>Ver</Link>{puedeEditar && <Link className="accion editar" to={`/activos/${a.id}/editar`}>Editar</Link>}{puedeEditar && <button type="button" className="accion eliminar" disabled={eliminando !== null} onClick={() => confirmar(a)}>{eliminando === a.id ? "Eliminando…" : "Eliminar"}</button>}</div></td></tr>) : <tr className="table-empty-row"><td colSpan="7"><div className="empty-state compact"><Icon name="folder" size={28}/><h3>No hay activos para estos filtros</h3><p>Cambia la búsqueda o limpia los filtros.</p><button type="button" className="boton-editar" onClick={() => {setBusqueda("");setEstado("");setCategoria("");setArea("");setPagina(1);}}>Ver todos</button></div></td></tr>}
    </tbody></table></div>
    {totalPaginas > 1 && <div className="pager"><button disabled={actual===1} onClick={() => setPagina(actual-1)} type="button">← Anterior</button><span>Página {actual} de {totalPaginas}</span><button disabled={actual===totalPaginas} onClick={() => setPagina(actual+1)} type="button">Siguiente →</button></div>}
    <div className="help-inline"><Icon name="info" size={17}/> Los activos con mantenimientos asociados no se pueden eliminar. Puedes consultar sus intervenciones desde <strong>Ver</strong>.</div>
  </div>;
}
