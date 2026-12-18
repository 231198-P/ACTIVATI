import { useState } from "react";
import Icon from "../components/Icon";
import { descargarCSV } from "../utils/exportar";

const colores = ["#286bf4", "#06b6d4", "#8064e9", "#f0a437", "#12b891", "#f15d7c", "#8ca0bd", "#395681"];
const agrupar = (items,campo) => Object.entries(items.reduce((res,item) => ({ ...res, [item[campo] || "Sin asignar"]:(res[item[campo] || "Sin asignar"] || 0)+1 }),{})).sort((a,b) => b[1]-a[1]);
const moneda = valor => Number(valor).toLocaleString("es-PE",{style:"currency",currency:"PEN"});
function Distribucion({ titulo, datos, total }) {
  const max = Math.max(1, ...datos.map(([,n]) => n));
  return <section className="panel report-chart"><h2>{titulo}</h2>{datos.length ? <div className="report-bar-list">{datos.map(([label,n],i) => <div key={label} className="report-bar-row"><div className="report-bar-head"><span>{label}</span><strong>{n} · {total ? Math.round(n/total*100) : 0}%</strong></div><div className="report-bar-track"><span style={{width:`${n/max*100}%`, background:colores[i%colores.length]}}/></div></div>)}</div> : <p>Aún no hay registros para este gráfico.</p>}</section>;
}
export default function Reportes({ activos, mantenimientos }) {
  const anios = [...new Set(mantenimientos.map(m => Number(m.fechaProgramada?.slice(0,4))).filter(Number.isFinite))].sort((a,b) => b-a);
  const [anio,setAnio] = useState("todos");
  const filtrados = mantenimientos.filter(m => anio === "todos" || m.fechaProgramada.startsWith(anio));
  const totalCosto = filtrados.reduce((sum,m) => sum+Number(m.costo||0),0);
  const finalizados = filtrados.filter(m => m.estado === "Finalizado");
  const cantidad = filtrados.length;
  const porId = new Map(activos.map(a => [a.id,a]));
  const exportarActivos = () => descargarCSV("activati_inventario.csv",["Código","Nombre","Categoría","Marca","Modelo","Serie","Área","Responsable","Estado","Adquisición"],activos.map(a => [a.codigo,a.nombre,a.categoria,a.marca,a.modelo,a.serie,a.area,a.responsable,a.estado,a.fechaAdquisicion]));
  const exportarMantenimientos = () => descargarCSV("activati_mantenimientos.csv",["Equipo","Código de equipo","Tipo","Fecha programada","Fecha realizada","Técnico","Descripción","Costo registrado (PEN)","Estado"],filtrados.map(m => [porId.get(m.activoId)?.nombre || "No encontrado",porId.get(m.activoId)?.codigo || "—",m.tipo,m.fechaProgramada,m.fechaRealizada,m.tecnico,m.descripcion,m.costo,m.estado]));
  const meses = Array.from({length:12},(_,i) => ({mes:new Intl.DateTimeFormat("es-PE",{month:"short"}).format(new Date(2026,i,1)), numero:i+1}));
  const barrasMes = anio === "todos" ? null : meses.map(({mes,numero}) => ({mes, total:filtrados.filter(m => Number(m.fechaProgramada.slice(5,7)) === numero).length}));
  return <div>
    <div className="cabecera-pagina"><div className="titulo-pagina"><p>ANÁLISIS OPERATIVO</p><h1>Reportes y estadísticas</h1><span>Panorama del inventario y las intervenciones consultadas desde el servidor.</span></div><div className="report-actions"><button type="button" className="boton-editar" onClick={exportarActivos}><Icon name="download" size={17}/> Exportar activos CSV</button><button type="button" className="boton-principal" onClick={exportarMantenimientos}><Icon name="download" size={17}/> Exportar mantenimientos CSV</button></div></div>
    <div className="panel report-toolbar"><label htmlFor="reporte-anio">Período de mantenimientos</label><select id="reporte-anio" value={anio} onChange={e => setAnio(e.target.value)}><option value="todos">Todos los años</option>{anios.map(y => <option key={y} value={y}>{y}</option>)}</select><p>El filtro afecta a las cifras de mantenimiento y a su exportación. El inventario siempre muestra el estado actual.</p></div>
    <div className="report-kpis"><div className="panel"><span>Activos registrados</span><strong>{activos.length}</strong><small>Inventario actual</small></div><div className="panel"><span>Intervenciones</span><strong>{cantidad}</strong><small>Período seleccionado</small></div><div className="panel"><span>Finalizadas</span><strong>{finalizados.length}</strong><small>{cantidad ? Math.round(finalizados.length/cantidad*100) : 0}% de los trabajos</small></div><div className="panel"><span>Costos registrados</span><strong>{moneda(totalCosto)}</strong><small>Incluye presupuestos de trabajos pendientes</small></div></div>
    <div className="report-chart-grid"><Distribucion titulo="Activos por categoría" datos={agrupar(activos,"categoria")} total={activos.length}/><Distribucion titulo="Activos por estado" datos={agrupar(activos,"estado")} total={activos.length}/><Distribucion titulo="Mantenimientos por tipo" datos={agrupar(filtrados,"tipo")} total={cantidad}/><Distribucion titulo="Mantenimientos por estado" datos={agrupar(filtrados,"estado")} total={cantidad}/><Distribucion titulo="Activos por área" datos={agrupar(activos,"area")} total={activos.length}/>
      <section className="panel report-chart"><h2>{barrasMes ? `Intervenciones por mes · ${anio}` : "Distribución por año"}</h2>{barrasMes ? <div className="monthly-chart">{barrasMes.map(({mes,total}) => <div className="monthly-column" key={mes}><b>{total}</b><div><i style={{height:`${total ? Math.max(10,total/Math.max(1,...barrasMes.map(x=>x.total))*100) : 0}%`}}/></div><small>{mes}</small></div>)}</div> : <div className="report-bar-list">{agrupar(mantenimientos.map(m => ({anio:m.fechaProgramada.slice(0,4)})),"anio").map(([y,n],i) => <div className="report-bar-row" key={y}><div className="report-bar-head"><span>{y}</span><strong>{n}</strong></div><div className="report-bar-track"><span style={{width:`${n/Math.max(1,cantidad)*100}%`,background:colores[i%colores.length]}}/></div></div>)}</div>}</section>
    </div><div className="help-inline"><Icon name="info" size={18}/> Los reportes se calculan a partir de los registros recibidos desde la API. Los registros están almacenados en MySQL y permanecen disponibles al reiniciar el servidor. Los CSV reflejan los datos consultados.</div>
  </div>;
}
