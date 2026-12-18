import {origenPublico} from './config.js';
// CORS por lista de orígenes: sin comodines ni credenciales para dominios ajenos.
// React usa /api mediante el proxy Vite; esta política permite también acceso directo autorizado.
const origenes = new Set(
  (process.env.CORS_ORIGINS || (process.env.NODE_ENV!=='production'?`http://localhost:${process.env.WEB_PORT||5173},http://127.0.0.1:${process.env.WEB_PORT||5173}`:''))
    .split(',').map(origen => origen.trim()).filter(Boolean)
);

if(origenPublico())origenes.add(origenPublico());
export function configurarCors(req, res, next) {
  const origen = req.headers.origin;
  res.vary('Origin');
  if (origen && origenes.has(origen)) {
    res.setHeader('Access-Control-Allow-Origin', origen);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  if (origen && !origenes.has(origen) && ['POST','PUT','PATCH','DELETE'].includes(req.method)) return res.status(403).json({error:'Origen no permitido.',codigo:'PROHIBIDO'});
  if (req.method === 'OPTIONS' && origen) {
    if (!origenes.has(origen)) return res.status(403).end();
    return res.status(204).end();
  }
  next();
}
