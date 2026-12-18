import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

const temas=[
  {icon:'dashboard',titulo:'Primeros pasos',resumen:'Conoce las secciones y el panel principal.',pasos:[
    ['Ingresa con tu cuenta','Utiliza el correo y la contraseña proporcionados por el administrador.'],
    ['Abre el Dashboard','Revisa los indicadores de equipos, mantenimientos y alertas vencidas.'],
    ['Consulta las notificaciones','Haz clic en la campana para revisar los mantenimientos que requieren atención.'],
  ],ruta:'/dashboard',accion:'Abrir Dashboard'},
  {icon:'assets',titulo:'Gestión de activos',resumen:'Registrar, consultar y actualizar equipos.',pasos:[
    ['Busca un equipo','Abre Activos y utiliza el buscador o los filtros de área, estado y categoría.'],
    ['Abre su ficha','Pulsa Ver para conocer los detalles y el historial de mantenimientos.'],
    ['Registra o edita','Si tienes permisos de operador o administrador, utiliza Registrar activo o Editar. El código debe ser único.'],
    ['Evita perder el historial','No es posible eliminar un activo que todavía tenga mantenimientos asociados.'],
  ],ruta:'/activos',accion:'Ir a Activos'},
  {icon:'maintenance',titulo:'Mantenimientos',resumen:'Planifica y registra intervenciones.',pasos:[
    ['Programa una revisión','Desde Mantenimientos selecciona Programar y elige un activo disponible.'],
    ['Completa los datos','Indica tipo, fecha programada, técnico, descripción y costo.'],
    ['Actualiza el estado','Cuando se complete, marca Finalizado y establece la fecha de realización.'],
    ['Consulta el historial','En la ficha del activo verás todas las intervenciones vinculadas.'],
  ],ruta:'/mantenimientos',accion:'Ir a Mantenimientos'},
  {icon:'calendar',titulo:'Calendario y alertas',resumen:'Detecta trabajos próximos o vencidos.',pasos:[
    ['Elige el mes','Utiliza las flechas del calendario para desplazarte entre meses.'],
    ['Selecciona un día','Consulta los trabajos y sus estados en la lista de esa fecha.'],
    ['Identifica las alertas','Se muestra vencido cuando un trabajo está pendiente y su fecha ya pasó.'],
  ],ruta:'/calendario',accion:'Ver Calendario'},
  {icon:'chart',titulo:'Reportes y exportación',resumen:'Consulta indicadores y descarga CSV.',pasos:[
    ['Abre Reportes','Encontrarás estadísticas de inventario, intervenciones y costos.'],
    ['Interpreta los gráficos','Distingue estados, áreas y tipos de mantenimiento.'],
    ['Exporta','Descarga CSV y ábrelo con Excel o con una hoja de cálculo.'],
  ],ruta:'/reportes',accion:'Ver Reportes'},
  {icon:'shield',titulo:'Usuarios y permisos',resumen:'Acceso seguro y perfiles de uso.',pasos:[
    ['Administrador','Puede gestionar cuentas y realizar todas las operaciones.'],
    ['Operador','Puede registrar, modificar y consultar equipos y mantenimientos.'],
    ['Lector','Puede revisar datos y reportes, pero no modificarlos.'],
    ['Persistencia','Los registros y usuarios se guardan en MySQL: no desaparecen al cerrar el navegador o reiniciar Node.js.'],
  ],ruta:'/usuarios',accion:'Administrar usuarios',soloAdmin:true},
];
const preguntas=[
  ['¿Olvidé mi contraseña, qué hago?','Solicita a un administrador que cambie tu contraseña desde Usuarios y permisos. Por ahora no hay recuperación mediante correo.'],
  ['¿Por qué no aparece Registrar o Editar?','El perfil lector es de solo consulta. Para realizar cambios necesita una cuenta con perfil operador o administrador.'],
  ['¿Qué sucede si se apaga la computadora?','Los registros ya están en MySQL. Al volver a encender MySQL y la aplicación puedes iniciar sesión y seguir trabajando.'],
  ['¿Por qué aparece una advertencia de mantenimiento vencido?','Se considera vencido un trabajo Programado o En proceso cuya fecha sea anterior a hoy.'],
  ['¿Por qué no puedo eliminar un equipo?','Los equipos que tienen mantenimientos asociados conservan su historial y no pueden eliminarse directamente.'],
  ['¿Cómo finalizo un trabajo?','Edita el mantenimiento, elige Finalizado e indica la fecha de realización.'],
  ['¿Dónde obtengo archivos para Excel?','En Reportes utiliza los botones de exportación CSV.'],
  ['¿Cómo verifico la API del sistema?','La documentación Swagger se encuentra en /api/docs, para usuarios autenticados. Es una herramienta de desarrollo, no necesaria para utilizar ACTIVATI.'],
];
export default function Ayuda({usuario}) {
  const visibles=temas.filter(t=>!t.soloAdmin||usuario?.rol==='admin');
  const [seleccion,setSeleccion]=useState(0);const [paso,setPaso]=useState(0);const [busqueda,setBusqueda]=useState('');
  const indice=Math.min(seleccion,visibles.length-1);const tema=visibles[indice];
  const faq=preguntas.filter(([p,r])=>`${p} ${r}`.toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es')));
  const seleccionar=i=>{setSeleccion(i);setPaso(0);};
  return <div className="v3-help">
    <div className="titulo-pagina"><p>CENTRO DE AYUDA</p><h1>Aprende a utilizar ACTIVATI</h1><span>Tutoriales cortos, instrucciones paso a paso y respuestas a tus preguntas.</span></div>
    <div className="v3-help-intro panel"><Icon name="help" size={30}/><div><strong>Tu guía, siempre disponible</strong><p>Selecciona un tema y avanza a tu ritmo. Puedes abrir cada módulo sin perder de vista lo que necesitas hacer.</p></div><span>6 temas</span></div>
    <div className="v3-help-layout">
      <nav className="v3-help-topics panel" aria-label="Temas de ayuda"><h2>Elige un tema</h2>{visibles.map((t,i)=><button type="button" aria-current={i===indice?'step':undefined} className={i===indice?'v3-topic active':'v3-topic'} onClick={()=>seleccionar(i)} key={t.titulo}><Icon name={t.icon} size={18}/><span>{t.titulo}</span><Icon name="chevron" size={14}/></button>)}</nav>
      <section className="v3-help-content panel" aria-label="Tutorial">
        <span className="eyebrow">TUTORIAL INTERACTIVO</span><div className="v3-help-title"><Icon name={tema.icon} size={26}/><div><h2>{tema.titulo}</h2><p>{tema.resumen}</p></div></div>
        <div className="v3-help-count"><strong>Paso {paso+1} de {tema.pasos.length}</strong><span>{Math.round((paso+1)/tema.pasos.length*100)}% completado</span></div>
        <div className="v3-guide-track"><span style={{width:`${(paso+1)/tema.pasos.length*100}%`}}/></div>
        <div className="v3-help-current"><span className="v3-step-number">{String(paso+1).padStart(2,'0')}</span><div><h3>{tema.pasos[paso][0]}</h3><p>{tema.pasos[paso][1]}</p></div></div>
        <div className="v3-help-actions"><button type="button" className="boton-cancelar" disabled={paso===0} onClick={()=>setPaso(n=>n-1)}>← Anterior</button><button type="button" className="boton-principal" disabled={paso===tema.pasos.length-1} onClick={()=>setPaso(n=>n+1)}>Siguiente →</button></div>
        <div className="v3-help-bottom"><strong>¿Listo para probar?</strong><Link to={tema.ruta} className="boton-editar enlace-boton">{tema.accion} <Icon name="arrow" size={15}/></Link></div>
      </section>
    </div>
    <section className="v3-help-faq"><div className="titulo-pagina"><p>PREGUNTAS FRECUENTES</p><h1>¿Necesitas algo más?</h1><span>Respuestas breves a las dudas más habituales.</span></div>
      <label htmlFor="faq-buscar">Buscar una respuesta</label><input type="search" id="faq-buscar" value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Ej. contraseña, mantenimiento, reportes…"/>
      <div className="faq-list">{faq.length?faq.map(([pregunta,respuesta])=><details className="panel faq-item" key={pregunta}><summary>{pregunta}<Icon name="chevron" size={17}/></summary><p>{respuesta}</p></details>):<p className="panel" style={{padding:20}}>No hay resultados. Prueba con otra palabra.</p>}</div>
    </section>
    <details className="v3-help-technical panel"><summary>Información técnica para administradores y desarrolladores</summary><p>La documentación Swagger está disponible cuando Express está funcionando y has iniciado sesión.</p><a href="/api/docs/" target="_blank" rel="noreferrer" className="boton-editar enlace-boton">Abrir Swagger API <Icon name="arrow" size={15}/></a></details>
  </div>;
}
