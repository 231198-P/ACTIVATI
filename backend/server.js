import { validarProduccion, produccion } from './config.js';
import { crearApp } from './app.js';
import { crearRepositorioMySQL } from './mysql-repo.js';
import { verificarBD, pool } from './db.js';

const puerto=Number(process.env.PORT||3001);const host=process.env.HOST||(produccion?'0.0.0.0':'127.0.0.1');
if(!Number.isInteger(puerto)||puerto<1||puerto>65535||!['127.0.0.1','localhost','0.0.0.0','::'].includes(host)){
  console.error('Usa PORT y HOST válidos.');process.exit(1);
}
try {
  validarProduccion();
  await verificarBD();
  const servidor=crearApp(crearRepositorioMySQL(),{servirWeb:produccion||process.env.SERVE_WEB==='1'}).listen(puerto,host,()=>{
    console.log(`[ACTIVATI V4] API disponible en ${host}:${puerto}/api/salud`);
    console.log(`[ACTIVATI V4] MySQL conectado. ${produccion||process.env.SERVE_WEB==='1'?'Frontend servido por Express.':`Frontend Vite en puerto ${process.env.WEB_PORT||5173}.`}`);
  });
  servidor.on('error',async error=>{console.error('Error del servidor:',error.code||error.message);await pool.end();process.exitCode=1;});
  let cerrando=false;
  for(const senal of ['SIGINT','SIGTERM'])process.on(senal,()=>{
    if(cerrando)return;cerrando=true;
    servidor.close(async()=>{await pool.end();});
    servidor.closeAllConnections();
  });
} catch(error) {
  console.error('[ACTIVATI] No fue posible iniciar el servicio:',error.code||error.message);
  console.error('Comprueba MySQL, el archivo .env y ejecuta npm run db:init antes de iniciar.');
  await pool.end();process.exitCode=1;
}
