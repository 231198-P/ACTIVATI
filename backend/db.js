import mysql from 'mysql2/promise';
import {readFileSync} from 'node:fs';

export const nombreBD = process.env.DB_NAME || 'activati';
if (!/^[a-zA-Z][a-zA-Z0-9_]{0,62}$/.test(nombreBD)) {
  throw new Error('DB_NAME debe contener solamente letras, números y guiones bajos.');
}
const base = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  connectTimeout: 5000,
  ...(process.env.DB_TLS==='1'?{ssl:{rejectUnauthorized:true,...(process.env.DB_CA_FILE?{ca:readFileSync(process.env.DB_CA_FILE,'utf8')}: {})}}:{}),
  charset: 'utf8mb4',
  dateStrings: true,
  decimalNumbers: true,
};
export const conexionInicial = () => mysql.createConnection({...base,...(process.env.DB_INIT_EXISTING==='1'?{database:nombreBD}:{})});
export const pool = mysql.createPool({ ...base, database: nombreBD, connectionLimit: 8, waitForConnections: true, queueLimit: 50 });
export async function verificarBD() {
  const conexion = await pool.getConnection();
  try { await conexion.query('SELECT 1 FROM usuarios LIMIT 1'); await conexion.query('SELECT 1 FROM sesiones LIMIT 1'); await conexion.query('SELECT 1 FROM activos LIMIT 1'); await conexion.query('SELECT 1 FROM mantenimientos LIMIT 1'); } finally { conexion.release(); }
}
