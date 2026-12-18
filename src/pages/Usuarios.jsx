import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import useToast from '../components/useToast';
import Icon from '../components/Icon';

const vacio={nombre:'',correo:'',clave:'',rol:'lector',activo:true};
const roles={admin:'Administrador',operador:'Operador',lector:'Lector'};
export default function Usuarios({actual}) {
  const [usuarios,setUsuarios]=useState([]);const [cargando,setCargando]=useState(true);
  const [editando,setEditando]=useState(null);const [form,setForm]=useState(vacio);
  const [guardando,setGuardando]=useState(false);const [error,setError]=useState('');
  const notify=useToast();
  const recargar=useCallback(async()=>{setCargando(true);try{setUsuarios(await api.listarUsuarios());}catch(error){notify(error.message,'error');}finally{setCargando(false);}},[notify]);
  useEffect(()=>{void Promise.resolve().then(recargar);},[recargar]);
  const abrir=u=>{setError('');setEditando(u?.id||0);setForm(u?{...u,clave:''}:{...vacio});};
  const enviar=async e=>{
    e.preventDefault();setError('');setGuardando(true);
    try {
      if(editando)await api.actualizarUsuario(editando,form);
      else await api.crearUsuario(form);
      notify(editando?'Usuario actualizado.':'Usuario registrado.');setEditando(null);await recargar();
    }catch(error){setError(error.message);}finally{setGuardando(false);}
  };
  return <div className="v3-users-page">
    <div className="cabecera-pagina"><div className="titulo-pagina"><p>ADMINISTRACIÓN</p><h1>Usuarios y permisos</h1><span>Controla quién puede consultar, modificar o administrar ACTIVATI.</span></div><button type="button" className="boton-principal" onClick={()=>abrir(null)}><Icon name="plus" size={17}/> Nuevo usuario</button></div>
    <div className="v3-roles-grid">
      {[['admin','Acceso completo y gestión de cuentas'],['operador','Consulta y modificaciones de activos y mantenimientos'],['lector','Consulta de inventario, calendario y reportes']].map(([rol,texto])=><div className="panel v3-rol-card" key={rol}><Icon name={rol==='admin'?'shield':'user'} size={24}/><strong>{roles[rol]}</strong><p>{texto}</p></div>)}
    </div>
    <div className="contenedor-tabla"><table className="tabla-activos responsive-table"><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
      {cargando?<tr className="table-empty-row"><td colSpan="5">Cargando usuarios…</td></tr>:usuarios.map(u=><tr key={u.id}><td data-label="Nombre"><strong>{u.nombre}</strong>{actual?.id===u.id?' (tu cuenta)':''}</td><td data-label="Correo">{u.correo}</td><td data-label="Rol"><span className="v3-user-role">{roles[u.rol]}</span></td><td data-label="Estado"><span className={`estado ${u.activo?'operativo':'baja'}`}>{u.activo?'Activo':'Desactivado'}</span></td><td data-label="Acciones" className="mobile-td-actions"><button type="button" className="accion editar" onClick={()=>abrir(u)}>Editar</button></td></tr>)}
    </tbody></table></div>
    {editando!==null&&<div className="v3-modal-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setEditando(null);}}>
      <form className="panel v3-modal" onSubmit={enviar} aria-label="Formulario de usuario"><div className="v3-modal-head"><h2>{editando?'Editar usuario':'Nuevo usuario'}</h2><button type="button" onClick={()=>setEditando(null)} aria-label="Cerrar"><Icon name="close" size={20}/></button></div>
        <label htmlFor="u-nombre">Nombre completo</label><input id="u-nombre" required maxLength="120" value={form.nombre} onChange={e=>setForm(x=>({...x,nombre:e.target.value}))}/>
        <label htmlFor="u-correo">Correo</label><input id="u-correo" required type="email" maxLength="190" value={form.correo} onChange={e=>setForm(x=>({...x,correo:e.target.value}))}/>
        <label htmlFor="u-rol">Perfil</label><select id="u-rol" value={form.rol} disabled={actual?.id===editando} onChange={e=>setForm(x=>({...x,rol:e.target.value}))}>{Object.entries(roles).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        <label htmlFor="u-clave">{editando?'Nueva contraseña (opcional)':'Contraseña inicial'}</label><input id="u-clave" type="password" minLength="12" maxLength="128" required={!editando} autoComplete="new-password" value={form.clave} placeholder="Mínimo 12 caracteres" onChange={e=>setForm(x=>({...x,clave:e.target.value}))}/>
        {editando!==0 && editando!==actual?.id && <label className="v3-check"><input type="checkbox" checked={Boolean(form.activo)} onChange={e=>setForm(x=>({...x,activo:e.target.checked}))}/> Cuenta activa</label>}
        {error&&<p className="v3-error" role="alert">{error}</p>}
        <div className="acciones-formulario"><button type="button" className="boton-cancelar" onClick={()=>setEditando(null)}>Cancelar</button><button className="boton-principal" disabled={guardando}>{guardando?'Guardando…':'Guardar usuario'}</button></div>
      </form>
    </div>}
  </div>;
}
