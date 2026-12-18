import bcrypt from 'bcryptjs';
import { scrypt as scryptCB, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCB);

// bcrypt almacena como máximo 72 bytes de contraseña. Los hashes scrypt antiguos
// siguen funcionando para no invalidar las cuentas que ya existen en MySQL.
export function validarClave(clave) {
  return typeof clave === 'string' && clave.length >= 12 && clave.length <= 128 &&
    Buffer.byteLength(clave,'utf8') <= 72;
}
export function esHashAnterior(hash) {
  return typeof hash === 'string' && hash.startsWith('scrypt$');
}
export async function hashearClave(clave) {
  if (!validarClave(clave)) throw new Error('La contraseña debe tener al menos 12 caracteres y como máximo 72 bytes.');
  return bcrypt.hash(clave,12);
}
export async function compararClave(clave, hashGuardado) {
  if (typeof clave !== 'string' || typeof hashGuardado !== 'string') return false;
  if (/^\$2[aby]\$\d\d\$/.test(hashGuardado)) {
    if(Buffer.byteLength(clave,'utf8')>72)return false;
    try { return await bcrypt.compare(clave,hashGuardado); } catch { return false; }
  }
  const partes = hashGuardado.split('$');
  if (partes.length !== 3 || partes[0] !== 'scrypt' ||
      !/^[0-9a-f]{32}$/.test(partes[1]) || !/^[0-9a-f]{128}$/.test(partes[2])) return false;
  const resultado=await scrypt(clave,Buffer.from(partes[1],'hex'),64);
  return timingSafeEqual(resultado,Buffer.from(partes[2],'hex'));
}
