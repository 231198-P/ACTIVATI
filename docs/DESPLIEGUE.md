# ACTIVATI V4 — despliegue en Railway

Arquitectura elegida: un servicio Node/Express sirve el build React y /api en el mismo dominio; MySQL en un servicio privado. La sesión HttpOnly no necesita compartirse entre dominios. Railway puede tener costos: revisar condiciones antes de crear recursos. No se ha desplegado aún.

1. En un repositorio GitHub nuevo o el del proyecto, subir los archivos de esta carpeta (sin .env, node_modules, dumps con datos reales ni contraseñas). Generar el package-lock con `npm install` y conservarlo en Git. No usar npm ci antes de generar el lock.
2. En Railway crear un proyecto con un servicio MySQL y almacenamiento persistente. Mantener MySQL sin dominio público. Crear un servicio desde el repositorio; detecta el Dockerfile. Generar un dominio público HTTPS para el servicio web. Si el primer despliegue falla antes de configurar variables y esquema, corregirlos y volver a desplegar.
3. Preparar la base antes de arrancar la web: desde una consola autorizada con acceso a la red privada (Railway CLI/SSH a un servicio del mismo proyecto), ejecutar `node backend/setup-db.js` con las variables del usuario de migración, `DB_INIT_EXISTING=1`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` (12 caracteres o más, máximo 72 bytes), `SEED_DEMO=1` si solo se trata de una demostración académica. Usar el nombre de base existente. Alternativamente importar db/schema.sql en MySQL y ejecutar después el inicializador para crear el administrador. El inicializador no borra registros y no vuelve a crear un admin cuando ya hay cuentas. Para una BD con datos reales, hacer respaldo y restaurar primero en un entorno de prueba; usar SEED_DEMO=0. No guardar credenciales en el repositorio.
4. Con la cuenta administrativa de MySQL, crear un usuario de aplicación con contraseña aleatoria y otorgar SELECT, INSERT, UPDATE y DELETE únicamente sobre la base elegida. Ejemplo (reemplazar marcadores y nombre de la base):

```sql
CREATE USER 'activati_app'@'%' IDENTIFIED BY 'REEMPLAZAR_CON_CLAVE_ALEATORIA';
GRANT SELECT, INSERT, UPDATE, DELETE ON activati.* TO 'activati_app'@'%';
```

5. Variables del servicio web (no las de build):

```dotenv
NODE_ENV=production
HOST=0.0.0.0
TRUST_PROXY=1
PUBLIC_URL=https://DOMINIO_GENERADO_POR_RAILWAY
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_NAME=${{MySQL.MYSQLDATABASE}}
DB_USER=activati_app
DB_PASSWORD=REEMPLAZAR_EN_RAILWAY
```

Ajustar el nombre de servicio MySQL según la consola. Railway inyecta PORT. PUBLIC_URL debe ser el origen HTTPS sin ruta. Alternativamente usar RAILWAY_PUBLIC_DOMAIN. TRUST_PROXY=1 supone exactamente un salto confiable y que la aplicación solo recibe tráfico a través del proxy; comprobar la IP real y la redirección HTTPS. DB_TLS=1 con DB_CA_FILE permite validar certificados de un proveedor MySQL TLS externo; para Railway usar su red privada. No utilizar root en la aplicación. No dejar variables del administrador inicial en el servicio web después de preparar la BD.
6. Confirmar `/api/salud` (200 si MySQL disponible), `/`, `/login` y una recarga de `/dashboard`, además de `robots.txt` y `sitemap.xml`. Verificar que HTTP redirige a HTTPS desde el proveedor. Ejecutar el verificador y el guion de prueba real desde una estación autorizada. No exponer credenciales de administrador en las evidencias.

## Google Analytics 4 opcional
Crear una propiedad propia y un flujo web. En Railway añadir GA_MEASUREMENT_ID con el identificador G-... (no es una clave secreta). Desactivar medición mejorada del flujo (especialmente páginas por cambios de historial, formularios y búsqueda), Google Signals y personalización publicitaria. No enviar identificadores, nombres, correos ni códigos de inventario. Se registra page_view de portada al cargar con consentimiento, login, activo_creado, mantenimiento_programado y cuenta_creada (administrador crea cuenta, no registro público). Eventos solo al éxito de la operación y con consentimiento; no se registran acciones anteriores a la aceptación. Se envía una URL genérica de portada y no rutas privadas. Revisar DebugView, Network y rechazo/revocación del consentimiento antes de activar en público. El banner es una implementación técnica básica, no sustituye el aviso de privacidad institucional. El servicio se inicia sin Analytics si no hay ID. No hay pagos ni anuncios activos.

Fuentes oficiales: https://docs.railway.com/databases/mysql ; https://docs.railway.com/builds/dockerfiles ; https://docs.railway.com/variables ; https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
