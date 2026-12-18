export function normalizar(valor) {
  return String(valor ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim().toLowerCase();
}
export function ordenarDatos(datos,campo,direccion=1) {
  return [...datos].sort((a,b) => {
    const av = a[campo]; const bv = b[campo];
    if (typeof av === "number" && typeof bv === "number") return (av-bv)*direccion;
    return String(av ?? "").localeCompare(String(bv ?? ""),"es",{ numeric:true,sensitivity:"base" })*direccion;
  });
}
