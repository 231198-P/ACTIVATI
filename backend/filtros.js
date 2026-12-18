// Consultas opcionales con búsqueda, filtros, orden y paginación en memoria.
// Sin parámetros se devuelve el arreglo completo para mantener compatible el frontend.
import { ErrorAPI } from "./store.js";
import { normalizar } from "../src/utils/tablas.js";
import { diasHasta } from "../src/utils/mantenimientos.js";

const LIMITES = { page: 100000, limit: 100 };
const CAMPOS = {
  activos: {
    permitidos: ["q", "estado", "categoria", "area", "orden", "direccion", "page", "limit"],
    ordenables: ["id", "codigo", "nombre", "categoria", "area", "estado", "fechaAdquisicion"],
    porDefecto: "codigo",
  },
  mantenimientos: {
    permitidos: ["q", "estado", "tipo", "activoId", "desde", "hasta", "urgencia", "orden", "direccion", "page", "limit"],
    ordenables: ["id", "tipo", "fechaProgramada", "fechaRealizada", "tecnico", "costo", "estado"],
    porDefecto: "fechaProgramada",
  },
};
const ESTADOS_ACTIVOS = ["Operativo", "En mantenimiento", "Fuera de servicio", "Dado de baja"];
const ESTADOS_MANTENIMIENTO = ["Programado", "En proceso", "Finalizado", "Cancelado"];
const TIPOS_MANTENIMIENTO = ["Preventivo", "Correctivo"];
const ISO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function consultaTexto(query, campo) {
  const valor = query[campo];
  if (valor === undefined) return "";
  if (typeof valor !== "string") throw new ErrorAPI(400, `El parámetro «${campo}» debe aparecer una sola vez.`);
  if (valor.trim().length > 120) throw new ErrorAPI(400, `El parámetro «${campo}» supera 120 caracteres.`);
  return valor.trim();
}
function enumerado(valor, campo, permitidos) {
  if (valor && !permitidos.includes(valor)) throw new ErrorAPI(400, `Valor inválido para «${campo}». Usa: ${permitidos.join(", ")}.`);
  return valor;
}
function entero(valor, campo, defecto, maximo) {
  if (!valor) return defecto;
  if (!/^[1-9]\d*$/.test(valor) || Number(valor) > maximo) {
    throw new ErrorAPI(400, `«${campo}» debe ser un número entero entre 1 y ${maximo}.`);
  }
  return Number(valor);
}
function fecha(valor, campo) {
  if (!valor) return "";
  if (!ISO_FECHA.test(valor) || diasHasta(valor) === null) {
    throw new ErrorAPI(400, `«${campo}» debe ser una fecha válida con formato AAAA-MM-DD.`);
  }
  return valor;
}
function comparar(a, b, campo, signo) {
  if (typeof a[campo] === "number" && typeof b[campo] === "number") return (a[campo] - b[campo]) * signo;
  return String(a[campo] ?? "").localeCompare(String(b[campo] ?? ""), "es", {numeric:true, sensitivity:"base"}) * signo;
}

export function consultarColeccion(tipo, registros, consulta = {}, activos = []) {
  const configuracion = CAMPOS[tipo];
  if (!configuracion) throw new Error("Colección no permitida.");
  const parametros = Object.keys(consulta);
  if (parametros.length === 0) return structuredClone(registros);
  for (const campo of parametros) {
    if (!configuracion.permitidos.includes(campo)) throw new ErrorAPI(400, `Parámetro de consulta desconocido: «${campo}».`);
  }
  const opciones = Object.fromEntries(parametros.map(campo => [campo, consultaTexto(consulta, campo)]));
  const q = normalizar(opciones.q || "");
  const page = entero(opciones.page, "page", 1, LIMITES.page);
  const limit = entero(opciones.limit, "limit", 10, LIMITES.limit);
  const orden = enumerado(opciones.orden || configuracion.porDefecto, "orden", configuracion.ordenables);
  const direccion = enumerado(opciones.direccion || "asc", "direccion", ["asc", "desc"]);
  let filtrados;
  if (tipo === "activos") {
    const estado = enumerado(opciones.estado, "estado", ESTADOS_ACTIVOS);
    filtrados = registros.filter(a =>
      (!q || normalizar([a.codigo, a.nombre, a.categoria, a.marca, a.modelo, a.responsable, a.area].join(" ")).includes(q)) &&
      (!estado || a.estado === estado) &&
      (!opciones.categoria || normalizar(a.categoria) === normalizar(opciones.categoria)) &&
      (!opciones.area || normalizar(a.area) === normalizar(opciones.area))
    );
  } else {
    const estado = enumerado(opciones.estado, "estado", ESTADOS_MANTENIMIENTO);
    const tipoM = enumerado(opciones.tipo, "tipo", TIPOS_MANTENIMIENTO);
    const urgencia = enumerado(opciones.urgencia, "urgencia", ["vencidos", "proximos", "pendientes"]);
    const activoId = opciones.activoId ? entero(opciones.activoId, "activoId", null, Number.MAX_SAFE_INTEGER) : null;
    const desde = fecha(opciones.desde, "desde");
    const hasta = fecha(opciones.hasta, "hasta");
    if (desde && hasta && desde > hasta) throw new ErrorAPI(400, "«desde» debe ser anterior o igual a «hasta».");
    const porId = new Map(activos.map(a => [a.id,a]));
    filtrados = registros.filter(m => {
      const activo = porId.get(m.activoId);
      const pendiente = ["Programado", "En proceso"].includes(m.estado);
      const dias = diasHasta(m.fechaProgramada);
      const coincideUrgencia = !urgencia ||
        (urgencia === "pendientes" && pendiente) ||
        (urgencia === "vencidos" && pendiente && dias !== null && dias < 0) ||
        (urgencia === "proximos" && pendiente && dias !== null && dias >= 0 && dias <= 7);
      return (!q || normalizar([m.tecnico, m.descripcion, activo?.codigo, activo?.nombre].join(" ")).includes(q)) &&
        (!estado || m.estado === estado) && (!tipoM || m.tipo === tipoM) &&
        (!activoId || m.activoId === activoId) && coincideUrgencia &&
        (!desde || m.fechaProgramada >= desde) && (!hasta || m.fechaProgramada <= hasta);
    });
  }
  filtrados.sort((a,b) => comparar(a,b,orden, direccion === "desc" ? -1 : 1) || a.id - b.id);
  const total = filtrados.length;
  const paginas = Math.max(1, Math.ceil(total/limit));
  return {
    datos: structuredClone(filtrados.slice((page-1)*limit, page*limit)),
    paginacion: { page, limit, total, paginas, anterior: page > 1 ? page - 1 : null, siguiente: page < paginas ? page + 1 : null },
  };
}
