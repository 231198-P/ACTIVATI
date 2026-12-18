// Motor de reglas de negocio independiente de Express y MySQL.
// El repositorio MySQL lo utiliza sobre instantáneas transaccionales para validar cambios.
import { activosIniciales } from "../src/data/activos.js";
import { mantenimientosIniciales } from "../src/data/mantenimientos.js";
import { validarActivo, validarMantenimiento, limpiarTexto } from "../src/utils/validaciones.js";

export class ErrorAPI extends Error {
  constructor(estado, mensaje, detalles = undefined) {
    super(mensaje);
    this.name = "ErrorAPI";
    this.estado = estado;
    this.detalles = detalles;
  }
}

const CAMPOS_ACTIVO = ["codigo", "nombre", "categoria", "marca", "modelo", "serie", "area", "responsable", "estado", "fechaAdquisicion"];
const CAMPOS_MANTENIMIENTO = ["activoId", "tipo", "fechaProgramada", "fechaRealizada", "tecnico", "descripcion", "costo", "estado"];
const ESTADOS_ACTIVO = ["Operativo", "En mantenimiento", "Fuera de servicio", "Dado de baja"];
const ESTADOS_MANTENIMIENTO = ["Programado", "En proceso", "Finalizado", "Cancelado"];
const TIPOS_MANTENIMIENTO = ["Preventivo", "Correctivo"];

function proyectar(entrada, campos) {
  if (entrada === null || Array.isArray(entrada) || typeof entrada !== "object") {
    throw new ErrorAPI(400, "El cuerpo de la solicitud debe ser un objeto JSON.");
  }
  const errores = {};
  const proyectado = Object.fromEntries(campos.map(campo => {
    const valor = entrada[campo] ?? "";
    const numerico = campo === "activoId" || campo === "costo";
    if (typeof valor !== "string" && !(numerico && typeof valor === "number")) {
      errores[campo] = "El campo debe contener un valor de texto o número válido.";
    }
    return [campo, valor];
  }));
  if (Object.keys(errores).length) throw new ErrorAPI(422, "Revisa los datos enviados.", errores);
  return proyectado;
}

function idValido(id) {
  if (!/^[1-9]\d*$/.test(String(id))) throw new ErrorAPI(400, "Identificador inválido.");
  const numero = Number(id);
  if (!Number.isSafeInteger(numero)) throw new ErrorAPI(400, "Identificador inválido.");
  return numero;
}

const mensajeValidacion = (detalles) => {
  if (Object.keys(detalles).length) throw new ErrorAPI(422, "Revisa los datos enviados.", detalles);
};

export function crearRepositorio(activosSemilla = activosIniciales, mantenimientosSemilla = mantenimientosIniciales) {
  let activos = structuredClone(activosSemilla);
  let mantenimientos = structuredClone(mantenimientosSemilla);
  let siguienteActivo = Math.max(0, ...activos.map(a => a.id)) + 1;
  let siguienteMantenimiento = Math.max(0, ...mantenimientos.map(m => m.id)) + 1;

  const activoExistente = id => {
    const numero = idValido(id);
    const encontrado = activos.find(a => a.id === numero);
    if (!encontrado) throw new ErrorAPI(404, "Activo no encontrado.");
    return encontrado;
  };
  const mantenimientoExistente = id => {
    const numero = idValido(id);
    const encontrado = mantenimientos.find(m => m.id === numero);
    if (!encontrado) throw new ErrorAPI(404, "Mantenimiento no encontrado.");
    return encontrado;
  };
  const validarDatosActivo = (datos, idActual = null) => {
    const errores = validarActivo(datos, activos, idActual);
    if (datos.estado && !ESTADOS_ACTIVO.includes(datos.estado)) errores.estado = "Selecciona un estado válido.";
    if (datos.estado === "Dado de baja" && mantenimientos.some(m => m.activoId === idActual && ["Programado", "En proceso"].includes(m.estado))) {
      errores.estado = "No puedes dar de baja un equipo con mantenimientos pendientes.";
    }
    if (idActual && datos.fechaAdquisicion && mantenimientos.some(m => m.activoId === idActual && m.fechaProgramada < datos.fechaAdquisicion)) {
      errores.fechaAdquisicion = "Hay mantenimientos anteriores a la nueva fecha de adquisición.";
    }
    mensajeValidacion(errores);
    return limpiarTexto(datos, ["codigo", "nombre", "categoria", "marca", "modelo", "serie", "area", "responsable", "estado"]);
  };
  const validarDatosMantenimiento = (datos) => {
    const errores = validarMantenimiento(datos, activos);
    if (datos.tipo && !TIPOS_MANTENIMIENTO.includes(datos.tipo)) errores.tipo = "Tipo de mantenimiento inválido.";
    if (datos.estado && !ESTADOS_MANTENIMIENTO.includes(datos.estado)) errores.estado = "Estado de mantenimiento inválido.";
    // Las conversiones de números se hacen en servidor, no se confía en el cliente.
    if (datos.costo !== "" && (typeof datos.costo === "boolean" || datos.costo === null)) errores.costo = "Indica un costo válido.";
    if (datos.activoId === "" || !Number.isSafeInteger(Number(datos.activoId)) || Number(datos.activoId) <= 0) errores.activoId = "Selecciona un activo válido.";
    mensajeValidacion(errores);
    const limpio = limpiarTexto(datos, ["tipo", "tecnico", "descripcion", "estado"]);
    return { ...limpio, activoId: Number(datos.activoId), costo: Number(datos.costo || 0) };
  };

  return {
    listarActivos: () => structuredClone(activos),
    obtenerActivo: (id) => structuredClone(activoExistente(id)),
    crearActivo: entrada => {
      const datos = validarDatosActivo(proyectar(entrada, CAMPOS_ACTIVO));
      const nuevo = { id: siguienteActivo++, ...datos };
      activos.push(nuevo);
      return structuredClone(nuevo);
    },
    actualizarActivo: (id, entrada) => {
      const actual = activoExistente(id);
      const datos = validarDatosActivo(proyectar(entrada, CAMPOS_ACTIVO), actual.id);
      const actualizado = { id: actual.id, ...datos };
      activos = activos.map(a => a.id === actual.id ? actualizado : a);
      return structuredClone(actualizado);
    },
    eliminarActivo: id => {
      const actual = activoExistente(id);
      if (mantenimientos.some(m => m.activoId === actual.id)) {
        throw new ErrorAPI(409, "No se puede eliminar el activo porque tiene mantenimientos asociados.");
      }
      activos = activos.filter(a => a.id !== actual.id);
    },
    listarMantenimientos: () => structuredClone(mantenimientos),
    // Ambas colecciones se consultan juntas para permitir buscar por equipo.
    snapshot: () => ({ activos: structuredClone(activos), mantenimientos: structuredClone(mantenimientos) }),
    obtenerMantenimiento: (id) => structuredClone(mantenimientoExistente(id)),
    crearMantenimiento: entrada => {
      const datos = validarDatosMantenimiento(proyectar(entrada, CAMPOS_MANTENIMIENTO));
      const nuevo = { id: siguienteMantenimiento++, ...datos };
      mantenimientos.push(nuevo);
      return structuredClone(nuevo);
    },
    actualizarMantenimiento: (id, entrada) => {
      const actual = mantenimientoExistente(id);
      const datos = validarDatosMantenimiento(proyectar(entrada, CAMPOS_MANTENIMIENTO));
      const actualizado = { id: actual.id, ...datos };
      mantenimientos = mantenimientos.map(m => m.id === actual.id ? actualizado : m);
      return structuredClone(actualizado);
    },
    eliminarMantenimiento: id => {
      const actual = mantenimientoExistente(id);
      mantenimientos = mantenimientos.filter(m => m.id !== actual.id);
    },
    resumen: () => ({
      activos: activos.length,
      operativos: activos.filter(a => a.estado === "Operativo").length,
      mantenimientos: mantenimientos.length,
      pendientes: mantenimientos.filter(m => ["Programado", "En proceso"].includes(m.estado)).length,
    }),
  };
}
