# Pruebas de aceptación V4 (pendientes de entorno real)

- Instalación: npm install; npm run build; npm test; npm run test:api.
- MySQL: inicializar una BD nueva, iniciar sesión, crear activo, mantenimiento y usuario lector; comprobar persistencia tras reinicio; repetir inicialización y comprobar que no duplica ni borra.
- Seguridad: sin sesión /api/activos devuelve 401; rol lector no puede escribir (403); solicitud sin token CSRF devuelve 403; datos incorrectos 400/422; intentos de login inválidos limitados a 8 por IP/15 min en una instancia; revisar la IP detrás del proxy. Probar orígenes externos y cookies Secure, HttpOnly, SameSite=Strict. No afirmar seguridad absoluta: evaluar concurrencia, dependencias, copias y restauración antes de producción real.
- Navegación: portada, login, dashboard, todas las vistas, recarga de rutas, 404 visual; prueba a 360/768/1440 px, teclado y errores de conexión.
- SEO: canonical HTTPS, robots y sitemap, revisar Lighthouse de portada en móvil y escritorio. Los datos privados no deben indexarse ni llegar a la portada.
- Analítica: sin consentimiento no se carga gtag; al aceptar medir solo eventos autorizados sin datos personales; revocar y confirmar que se detiene. Capturar DebugView.
- Publicación: `node verificar.cjs --build --api https://TU_DOMINIO/api/salud --web https://TU_DOMINIO`. El script del docente utiliza heurísticas y puede advertir por sesiones propias o validación manual; no reemplaza las pruebas reales. `npm run test:live` con TEST_BASE_URL y credenciales del administrador de una BD de prueba (no producción real).
