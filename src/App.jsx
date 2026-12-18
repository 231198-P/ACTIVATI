import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ToastProvider from './components/ToastProvider';
import Dashboard from './pages/Dashboard';
import Landing from './pages/Landing';
import Login from './pages/Login';
import DetalleMantenimiento from './pages/DetalleMantenimiento';
import Usuarios from './pages/Usuarios';
import Activos from './pages/Activos';
import NuevoActivo from './pages/NuevoActivo';
import Mantenimientos from './pages/Mantenimientos';
import DetalleActivo from './pages/DetalleActivo';
import EditarActivo from './pages/EditarActivo';
import NuevoMantenimiento from './pages/NuevoMantenimiento';
import EditarMantenimiento from './pages/EditarMantenimiento';
import Calendario from './pages/Calendario';
import Reportes from './pages/Reportes';
import Ayuda from './pages/Ayuda';
import ErrorPage from './pages/ErrorPage';
import ErrorBoundary from './components/ErrorBoundary';
import {api} from './services/api';
import {medir} from './services/analytics';
import Consentimiento from './components/Consentimiento';
import {activosIniciales} from './data/activos';
import {mantenimientosIniciales} from './data/mantenimientos';
import './App.css';
import './responsive.css';

function App() {
  const [usuario,setUsuario]=useState(undefined);
  const [activos,setActivos]=useState([]);
  const [mantenimientos,setMantenimientos]=useState([]);
  const [cargando,setCargando]=useState(true);
  const [errorConexion,setErrorConexion]=useState('');
  const [sidebarCollapsed,setSidebarCollapsed]=useState(false);
  const [menuMovil,setMenuMovil]=useState(false);
  const [esMovil,setEsMovil]=useState(()=>window.matchMedia('(max-width: 900px)').matches);
  const location=useLocation();
  useEffect(()=>{
    const media=window.matchMedia('(max-width: 900px)');
    const cambio=()=>setEsMovil(media.matches);
    media.addEventListener('change',cambio);
    return ()=>media.removeEventListener('change',cambio);
  },[]);
  useEffect(()=>{
    if(!menuMovil||!esMovil)return;
    const anterior=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const cerrar=e=>{if(e.key==='Escape')setMenuMovil(false);};
    document.addEventListener('keydown',cerrar);
    return ()=>{document.body.style.overflow=anterior;document.removeEventListener('keydown',cerrar);};
  },[menuMovil,esMovil]);
  const cerrarMenu=()=>setMenuMovil(false);
  const alternarMenu=()=>esMovil?setMenuMovil(v=>!v):setSidebarCollapsed(v=>!v);
  const [tema,setTema]=useState(()=>{
    try{return window.localStorage.getItem('activati-tema')==='oscuro'?'oscuro':'claro';}
    catch{return 'claro';}
  });
  useEffect(()=>{
    document.documentElement.dataset.theme=tema;
    try{window.localStorage.setItem('activati-tema',tema);}catch{/* modo privado */}
  },[tema]);
  const alternarTema=()=>setTema(t=>t==='claro'?'oscuro':'claro');

  useEffect(()=>{
    let activo=true;
    api.me().then(u=>{if(activo)setUsuario(u);}).catch(()=>{if(activo)setUsuario(null);});
    const caducada=()=>{setUsuario(null);setActivos([]);setMantenimientos([]);setCargando(true);};
    window.addEventListener('activati-sesion-caducada',caducada);
    return ()=>{activo=false;window.removeEventListener('activati-sesion-caducada',caducada);};
  },[]);
  const cargarDatos=useCallback(async()=>{
    setCargando(true);setErrorConexion('');
    try{const datos=await api.cargarTodo();setActivos(datos.activos);setMantenimientos(datos.mantenimientos);}
    catch(error){setErrorConexion(error.message);}
    finally{setCargando(false);}
  },[]);
  useEffect(()=>{if(usuario)void Promise.resolve().then(cargarDatos);},[usuario,cargarDatos]);
  const ingresar=async datos=>{const u=await api.login(datos);setCargando(true);setUsuario(u);medir('login');return u;};
  const salir=async()=>{
    try{await api.logout();setUsuario(null);setActivos([]);setMantenimientos([]);setCargando(true);}
    catch(error){window.alert(error.message || 'No se pudo cerrar la sesión. Inténtalo de nuevo.');}
  };
  const puedeEditar=usuario?.rol==='admin'||usuario?.rol==='operador';
  const agregarActivo=async datos=>{const nuevo=await api.crearActivo(datos);setActivos(prev=>[...prev,nuevo]);medir('activo_creado');return nuevo;};
  const actualizarActivo=async(id,datos)=>{const nuevo=await api.actualizarActivo(id,datos);setActivos(prev=>prev.map(a=>a.id===nuevo.id?nuevo:a));return nuevo;};
  const eliminarActivo=async id=>{await api.eliminarActivo(id);setActivos(prev=>prev.filter(a=>a.id!==id));return true;};
  const agregarMantenimiento=async datos=>{const nuevo=await api.crearMantenimiento(datos);setMantenimientos(prev=>[...prev,nuevo]);medir('mantenimiento_programado');return nuevo;};
  const actualizarMantenimiento=async(id,datos)=>{const nuevo=await api.actualizarMantenimiento(id,datos);setMantenimientos(prev=>prev.map(m=>m.id===nuevo.id?nuevo:m));return nuevo;};
  const eliminarMantenimiento=async id=>{await api.eliminarMantenimiento(id);setMantenimientos(prev=>prev.filter(m=>m.id!==id));};
  const shell=usuario===undefined?<div className="v3-connecting" role="status">Comprobando sesión…</div>:
    !usuario?<Navigate to="/login" replace/>:
    <div className={`app ${sidebarCollapsed?'sidebar-collapsed':''} ${menuMovil&&esMovil?'mobile-menu-open':''}`}>
      {menuMovil&&esMovil&&<button type="button" className="mobile-nav-scrim" aria-label="Cerrar menú de navegación" onClick={cerrarMenu}/>}
      <Sidebar collapsed={sidebarCollapsed} usuario={usuario} onNavigate={cerrarMenu}/>
      <div className="workspace">
        <Topbar toggleSidebar={alternarMenu} mobileMenuOpen={menuMovil&&esMovil} isMobile={esMovil} desktopCollapsed={sidebarCollapsed} activos={activos} mantenimientos={mantenimientos} tema={tema} alternarTema={alternarTema} usuario={usuario} salir={salir}/>
        <main className="contenido" id="contenido-principal">
          {cargando?<section className="panel v2-network-state" role="status"><div className="v2-loader"/><h2>Conectando con ACTIVATI…</h2><p>Consultando los registros almacenados en MySQL.</p></section>:
           errorConexion?<ErrorPage variant="conexion" message={errorConexion} onRetry={cargarDatos} compact/>:
           <ErrorBoundary key={location.pathname}><Outlet/></ErrorBoundary>}
        </main>
        <footer className="workspace-footer"><span>© {new Date().getFullYear()} ACTIVATI</span><span>Gestión institucional de activos y mantenimientos</span></footer>
      </div>
    </div>;
  const soloEdicion=component=>puedeEditar?component:<Navigate to="/dashboard" replace/>;
  return <ToastProvider><Consentimiento/><Routes>
    <Route path="/" element={<Landing tema={tema} alternarTema={alternarTema} activos={activosIniciales.map(a=>({...a,responsable:'Responsable de ejemplo'}))} mantenimientos={mantenimientosIniciales.map(m=>({...m,tecnico:'Técnico de ejemplo'}))}/>}/>
    <Route path="/login" element={usuario?<Navigate to="/dashboard" replace/>:<Login ingresar={ingresar}/>}/>
    <Route element={shell}>
      <Route path="/dashboard" element={<Dashboard activos={activos} mantenimientos={mantenimientos} puedeEditar={puedeEditar}/>}/>
      <Route path="/activos" element={<Activos activos={activos} mantenimientos={mantenimientos} eliminarActivo={eliminarActivo} puedeEditar={puedeEditar}/>}/>
      <Route path="/activos/nuevo" element={soloEdicion(<NuevoActivo activos={activos} agregarActivo={agregarActivo}/>)}/>
      <Route path="/activos/:id" element={<DetalleActivo activos={activos} mantenimientos={mantenimientos} eliminarActivo={eliminarActivo} puedeEditar={puedeEditar}/>}/>
      <Route path="/activos/:id/editar" element={soloEdicion(<EditarActivo activos={activos} actualizarActivo={actualizarActivo}/>)}/>
      <Route path="/calendario" element={<Calendario mantenimientos={mantenimientos} activos={activos} puedeEditar={puedeEditar}/>}/>
      <Route path="/reportes" element={<Reportes mantenimientos={mantenimientos} activos={activos}/>}/>
      <Route path="/ayuda" element={<Ayuda usuario={usuario}/>}/>
      <Route path="/usuarios" element={usuario?.rol==='admin'?<Usuarios actual={usuario}/>:<Navigate to="/dashboard" replace/>}/>
      <Route path="/mantenimientos" element={<Mantenimientos mantenimientos={mantenimientos} activos={activos} eliminarMantenimiento={eliminarMantenimiento} puedeEditar={puedeEditar}/>}/>
      <Route path="/mantenimientos/nuevo" element={soloEdicion(<NuevoMantenimiento activos={activos} agregarMantenimiento={agregarMantenimiento}/>)}/>
      <Route path="/mantenimientos/:id" element={<DetalleMantenimiento activos={activos} mantenimientos={mantenimientos} puedeEditar={puedeEditar}/>}/>
      <Route path="/mantenimientos/:id/editar" element={soloEdicion(<EditarMantenimiento mantenimientos={mantenimientos} activos={activos} actualizarMantenimiento={actualizarMantenimiento}/>)}/>
    </Route>
    <Route path="*" element={<ErrorPage variant="404"/>}/>
  </Routes></ToastProvider>;
}
export default App;
