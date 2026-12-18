import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';

export default function Login({ingresar}) {
  const [correo,setCorreo]=useState('');const [clave,setClave]=useState('');
  const [procesando,setProcesando]=useState(false);const [error,setError]=useState('');
  const navegar=useNavigate();
  const enviar=async evento=>{
    evento.preventDefault();setProcesando(true);setError('');
    try {await ingresar({correo,clave});navegar('/dashboard',{replace:true});}
    catch(error) {setError(error.message||'No se pudo iniciar sesión.');}
    finally {setProcesando(false);}
  };
  return <div className="v3-login-wrap">
    <div className="v3-login-card panel">
      <Link to="/" className="v3-login-brand"><span className="v3-login-mark"><Icon name="shield" size={27}/></span><strong>ACTIVA<span>TI</span></strong></Link>
      <span className="eyebrow">ACCESO INSTITUCIONAL</span>
      <h1>Bienvenido de nuevo</h1>
      <p>Inicia sesión para administrar activos, revisar mantenimientos y consultar tus reportes.</p>
      <form onSubmit={enviar} className="v3-login-form">
        <label htmlFor="correo">Correo electrónico</label>
        <input id="correo" type="email" value={correo} onChange={e=>setCorreo(e.target.value)} required autoComplete="username" placeholder="correo@institucion.pe"/>
        <label htmlFor="clave">Contraseña</label>
        <input id="clave" type="password" value={clave} onChange={e=>setClave(e.target.value)} required autoComplete="current-password" placeholder="Tu contraseña"/>
        {error&&<p className="v3-error" role="alert">{error}</p>}
        <button className="boton-principal" disabled={procesando} type="submit">{procesando?'Verificando…':'Ingresar al sistema'} <Icon name="arrow" size={17}/></button>
      </form>
      <div className="v3-login-footer"><Icon name="shield" size={16}/> Tus datos se guardan en MySQL y tu sesión está protegida.</div>
      <Link to="/" className="v3-login-back">← Volver a la portada</Link>
    </div>
    <div className="v3-login-art"><span className="eyebrow">GESTIÓN CONFIABLE</span><h2>Control institucional, ahora con persistencia real.</h2><p>Activos, mantenimientos, calendario y estadísticas en una misma plataforma.</p><div className="v3-login-orbit"><Icon name="assets" size={95}/></div></div>
  </div>;
}
