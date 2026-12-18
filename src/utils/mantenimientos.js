// Fechas de calendario en hora local (sin desfases por zona horaria).
export const ESTADOS_PENDIENTES = ["Programado", "En proceso"];

export function diasHasta(fechaISO, hoy = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaISO || "")) return null;
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const fechaUTC = Date.UTC(anio, mes - 1, dia);
  const hoyUTC = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (new Date(fechaUTC).toISOString().slice(0, 10) !== fechaISO) return null;
  return Math.round((fechaUTC - hoyUTC) / 86400000);
}

export function formatearFecha(fechaISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaISO || "")) return "Sin fecha";
  const [a, m, d] = fechaISO.split("-");
  return `${d}/${m}/${a}`;
}

export function clasificarAlerta(dias) {
  if (dias === null) return { texto: "Sin fecha", clase: "sin-fecha" };
  if (dias < 0) return { texto: "Vencido", clase: "vencido" };
  if (dias === 0) return { texto: "Para hoy", clase: "proximo" };
  if (dias <= 7) return { texto: "Próximo", clase: "proximo" };
  return { texto: "Posterior", clase: "posterior" };
}
