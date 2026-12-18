import express from 'express';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { origenPublico, idMedicion } from './config.js';
export function instalarWeb(app, directorio=resolve('dist')) {
  const archivo=resolve(directorio,'index.html');
  if(!existsSync(archivo)) throw new Error('No existe dist/index.html. Ejecuta npm run build.');
  const origen=origenPublico();
  const plantilla=readFileSync(archivo,'utf8');
  const escapar=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  app.get('/robots.txt',(_req,res)=>res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /login\nDisallow: /dashboard\nDisallow: /activos\nDisallow: /mantenimientos\nDisallow: /usuarios\nDisallow: /calendario\nDisallow: /reportes\nDisallow: /ayuda\n${origen?`Sitemap: ${origen}/sitemap.xml\n`:''}`));
  app.get('/sitemap.xml',(_req,res)=>origen?res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapar(origen)}/</loc></url></urlset>`):res.status(404).end());
  app.get('/config-publica.json',(_req,res)=>res.set('Cache-Control','no-store').json({measurementId:idMedicion()}));
  app.use('/assets',express.static(resolve(directorio,'assets'),{immutable:true,maxAge:'1y',fallthrough:false}));
  app.get('/index.html',(_req,res)=>res.redirect(301,'/'));
  app.use(express.static(directorio,{index:false,redirect:false,maxAge:0}));
  app.get('/{*ruta}',(req,res)=>{
    if(req.path.startsWith('/api/') || /\.[a-z0-9]+$/i.test(req.path))return res.status(404).type('text/plain').send('Recurso no encontrado.');
    const portada=req.path==='/';
    const meta=portada&&origen?`<link rel="canonical" href="${escapar(origen)}/"><meta property="og:url" content="${escapar(origen)}/">`:'<meta name="robots" content="noindex, nofollow">';
    if(!portada)res.set('X-Robots-Tag','noindex, nofollow');
    const html=plantilla.replace('</head>',`${meta}</head>`);
    res.set('Cache-Control','no-cache').type('html').send(portada?html:html.replace(/<div id="root">[\s\S]*?<\/div>/,'<div id="root"></div>'));
  });
}
