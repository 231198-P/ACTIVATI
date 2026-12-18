// Arranca API y Vite desde una sola terminal, sin añadir una dependencia de orquestación.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tareas = [
  { nombre: "API", archivo: "backend/server.js" },
  { nombre: "WEB", archivo: "node_modules/vite/bin/vite.js" },
];
let cerrando = false;
const procesos = tareas.map(tarea => {
  const proceso = spawn(process.execPath, [resolve(raiz, tarea.archivo)], { cwd: raiz, env: process.env, stdio: "inherit" });
  proceso.on("error", error => {
    console.error(`No se pudo iniciar ${tarea.nombre}: ${error.message}`);
    terminar(1);
  });
  proceso.on("exit", (codigo, senal) => {
    if (!cerrando) {
      console.error(`${tarea.nombre} se detuvo (${senal || codigo}).`);
      terminar(codigo || 1);
    }
  });
  return proceso;
});
function terminar(codigo = 0) {
  if (cerrando) return;
  cerrando = true;
  for (const proceso of procesos) if (proceso && !proceso.killed) proceso.kill();
  process.exitCode = codigo;
}
process.on("SIGINT", () => terminar());
process.on("SIGTERM", () => terminar());
