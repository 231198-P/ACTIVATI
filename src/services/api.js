import {medir} from './analytics';
// Todas las operaciones de ACTIVATI pasan por Express, con sesión HTTP-only.
export class ErrorSolicitud extends Error {
  constructor(mensaje,estado,detalles) {super(mensaje);this.name='ErrorSolicitud';this.estado=estado;this.detalles=detalles;}
}
let csrf='';
async function solicitar(ruta,{method='GET',body,signal}={}) {
  let respuesta;
  try {
    respuesta=await fetch(`/api${ruta}`,{
      method,credentials:'same-origin',
      headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(['POST','PUT','DELETE','PATCH'].includes(method)&&ruta!=='/auth/login'?{'X-CSRF-Token':csrf}:{})},
      body:body===undefined?undefined:JSON.stringify(body),signal,
    });
  } catch(error) {
    if(error.name==='AbortError')throw error;
    throw new ErrorSolicitud('No fue posible conectar con ACTIVATI. Comprueba tu conexión o vuelve a intentarlo.',0);
  }
  if(respuesta.status===204)return null;
  const tipo=respuesta.headers.get('content-type')||'';
  const resultado=tipo.includes('application/json')?await respuesta.json().catch(()=>null):null;
  if(!respuesta.ok) {
    if(respuesta.status===401 && ruta!=='/auth/login' && ruta!=='/auth/me') {
      csrf='';window.dispatchEvent(new Event('activati-sesion-caducada'));
    }
    throw new ErrorSolicitud(resultado?.error||`Solicitud rechazada (${respuesta.status})`,respuesta.status,resultado?.detalles);
  }
  if(resultado===null)throw new ErrorSolicitud('La API devolvió una respuesta inesperada.',respuesta.status);
  return resultado;
}
const aceptarSesion=result=>{csrf=result.csrf;return result.usuario;};
export const api={
  me:async()=>aceptarSesion(await solicitar('/auth/me')),
  login:async(datos)=>aceptarSesion(await solicitar('/auth/login',{method:'POST',body:datos})),
  logout:async()=>{try{await solicitar('/auth/logout',{method:'POST',body:{}});}finally{csrf='';}},
  cargarTodo:async()=>{const [activos,mantenimientos]=await Promise.all([solicitar('/activos'),solicitar('/mantenimientos')]);
    if(!Array.isArray(activos)||!Array.isArray(mantenimientos))throw new ErrorSolicitud('Respuesta inesperada de MySQL.',500);
    return {activos,mantenimientos};},
  crearActivo:datos=>solicitar('/activos',{method:'POST',body:datos}),
  actualizarActivo:(id,datos)=>solicitar(`/activos/${id}`,{method:'PUT',body:datos}),
  eliminarActivo:id=>solicitar(`/activos/${id}`,{method:'DELETE'}),
  crearMantenimiento:datos=>solicitar('/mantenimientos',{method:'POST',body:datos}),
  actualizarMantenimiento:(id,datos)=>solicitar(`/mantenimientos/${id}`,{method:'PUT',body:datos}),
  eliminarMantenimiento:id=>solicitar(`/mantenimientos/${id}`,{method:'DELETE'}),
  listarUsuarios:()=>solicitar('/usuarios'),
  crearUsuario:async datos=>{const nuevo=await solicitar('/usuarios',{method:'POST',body:datos});medir('cuenta_creada');return nuevo;},
  actualizarUsuario:(id,datos)=>solicitar(`/usuarios/${id}`,{method:'PUT',body:datos}),
};
