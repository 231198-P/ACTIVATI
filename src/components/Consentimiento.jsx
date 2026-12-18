import {useEffect,useState,useRef} from 'react';
import {useLocation} from 'react-router-dom';
import {preferencia,guardarPreferencia,configurarAnalitica,activarAnalitica,desactivarAnalitica,medir} from '../services/analytics';
export default function Consentimiento(){
  const [habilitado,setHabilitado]=useState(false);
  const [eleccion,setEleccion]=useState(preferencia);
  const [abierto,setAbierto]=useState(false);
  const {pathname}=useLocation();
  const ultimaVista=useRef('');
  useEffect(()=>{let vigente=true;configurarAnalitica().then(id=>{if(!vigente||!id)return;setHabilitado(true);if(preferencia()==='aceptar')activarAnalitica();});return()=>{vigente=false;};},[]);
  useEffect(()=>{if(!habilitado||eleccion!=='aceptar'){ultimaVista.current='';return;}if(pathname==='/'&&ultimaVista.current!=='/')medir('page_view');ultimaVista.current=pathname;},[habilitado,eleccion,pathname]);
  function decidir(valor){guardarPreferencia(valor);setEleccion(valor);setAbierto(false);if(valor==='aceptar'){if(eleccion!=='aceptar'){activarAnalitica();}}else desactivarAnalitica();}
  if(!habilitado)return null;
  return <aside className="v4-consent" aria-label="Preferencias de analítica">{!eleccion||abierto?<div><strong>Analítica opcional</strong><p>Con tu permiso, Google Analytics mide visitas y acciones generales. No enviamos nombres, correos ni identificadores de activos. Puedes rechazar sin afectar el uso del sistema.</p><div className="v4-consent-actions"><button type="button" onClick={()=>decidir('rechazar')}>Rechazar</button><button type="button" onClick={()=>decidir('aceptar')}>Aceptar analítica</button></div></div>:<button type="button" onClick={()=>setAbierto(true)}>Preferencias de analítica</button>}</aside>;
}
