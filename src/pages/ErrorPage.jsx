import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

const opciones = {
  '404': {
    codigo: '404', icono: 'folder', etiqueta: 'RUTA NO ENCONTRADA',
    titulo: 'Esta página no existe',
    descripcion: 'La dirección puede estar incompleta o la página pudo cambiar de ubicación. Tu información no se ha eliminado.'
  },
  conexion: {
    codigo: '!', icono: 'warning', etiqueta: 'PROBLEMA DE CONEXIÓN',
    titulo: 'No podemos cargar los datos',
    descripcion: 'No se pudo establecer comunicación con el servidor. Comprueba tu conexión y que Node.js y MySQL estén en funcionamiento.'
  },
  inesperado: {
    codigo: '!', icono: 'warning', etiqueta: 'ERROR INESPERADO',
    titulo: 'Algo no salió como esperábamos',
    descripcion: 'La página encontró un problema al mostrarse. Puedes recargarla y continuar. Si vuelve a ocurrir, informa al administrador.'
  }
};

export default function ErrorPage({ variant='404', compact=false, message='', onRetry }) {
  const contenido=opciones[variant]||opciones.inesperado;
  return <section className={`error-screen ${compact?'error-screen-compact':''}`} role={variant==='404'?'main':'alert'}>
    <div className="error-graphic" aria-hidden="true"><span className="error-graphic-ring"/><Icon name={contenido.icono} size={52}/><strong>{contenido.codigo}</strong></div>
    <p className="error-eyebrow">{contenido.etiqueta}</p>
    <h1>{contenido.titulo}</h1>
    <p className="error-description">{contenido.descripcion}</p>
    {import.meta.env.DEV && message && <p className="error-detail">Detalle técnico: {String(message).slice(0,240)}</p>}
    <div className="error-actions">
      {onRetry&&<button className="boton-principal" type="button" onClick={onRetry}><Icon name="refresh" size={17}/> Reintentar</button>}
      {!onRetry&&<button className="boton-principal" type="button" onClick={()=>window.location.reload()}><Icon name="refresh" size={17}/> Volver a cargar</button>}
      <Link className="boton-editar" to="/dashboard"><Icon name="dashboard" size={17}/> Panel principal</Link>
      <Link className="boton-cancelar" to="/">Ir al inicio</Link>
    </div>
    <p className="error-help">Si el problema continúa, revisa el Centro de Ayuda o contacta con el administrador del sistema.</p>
  </section>;
}
