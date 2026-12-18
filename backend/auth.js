import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { pool } from './db.js';
import { ErrorAPI } from './store.js';
import { compararClave, hashearClave, esHashAnterior, validarClave } from './passwords.js';

const tokenHash = token => createHash('sha256').update(token).digest('hex');
const userPublico = u => ({id:u.id,nombre:u.nombre,correo:u.correo,rol:u.rol,activo:Boolean(u.activo)});
const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cookie = (valor,limpiar=false) => `activati_sid=${valor}; HttpOnly; Path=/api; SameSite=Strict; ${process.env.NODE_ENV === 'production' ? 'Secure; ' : ''}${limpiar ? 'Max-Age=0; ' : ''}`;
const suspensiones=new Map();
const MAX_IPS=10000;
const hashFicticio=hashearClave(randomBytes(32).toString('hex'));
function limitarIntentos(ip) {
  const ahora=Date.now();
  const x=suspensiones.get(ip);
  if (x && x.hasta>ahora && x.intentos>=8) throw new ErrorAPI(429,'Demasiados intentos. Espera 15 minutos.');
  if (!x || x.hasta<=ahora) {
    if(suspensiones.size>=MAX_IPS){for(const [k,v] of suspensiones)if(v.hasta<=ahora)suspensiones.delete(k);}
    if(!suspensiones.has(ip)&&suspensiones.size>=MAX_IPS)throw new ErrorAPI(429,'Demasiados intentos. Inténtalo más tarde.');
    suspensiones.set(ip,{intentos:0,hasta:ahora+15*60_000});
  }
  suspensiones.get(ip).intentos++; 
}
export async function sesion(req,res,next) {
  try {
    const valor = String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('activati_sid='))?.slice(13);
    if (valor && /^[a-f0-9]{64}$/.test(valor)) {
      const [filas]=await pool.execute(`SELECT s.csrf,u.id,u.nombre,u.correo,u.rol,u.activo FROM sesiones s
        JOIN usuarios u ON u.id=s.usuario_id WHERE s.token_hash=? AND s.expira_en>UTC_TIMESTAMP() LIMIT 1`,[tokenHash(valor)]);
      if (filas.length && filas[0].activo) {req.usuario=userPublico(filas[0]);req.csrf=filas[0].csrf;req.hashSesion=tokenHash(valor);}
    }
    next();
  } catch(error) {next(error);}
}
export function exigirSesion(req,_res,next) {
  if(!req.usuario) return next(new ErrorAPI(401,'Debes iniciar sesión.'));
  next();
}
export function exigirRol(...permitidos) {
  return (req,_res,next) => !permitidos.includes(req.usuario?.rol) ? next(new ErrorAPI(403,'No tienes permisos para esta operación.')) : next();
}
export function exigirCsrf(req,_res,next) {
  const recibido=String(req.headers['x-csrf-token']||'');
  const esperado=req.csrf || '';
  if (recibido.length!==64 || !/^[a-f0-9]{64}$/.test(recibido) || esperado.length !== 64 ||
      !timingSafeEqual(Buffer.from(recibido),Buffer.from(esperado))) {
    return next(new ErrorAPI(403,'Token de seguridad inválido. Actualiza la página e inténtalo otra vez.'));
  }
  next();
}
export async function login(req,res) {
  const correo=String(req.body?.correo||'').trim().toLowerCase();
  const clave=req.body?.clave;
  if (!expresionCorreo.test(correo) || typeof clave!=='string' || clave.length>128 || correo.length>190) throw new ErrorAPI(400,'Introduce correo y contraseña válidos.');
  const ip=req.ip || 'local';limitarIntentos(ip);
  const [filas] = await pool.execute('SELECT * FROM usuarios WHERE correo=? LIMIT 1',[correo]);
  const u=filas[0];
  // Comprobar un hash ficticio también cuando el correo no existe.
  const valido = await compararClave(clave,u?.clave_hash || await hashFicticio);
  if(!u || !u.activo || !valido) {throw new ErrorAPI(401,'Credenciales incorrectas o usuario desactivado.');}
  suspensiones.delete(ip);
  // Actualización progresiva: usuarios antiguos con scrypt conservan acceso y
  // pasan a bcrypt después de un login correcto (sin borrar sesiones ni tablas).
  if(esHashAnterior(u.clave_hash) && validarClave(clave)) {
    await pool.execute('UPDATE usuarios SET clave_hash=? WHERE id=? AND clave_hash=?',
      [await hashearClave(clave),u.id,u.clave_hash]);
  }
  const token=randomBytes(32).toString('hex');const csrf=randomBytes(32).toString('hex');
  await pool.execute('DELETE FROM sesiones WHERE expira_en<=UTC_TIMESTAMP()');
  await pool.execute('INSERT INTO sesiones (token_hash,csrf,usuario_id,expira_en) VALUES (?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 12 HOUR))',
    [tokenHash(token),csrf,u.id]);
  res.setHeader('Set-Cookie',cookie(token));
  return res.json({usuario:userPublico(u),csrf});
}
export async function logout(req,res) {
  await pool.execute('DELETE FROM sesiones WHERE token_hash=?',[req.hashSesion]);
  res.setHeader('Set-Cookie',cookie('',true));res.status(204).end();
}
export async function listarUsuarios(_req,res) {
  const [filas]=await pool.query('SELECT id,nombre,correo,rol,activo FROM usuarios ORDER BY id');
  res.json(filas.map(userPublico));
}
const ROLES=['admin','operador','lector'];
function validarEntrada(datos,nuevo) {
  if (!datos || typeof datos!=='object' || Array.isArray(datos)) throw new ErrorAPI(400,'Se requiere un objeto JSON.');
  const nombre=String(datos.nombre||'').trim();const correo=String(datos.correo||'').trim().toLowerCase();
  if(!nombre || nombre.length>120 || !expresionCorreo.test(correo) || correo.length>190 || !ROLES.includes(datos.rol)) {
    throw new ErrorAPI(422,'Revisa nombre, correo y rol del usuario.');
  }
  if((nuevo || datos.clave) && !validarClave(datos.clave)) throw new ErrorAPI(422,'La contraseña debe tener al menos 12 caracteres y no superar 72 bytes.');
  return {nombre,correo,rol:datos.rol,activo:datos.activo!==false};
}
export async function crearUsuario(req,res) {
  const datos=validarEntrada(req.body,true);
  try {
    const [r]=await pool.execute('INSERT INTO usuarios (nombre,correo,clave_hash,rol,activo) VALUES (?,?,?,?,?)',
      [datos.nombre,datos.correo,await hashearClave(req.body.clave),datos.rol,Number(datos.activo)]);
    res.status(201).json({id:r.insertId,...datos});
  } catch(error) {if(error.code==='ER_DUP_ENTRY')throw new ErrorAPI(409,'Ya existe un usuario con ese correo.');throw error;}
}
export async function actualizarUsuario(req,res) {
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||id<=0)throw new ErrorAPI(400,'Identificador inválido.');
  const datos=validarEntrada(req.body,false);
  if(req.usuario.id===id && (datos.rol!=='admin'|| !datos.activo))throw new ErrorAPI(409,'No puedes retirar tu propio acceso administrativo.');
  const [actuales]=await pool.execute('SELECT id FROM usuarios WHERE id=?',[id]);
  if(!actuales.length)throw new ErrorAPI(404,'Usuario no encontrado.');
  try {
    if(req.body.clave) {
      await pool.execute('UPDATE usuarios SET nombre=?,correo=?,rol=?,activo=?,clave_hash=? WHERE id=?',
        [datos.nombre,datos.correo,datos.rol,Number(datos.activo),await hashearClave(req.body.clave),id]);
    } else {
      await pool.execute('UPDATE usuarios SET nombre=?,correo=?,rol=?,activo=? WHERE id=?',
        [datos.nombre,datos.correo,datos.rol,Number(datos.activo),id]);
    }
    // Cambios de perfil o contraseña requieren iniciar sesión de nuevo (salvo sesión actual del admin).
    if(req.usuario.id!==id) await pool.execute('DELETE FROM sesiones WHERE usuario_id=?',[id]);
    else if(req.body.clave)await pool.execute('DELETE FROM sesiones WHERE usuario_id=? AND token_hash<>?',[id,req.hashSesion]);
    res.json({id,...datos});
  } catch(error) {if(error.code==='ER_DUP_ENTRY')throw new ErrorAPI(409,'Ya existe un usuario con ese correo.');throw error;}
}
