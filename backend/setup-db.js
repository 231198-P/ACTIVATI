import { conexionInicial, nombreBD } from './db.js';
import { activosIniciales } from '../src/data/activos.js';
import { mantenimientosIniciales } from '../src/data/mantenimientos.js';
import { hashearClave, validarClave } from './passwords.js';

async function main() {
  const conexion = await conexionInicial();
  try {
    if(process.env.DB_INIT_EXISTING!=='1')await conexion.query(`CREATE DATABASE IF NOT EXISTS \`${nombreBD}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conexion.query(`USE ` + `\`${nombreBD}\``);
    await conexion.query(`CREATE TABLE IF NOT EXISTS activos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      codigo VARCHAR(120) NOT NULL UNIQUE, nombre VARCHAR(120) NOT NULL, categoria VARCHAR(120) NOT NULL,
      marca VARCHAR(120) NOT NULL, modelo VARCHAR(120) NOT NULL DEFAULT '', serie VARCHAR(120) NOT NULL DEFAULT '',
      area VARCHAR(120) NOT NULL, responsable VARCHAR(120) NOT NULL DEFAULT '', estado VARCHAR(40) NOT NULL,
      fechaAdquisicion DATE NULL,
      INDEX idx_activos_estado (estado)
    ) ENGINE=InnoDB`);
    await conexion.query(`CREATE TABLE IF NOT EXISTS mantenimientos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      activoId INT UNSIGNED NOT NULL, tipo VARCHAR(30) NOT NULL, fechaProgramada DATE NOT NULL,
      fechaRealizada DATE NULL, tecnico VARCHAR(120) NOT NULL, descripcion VARCHAR(1200) NOT NULL,
      costo DECIMAL(12,2) NOT NULL DEFAULT 0, estado VARCHAR(30) NOT NULL,
      INDEX idx_mt_fecha (fechaProgramada), INDEX idx_mt_activo (activoId),
      CONSTRAINT fk_mantenimiento_activo FOREIGN KEY (activoId) REFERENCES activos(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB`);
    await conexion.query(`CREATE TABLE IF NOT EXISTS usuarios (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(120) NOT NULL, correo VARCHAR(190) NOT NULL UNIQUE,
      clave_hash VARCHAR(255) NOT NULL, rol ENUM('admin','operador','lector') NOT NULL DEFAULT 'lector',
      activo TINYINT(1) NOT NULL DEFAULT 1,
      creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB`);
    await conexion.query(`CREATE TABLE IF NOT EXISTS sesiones (
      token_hash CHAR(64) PRIMARY KEY, csrf CHAR(64) NOT NULL, usuario_id INT UNSIGNED NOT NULL,
      expira_en DATETIME NOT NULL,
      CONSTRAINT fk_sesion_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      INDEX idx_sesion_expira (expira_en)
    ) ENGINE=InnoDB`);
    const [[{numero:cuenta}]] = await conexion.query('SELECT COUNT(*) AS numero FROM usuarios');
    if (cuenta === 0) {
      const correo = String(process.env.INITIAL_ADMIN_EMAIL || 'admin@activati.local').trim().toLowerCase();
      const clave = process.env.INITIAL_ADMIN_PASSWORD;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || !validarClave(clave)) {
        throw new Error('Configura INITIAL_ADMIN_EMAIL y INITIAL_ADMIN_PASSWORD (mínimo 12 caracteres) en .env antes de iniciar la BD.');
      }
      await conexion.execute('INSERT INTO usuarios (nombre, correo, clave_hash, rol) VALUES (?,?,?,?)', ['Administrador',correo,await hashearClave(clave),'admin']);
      console.log(`[ACTIVATI] Cuenta administradora creada: ${correo}`);
    }
    const [[{numero:activos}]] = await conexion.query('SELECT COUNT(*) AS numero FROM activos');
    const [[{numero:mantenimientos}]] = await conexion.query('SELECT COUNT(*) AS numero FROM mantenimientos');
    if (process.env.SEED_DEMO==='1' && activos === 0 && mantenimientos === 0) {
      await conexion.beginTransaction();
      try {
        for (const a of activosIniciales) {
          await conexion.execute(`INSERT INTO activos (id,codigo,nombre,categoria,marca,modelo,serie,area,responsable,estado,fechaAdquisicion) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
            [a.id,a.codigo,a.nombre,a.categoria,a.marca,a.modelo || '',a.serie || '',a.area,a.responsable || '',a.estado,a.fechaAdquisicion || null]);
        }
        for (const m of mantenimientosIniciales) {
          await conexion.execute(`INSERT INTO mantenimientos (id,activoId,tipo,fechaProgramada,fechaRealizada,tecnico,descripcion,costo,estado) VALUES (?,?,?,?,?,?,?,?,?)`,
            [m.id,m.activoId,m.tipo,m.fechaProgramada,m.fechaRealizada || null,m.tecnico,m.descripcion,Number(m.costo || 0),m.estado]);
        }
        await conexion.commit();
        console.log('[ACTIVATI] Se cargaron datos iniciales de ejemplo.');
      } catch (err) { await conexion.rollback(); throw err; }
    }
    console.log(`[ACTIVATI] Base de datos ${nombreBD} preparada. Puedes ejecutar npm run dev.`);
  } finally { await conexion.end(); }
}
main().catch(error => {console.error('[ACTIVATI] Error al preparar MySQL:',error.message);process.exitCode=1;});
