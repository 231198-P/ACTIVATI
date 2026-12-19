import { validarProduccion } from '../backend/config.js';
import { crearApp } from '../backend/app.js';
import { crearRepositorioMySQL } from '../backend/mysql-repo.js';
let app;
export default function handler(req,res) {
  try { if (!app) { validarProduccion(); app=crearApp(crearRepositorioMySQL()); } return app(req,res); }
  catch(error) { console.error('[ACTIVATI]',error.code||error.name); return res.status(503).json({error:'API no disponible'}); }
}
