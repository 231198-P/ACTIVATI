import { diasHasta } from "./mantenimientos.js";

const obligatorio = (valor) => !String(valor ?? "").trim();
const fechaValida = (fecha) => diasHasta(fecha) !== null;
const normalizar = (valor) => String(valor ?? "").trim().toLocaleLowerCase("es");

export function validarActivo(datos, activos, idActual = null) {
  const errores = {};
  for (const [campo, titulo] of Object.entries({
    codigo: "Código", nombre: "Nombre", categoria: "Categoría", marca: "Marca", area: "Área", estado: "Estado",
  })) if (obligatorio(datos[campo])) errores[campo] = `${titulo} es obligatorio.`;
  if (!errores.codigo && activos.some(a => a.id !== idActual && normalizar(a.codigo) === normalizar(datos.codigo))) {
    errores.codigo = "Ya hay un activo registrado con este código.";
  }
  for (const campo of ["codigo", "nombre", "categoria", "marca", "modelo", "serie", "area", "responsable"]) {
    if (String(datos[campo] || "").trim().length > 120) errores[campo] = "Máximo 120 caracteres.";
  }
  if (datos.fechaAdquisicion) {
    if (!fechaValida(datos.fechaAdquisicion)) errores.fechaAdquisicion = "Introduce una fecha válida.";
    else if (diasHasta(datos.fechaAdquisicion) > 0) errores.fechaAdquisicion = "La adquisición no puede ser una fecha futura.";
  }
  return errores;
}

export function validarMantenimiento(datos, activos) {
  const errores = {};
  const activo = activos.find(a => String(a.id) === String(datos.activoId));
  if (!activo) errores.activoId = "Selecciona un activo existente.";
  else if (activo.estado === "Dado de baja" && datos.estado !== "Cancelado") errores.activoId = "No se pueden asignar trabajos activos o finalizados a un equipo dado de baja.";
  for (const [campo, titulo] of Object.entries({ tecnico: "Técnico", descripcion: "Descripción", tipo: "Tipo", estado: "Estado" })) {
    if (obligatorio(datos[campo])) errores[campo] = `${titulo} es obligatorio.`;
  }
  if (!fechaValida(datos.fechaProgramada)) errores.fechaProgramada = "Indica una fecha programada válida.";
  if (datos.fechaRealizada && !fechaValida(datos.fechaRealizada)) errores.fechaRealizada = "La fecha realizada es inválida.";
  if (datos.estado === "Finalizado" && !datos.fechaRealizada) errores.fechaRealizada = "Un mantenimiento finalizado necesita una fecha de realización.";
  if (datos.estado !== "Finalizado" && datos.fechaRealizada) errores.fechaRealizada = "Solo los trabajos finalizados pueden tener fecha de realización.";
  if (datos.fechaRealizada && fechaValida(datos.fechaRealizada) && diasHasta(datos.fechaRealizada) > 0) {
    errores.fechaRealizada = "No puedes registrar una realización futura.";
  }
  if (datos.fechaProgramada && fechaValida(datos.fechaProgramada) && activo?.fechaAdquisicion &&
      fechaValida(activo.fechaAdquisicion) && datos.fechaProgramada < activo.fechaAdquisicion) {
    errores.fechaProgramada = "El mantenimiento no puede preceder a la adquisición del equipo.";
  }
  const costo = Number(datos.costo || 0);
  if (!Number.isFinite(costo) || costo < 0 || costo > 1000000) errores.costo = "El costo debe estar entre S/ 0 y S/ 1 000 000.";
  if (String(datos.tecnico || "").trim().length > 120) errores.tecnico = "Máximo 120 caracteres.";
  if (String(datos.descripcion || "").trim().length > 1200) errores.descripcion = "Máximo 1200 caracteres.";
  return errores;
}

export function limpiarTexto(datos, campos) {
  const resultado = { ...datos };
  for (const campo of campos) resultado[campo] = String(resultado[campo] || "").trim();
  return resultado;
}
