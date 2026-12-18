import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// El navegador solo usa /api. Vite reenvía las solicitudes a Express.
const apiPort = Number(process.env.PORT ?? 3001);
const webPort = Number(process.env.WEB_PORT ?? 5173);
const proxy = { "/api": { target: `http://127.0.0.1:${apiPort}`, changeOrigin: true } };
export default defineConfig({
  plugins: [react()],
  server: { port: webPort, proxy },
  preview: { proxy },
});
