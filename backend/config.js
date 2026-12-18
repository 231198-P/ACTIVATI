export const produccion = process.env.NODE_ENV === 'production';
export function origenPublico(env=process.env) {
  const valor=env.PUBLIC_URL || (env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : '');
  if (!valor) return '';
  const url=new URL(valor);
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.pathname!=='/' || url.search || url.hash) throw new Error('PUBLIC_URL debe ser un origen sin ruta ni credenciales.');
  if(env.NODE_ENV==='production' && url.protocol!=='https:') throw new Error('PUBLIC_URL debe utilizar HTTPS en producción.');
  return url.origin;
}
export function idMedicion(env=process.env) {
  const id=env.GA_MEASUREMENT_ID || '';
  if (id && !/^G-[A-Z0-9]{4,20}$/.test(id)) throw new Error('GA_MEASUREMENT_ID inválido.');
  return id;
}
export function validarProduccion(env=process.env) {
  if(env.NODE_ENV!=='production')return;
  if (!origenPublico(env)) throw new Error('Define PUBLIC_URL (HTTPS) o RAILWAY_PUBLIC_DOMAIN.');
  for(const k of ['DB_HOST','DB_NAME','DB_USER','DB_PASSWORD']) if(!env[k]) throw new Error(`Falta ${k} en producción.`);
  if(env.DB_USER==='root') throw new Error('Usa un usuario MySQL de aplicación, no root.');
  if(env.TRUST_PROXY && env.TRUST_PROXY!=='1') throw new Error('TRUST_PROXY solo admite 1, detrás de un proxy confiable.');
  idMedicion(env);
}
