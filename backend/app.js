import express from 'express';
import helmet from 'helmet';
import { produccion, idMedicion } from './config.js';
import { instalarWeb } from './web.js';
import { verificarBD } from './db.js';
import swaggerUi from 'swagger-ui-express';
import { ErrorAPI } from './store.js';
import { configurarCors } from './cors.js';
import { rutasActivos } from './routes/activos.js';
import { rutasMantenimientos } from './routes/mantenimientos.js';
import { openapi } from './openapi.js';
import { sesion, exigirSesion, exigirRol, exigirCsrf, login, logout, listarUsuarios, crearUsuario, actualizarUsuario } from './auth.js';

const codigos={400:'SOLICITUD_INVALIDA',401:'NO_AUTENTICADO',403:'PROHIBIDO',404:'NO_ENCONTRADO',409:'CONFLICTO',413:'CUERPO_DEMASIADO_GRANDE',415:'TIPO_NO_ADMITIDO',422:'VALIDACION',429:'INTENTOS_EXCESIVOS',500:'ERROR_INTERNO',503:'SERVICIO_OCUPADO'};
const envolver=funcion=>(req,res,next)=>Promise.resolve().then(()=>funcion(req,res)).catch(next);
export function crearApp(repositorio, {servirWeb=false, comprobarBD=verificarBD}={}) {
  const app=express();
  app.disable('x-powered-by');app.disable('etag');
  if(produccion && process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
  app.use(configurarCors);
  const ga=Boolean(idMedicion());
  app.use((req,res,next)=> {
    const docs=req.path==='/api/docs'||req.path.startsWith('/api/docs/');
    const api=req.path==='/api'||req.path.startsWith('/api/');
    const directivas=api?{defaultSrc:["'none'"],frameAncestors:["'none'"]}:{defaultSrc:["'self'"],scriptSrc:["'self'",...(ga?['https://www.googletagmanager.com']:[])],styleSrc:["'self'","'unsafe-inline'"],imgSrc:["'self'",'data:',...(ga?['https://*.google-analytics.com','https://*.googletagmanager.com']:[])],connectSrc:["'self'",...(ga?['https://*.google-analytics.com','https://*.analytics.google.com','https://*.googletagmanager.com']:[])],objectSrc:["'none'"],frameAncestors:["'none'"],upgradeInsecureRequests:produccion?[]:null};
    helmet({strictTransportSecurity:produccion?{maxAge:31536000}:false,contentSecurityPolicy:docs?false:{directives:directivas}})(req,res,next);
  });
  app.use('/api',(req,res,next)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');next();});
  app.use(express.json({limit:'64kb',strict:true}));
  app.use('/api', (req,_res,next)=>{
    if(['POST','PUT','PATCH'].includes(req.method) && !req.is('application/json'))return next(new ErrorAPI(415,'Envía JSON con Content-Type: application/json.'));
    next();
  });
  app.get('/api/salud',envolver(async (_req,res)=>{try{await comprobarBD();res.json({servicio:'ACTIVATI',version:4,estado:'activo',almacenamiento:'mysql'});}catch{res.status(503).json({servicio:'ACTIVATI',estado:'no_disponible'});}}));
  app.use('/api',sesion);
  app.post('/api/auth/login',envolver(login));
  app.get('/api/auth/me',exigirSesion,(req,res)=>res.json({usuario:req.usuario,csrf:req.csrf}));
  app.post('/api/auth/logout',exigirSesion,exigirCsrf,envolver(logout));
  // Swagger sigue siendo documentación técnica y no salta los controles del servidor.
  app.get('/api/openapi.json',exigirSesion,(_req,res)=>res.json(openapi));
  app.use('/api/docs',exigirSesion,swaggerUi.serve,swaggerUi.setup(openapi,{customSiteTitle:'ACTIVATI — API REST'}));
  app.use('/api',exigirSesion);
  app.use('/api',(req,_res,next)=>{
    if(['POST','PUT','PATCH','DELETE'].includes(req.method))return exigirCsrf(req,_res,next);
    next();
  });
  app.get('/api',(_req,res)=>res.json({servicio:'ACTIVATI REST API',version:4,almacenamiento:'mysql',documentacion:'/api/docs'}));
  app.get('/api/resumen',envolver(async (_req,res)=>res.json(await repositorio.resumen())));
  app.use('/api/activos',rutasActivos(repositorio));
  app.use('/api/mantenimientos',rutasMantenimientos(repositorio));
  app.get('/api/usuarios',exigirRol('admin'),envolver(listarUsuarios));
  app.post('/api/usuarios',exigirRol('admin'),envolver(crearUsuario));
  app.put('/api/usuarios/:id',exigirRol('admin'),envolver(actualizarUsuario));
  app.use('/api',(_req,res)=>res.status(404).json({error:'Ruta de API no encontrada.',codigo:'NO_ENCONTRADO'}));
  if(servirWeb)instalarWeb(app);
  app.use((err,_req,res,_next)=>{
    if(err instanceof ErrorAPI)return res.status(err.estado).json({error:err.message,codigo:codigos[err.estado]||'ERROR',...(err.detalles?{detalles:err.detalles}:{})});
    if(err?.type==='entity.too.large')return res.status(413).json({error:'El JSON supera los 64 KB.',codigo:codigos[413]});
    if(err?.type==='entity.parse.failed')return res.status(400).json({error:'El JSON es inválido.',codigo:codigos[400]});
    if(err?.code==='ECONNREFUSED')return res.status(503).json({error:'No hay conexión con MySQL.',codigo:'BD_NO_DISPONIBLE'});
    if(err?.status===404)return res.status(404).json({error:'Recurso no encontrado.',codigo:'NO_ENCONTRADO'});
    console.error('[ACTIVATI] Error:',err?.code||err?.name||'Error');return res.status(500).json({error:'Error interno del servidor.',codigo:codigos[500]});
  });
  return app;
}
