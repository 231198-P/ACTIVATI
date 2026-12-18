import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { formatearFecha } from '../utils/mantenimientos';
export default function DetalleMantenimiento({activos,mantenimientos,puedeEditar}) {
  const {id}=useParams();
  const m=mantenimientos.find(x=>String(x.id)===id);
  if(!m)return <div className="panel"><h2>Mantenimiento no encontrado</h2><Link to="/mantenimientos">Volver</Link></div>;
  const activo=activos.find(a=>a.id===m.activoId);
  const datos=[['Equipo',activo?`${activo.codigo} — ${activo.nombre}`:'No disponible'],['Tipo',m.tipo],['Programado',formatearFecha(m.fechaProgramada)],['Realizado',m.fechaRealizada?formatearFecha(m.fechaRealizada):'Pendiente'],['Técnico',m.tecnico],['Estado',m.estado],['Costo',`S/ ${Number(m.costo||0).toFixed(2)}`]];
  return <div><div className="cabecera-pagina"><div className="titulo-pagina"><p>HISTORIAL TÉCNICO</p><h1>Mantenimiento #{m.id}</h1><span>Consulta la intervención y su estado actual.</span></div><div className="acciones-superiores"><Link to="/mantenimientos" className="boton-cancelar enlace-boton">← Volver</Link>{puedeEditar&&<Link to={`/mantenimientos/${id}/editar`} className="boton-principal enlace-boton"><Icon name="maintenance" size={16}/> Editar</Link>}</div></div><section className="detalle-activo"><div className="detalle-cabecera"><h2>Datos de intervención</h2></div><div className="detalle-grid">{datos.map(([k,v])=><div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div></section><section className="panel" style={{padding:24,marginTop:20}}><h2>Descripción del trabajo</h2><p>{m.descripcion}</p>{activo&&<Link to={`/activos/${activo.id}`} className="boton-editar enlace-boton">Ver ficha del activo</Link>}</section></div>;
}
