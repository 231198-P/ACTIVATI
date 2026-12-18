// Ejecutar solo contra entorno de prueba autorizado. Crea y elimina un activo temporal.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const base=process.env.TEST_BASE_URL;
if(!base||!process.env.TEST_ADMIN_EMAIL||!process.env.TEST_ADMIN_PASSWORD)throw new Error('Define TEST_BASE_URL, TEST_ADMIN_EMAIL y TEST_ADMIN_PASSWORD en tu entorno de pruebas.');
const url=new URL(base);let cookie='',csrf='',id;
async function req(path,method='GET',body,extra={}){return fetch(new URL(path,url),{method,headers:{...(cookie?{Cookie:cookie}:{}),...(csrf?{'X-CSRF-Token':csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json'}),...extra},body:body===undefined?undefined:JSON.stringify(body)});}
try{
 const salud=await req('/api/salud');assert.equal(salud.status,200);assert.equal((await salud.json()).version,4);
 assert.equal((await req('/api/activos')).status,401);
 const r=await req('/api/auth/login','POST',{correo:process.env.TEST_ADMIN_EMAIL,clave:process.env.TEST_ADMIN_PASSWORD});assert.equal(r.status,200);const c=r.headers.get('set-cookie');assert.match(c,/HttpOnly/i);assert.match(c,/SameSite=Strict/i);if(url.protocol==='https:')assert.match(c,/Secure/i);cookie=c.split(';')[0];csrf=(await r.json()).csrf;
 const a={codigo:'QA-'+randomUUID(),nombre:'Prueba temporal',categoria:'Equipo',marca:'Demo',area:'QA',estado:'Operativo',fechaAdquisicion:'2024-01-01'};
 assert.equal((await req('/api/activos','POST',a,{'X-CSRF-Token':''})).status,403);
 assert.equal((await req('/api/activos','POST',{})).status,422);
 const nuevo=await req('/api/activos','POST',a);assert.equal(nuevo.status,201);id=(await nuevo.json()).id;
 assert.equal((await req(`/api/activos/${id}`)).status,200);
 assert.equal((await req(`/api/activos/${id}`,'PUT',{...a,nombre:'Prueba editada'})).status,200);
 assert.equal((await req(`/api/activos/${id}`,'DELETE')).status,204);id=undefined;
 assert.equal((await req('/api/auth/logout','POST',{})).status,204);assert.equal((await req('/api/activos')).status,401);
 console.log('Pruebas en vivo: salud, sesión, cookie, CSRF, validación y CRUD completadas.');
}finally{if(id)await req(`/api/activos/${id}`,'DELETE').catch(()=>{});if(cookie&&csrf)await req('/api/auth/logout','POST',{}).catch(()=>{});}
