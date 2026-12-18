// Pruebas HTTP sin BD real: no incluyen login ni CRUD autenticado.
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {crearApp} from '../backend/app.js';
import {crearRepositorio} from '../backend/store.js';
import {pool} from '../backend/db.js';
let server,base;
before(async()=>{server=crearApp(crearRepositorio([],[]),{comprobarBD:async()=>{}}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));base=`http://127.0.0.1:${server.address().port}`;});
after(async()=>{if(server)await new Promise(r=>server.close(r));await pool.end();});
test('salud responde JSON de V4',async()=>{const r=await fetch(base+'/api/salud');assert.equal(r.status,200);assert.equal((await r.json()).version,4);});
test('activos requiere autenticación',async()=>assert.equal((await fetch(base+'/api/activos')).status,401));
test('JSON inválido rechazado',async()=>assert.equal((await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400));
test('login sin datos rechazado',async()=>assert.equal((await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,400));
test('origen extraño bloqueado',async()=>assert.equal((await fetch(base+'/api/auth/login',{method:'POST',headers:{Origin:'https://otro.example','Content-Type':'application/json'},body:'{}'})).status,403));
test('cabeceras de seguridad y no cache',async()=>{const r=await fetch(base+'/api/salud');assert.equal(r.headers.get('x-powered-by'),null);assert.equal(r.headers.get('cache-control'),'no-store');assert.ok(r.headers.get('content-security-policy'));});
