// CSV UTF-8 con BOM para Excel; neutraliza valores que podrían interpretarse como fórmulas.
export function descargarCSV(nombre, encabezados, filas) {
  const seguro = valor => {
    let texto = String(valor ?? "");
    if (/^[=+@\-\t\r]/.test(texto)) texto = "'" + texto;
    return `"${texto.replace(/"/g,'""')}"`;
  };
  const contenido = [encabezados, ...filas].map(fila => fila.map(seguro).join(",")).join("\r\n");
  const objeto = new Blob(["\uFEFF", contenido], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(objeto);
  const enlace = document.createElement("a");
  enlace.href=url; enlace.download=nombre;
  document.body.appendChild(enlace); enlace.click(); enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url),1000);
}
