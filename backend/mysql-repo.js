import { pool } from './db.js';
import { crearRepositorio, ErrorAPI } from './store.js';

const camposActivo = ['codigo','nombre','categoria','marca','modelo','serie','area','responsable','estado','fechaAdquisicion'];
const camposMantenimiento = ['activoId','tipo','fechaProgramada','fechaRealizada','tecnico','descripcion','costo','estado'];
const campos = (lista) => lista.map(x=>`\`${x}\``).join(',');
const marcadores = (lista) => lista.map(()=>'?').join(',');
const convertAct = x => ({...x, fechaAdquisicion:x.fechaAdquisicion || ''});
const convertMt = x => ({...x, fechaRealizada:x.fechaRealizada || '', costo:Number(x.costo)});
function validarId(id) {
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) throw new ErrorAPI(400,'Identificador inválido.');
  return Number(id);
}
async function leer(conexion = pool) {
  const [activos] = await conexion.query('SELECT * FROM activos ORDER BY id');
  const [mantenimientos] = await conexion.query('SELECT * FROM mantenimientos ORDER BY id');
  return {activos:activos.map(convertAct),mantenimientos:mantenimientos.map(convertMt)};
}
// Serializar cambios cortos evita decisiones con datos desactualizados entre dos pestañas.
async function mutar(operacion) {
  const conexion = await pool.getConnection();
  let cerro = false;
  try {
    const [[bloqueo]] = await conexion.query("SELECT GET_LOCK(CONCAT(DATABASE(), '_escritura_activati'), 10) AS adquirido");
    if (bloqueo.adquirido !== 1) throw new ErrorAPI(503,'El servidor está ocupado. Reinténtalo.');
    cerro = true;
    await conexion.beginTransaction();
    const instantanea = await leer(conexion);
    const temporal = crearRepositorio(instantanea.activos,instantanea.mantenimientos);
    const resultado = await operacion({conexion,temporal});
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new ErrorAPI(409,'El código o correo ya está registrado.');
    if (error.code === 'ER_ROW_IS_REFERENCED_2') throw new ErrorAPI(409,'No puedes eliminar un activo con mantenimientos asociados.');
    if (error.code === 'ER_NO_REFERENCED_ROW_2') throw new ErrorAPI(422,'El activo asociado no existe.');
    throw error;
  } finally {
    if (cerro) { try {await conexion.query("SELECT RELEASE_LOCK(CONCAT(DATABASE(), '_escritura_activati'))");} catch { /* cierre */ } }
    conexion.release();
  }
}
const insertar = async (conexion,tabla,lista,datos) => {
  const [resultado] = await conexion.execute(`INSERT INTO ${tabla} (${campos(lista)}) VALUES (${marcadores(lista)})`, lista.map(k => datos[k] === '' && k.startsWith('fecha') ? null : datos[k]));
  return resultado.insertId;
};
const actualizar = async (conexion,tabla,lista,datos,id) => conexion.execute(
  `UPDATE ${tabla} SET ${lista.map(k => `\`${k}\`=?`).join(',')} WHERE id=?`,
  [...lista.map(k => datos[k] === '' && k.startsWith('fecha') ? null : datos[k]),id]
);
export function crearRepositorioMySQL() {
  return {
    listarActivos: async () => (await leer()).activos,
    listarMantenimientos: async () => (await leer()).mantenimientos,
    snapshot: () => leer(),
    obtenerActivo: async id => { const [r] = await pool.execute('SELECT * FROM activos WHERE id=?',[validarId(id)]); if(!r.length) throw new ErrorAPI(404,'Activo no encontrado.'); return convertAct(r[0]); },
    obtenerMantenimiento: async id => { const [r] = await pool.execute('SELECT * FROM mantenimientos WHERE id=?',[validarId(id)]); if(!r.length) throw new ErrorAPI(404,'Mantenimiento no encontrado.'); return convertMt(r[0]); },
    crearActivo: entrada => mutar(async ({conexion,temporal}) => {
      const validado=temporal.crearActivo(entrada); const id=await insertar(conexion,'activos',camposActivo,validado); return {...validado,id};
    }),
    actualizarActivo: (id,entrada) => mutar(async ({conexion,temporal}) => {
      const validado=temporal.actualizarActivo(id,entrada); await actualizar(conexion,'activos',camposActivo,validado,validado.id);return validado;
    }),
    eliminarActivo: id => mutar(async ({conexion,temporal}) => {
      temporal.eliminarActivo(id); await conexion.execute('DELETE FROM activos WHERE id=?',[validarId(id)]);
    }),
    crearMantenimiento: entrada => mutar(async ({conexion,temporal}) => {
      const validado=temporal.crearMantenimiento(entrada); const id=await insertar(conexion,'mantenimientos',camposMantenimiento,validado);return {...validado,id};
    }),
    actualizarMantenimiento: (id,entrada) => mutar(async ({conexion,temporal}) => {
      const validado=temporal.actualizarMantenimiento(id,entrada);await actualizar(conexion,'mantenimientos',camposMantenimiento,validado,validado.id);return validado;
    }),
    eliminarMantenimiento: id => mutar(async ({conexion,temporal}) => {
      temporal.eliminarMantenimiento(id);await conexion.execute('DELETE FROM mantenimientos WHERE id=?',[validarId(id)]);
    }),
    resumen: async () => {const {activos,mantenimientos}=await leer();return {
      activos:activos.length,operativos:activos.filter(x=>x.estado==='Operativo').length,
      mantenimientos:mantenimientos.length,pendientes:mantenimientos.filter(x=>['Programado','En proceso'].includes(x.estado)).length,
    };},
  };
}
