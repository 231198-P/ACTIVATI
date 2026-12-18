# ACTIVATI — Control de activos y mantenimientos (Versión 3.2)

Sistema institucional con **React + Vite**, API **Node.js + Express** y persistencia **MySQL/MariaDB**. Incluye sesiones, perfiles de acceso (administrador, operador y lector), Swagger técnico y Centro de Ayuda interactivo.

## Requisitos

- Node.js **22.13 o superior**, npm e Internet para el primer `npm install`.
- MySQL 8 o MariaDB compatible funcionando localmente. Puedes usar MySQL de XAMPP.
- Acceso a MySQL con permisos para crear la base y las tablas (solo durante la configuración inicial).

## Primera instalación en Windows

1. Extrae el ZIP y abre **control-activos** en Visual Studio Code.
2. Inicia **MySQL** desde XAMPP (si utilizas XAMPP). **Apache no es necesario** para React/Express.
3. Copia el archivo `.env.example` y renombra la copia como `.env` (mantén el original). En PowerShell puedes usar:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Abre `.env` y configura `DB_USER`, `DB_PASSWORD`, `DB_PORT` según MySQL. **Cambia obligatoriamente `INITIAL_ADMIN_PASSWORD` por una contraseña propia de al menos 12 caracteres**, y opcionalmente cambia `INITIAL_ADMIN_EMAIL`. El archivo `.env` no se incluye en la entrega ni debe subirse a GitHub.
5. Ejecuta, **en la carpeta principal**:

   ```powershell
   npm install
   npm run db:init
   npm run dev
   ```

6. Abre `http://localhost:5173/login` y entra con `INITIAL_ADMIN_EMAIL` y `INITIAL_ADMIN_PASSWORD` definidos en el paso 4.

**Importante:** `npm run db:init` crea la base `activati`, las tablas, una cuenta administradora inicial y, solo cuando el inventario esté vacío, los registros de ejemplo. Ejecutarlo de nuevo **no borra los registros existentes ni restablece la contraseña**. Para acceder a la cuenta inicial después de la primera instalación usa las credenciales que configuraste entonces.

Si tienes un usuario MySQL que no puede crear bases, crea `activati` manualmente en phpMyAdmin y concede permisos de lectura/escritura y creación de tablas; luego ejecuta `npm run db:init`.

## Uso diario

Inicia primero MySQL y luego, desde la carpeta principal, ejecuta `npm run dev`. Este comando inicia React y Express juntos. Detén los procesos con `Ctrl+C`.

- Web: `http://localhost:5173`
- Ingreso: `http://localhost:5173/login`
- Centro de Ayuda: dentro de la aplicación → **Ayuda y guía**
- Documentación técnica (Swagger): `http://localhost:3001/api/docs` (requiere sesión iniciada en la **misma dirección de servidor**; desde la app abre `/api/docs/` mediante Vite)
- Comprobación pública de API: `http://localhost:3001/api/salud`

## Usuarios y permisos

| Rol | Consultar información | Crear, editar y eliminar activos/mantenimientos | Administrar usuarios |
| --- | --- | --- | --- |
| Administrador | Sí | Sí | Sí |
| Operador | Sí | Sí | No |
| Lector | Sí | No | No |

Desde **Usuarios y permisos** el administrador puede crear cuentas, establecer roles, desactivarlas o actualizar contraseñas. Las contraseñas nuevas se guardan mediante **bcrypt** (factor 12), nunca en texto plano. Las cuentas anteriores con **scrypt** siguen funcionando y actualizan su hash al iniciar sesión correctamente. Las sesiones se almacenan en MySQL con cookies HttpOnly y caducan tras 12 horas. Las operaciones que cambian registros requieren protección CSRF. **No existe función de recuperación por correo**; un administrador puede establecer una nueva contraseña.

## Backend y documentación

El backend está dividido en rutas `backend/routes/`, separando activos y mantenimientos. Permite CORS solo a los orígenes autorizados en `CORS_ORIGINS`, sin comodines. En desarrollo React usa el proxy de Vite, por lo que las cookies y solicitudes funcionan desde el mismo origen.

El backend incluye endpoints REST `/api/activos`, `/api/mantenimientos`, `/api/usuarios` y `/api/auth`. Los listados sin parámetros mantienen la respuesta como arreglo para que React funcione con el código anterior. Las búsquedas avanzadas admiten filtros, ordenamiento y paginación.

El servidor rechaza mutaciones sin sesión, sin permiso suficiente o sin cabecera `X-CSRF-Token`. React obtiene el token de la ruta `GET /api/auth/me` y lo añade automáticamente. Para probar modificaciones manualmente en Swagger, utiliza un token CSRF válido de tu sesión. Swagger es opcional para operar la aplicación.

## Persistencia y seguridad

La información **permanece en MySQL** después de actualizar la página o reiniciar Node.js. No se debe eliminar la base desde phpMyAdmin. Haz copias de seguridad antes de cambios grandes. Por ahora esta versión está pensada para **uso académico/local**, no para exponer a Internet sin HTTPS, revisión de seguridad, estrategia de copias y protección adicional contra abusos.

## Carpetas principales

```text
control-activos/
├── backend/       # API, acceso MySQL, sesiones, reglas, documentación
├── public/        # Ilustraciones y recursos usados
├── scripts/       # Inicio combinado de React y Express
├── src/           # Componentes, páginas, estilos y servicios React
├── .env.example   # Configuración de referencia, sin credenciales reales
├── package.json
└── README.md      # Guía única de instalación
```

La entrega no incluye `node_modules`, archivos `.env` con contraseñas, capturas ni reportes de cambios o tests temporales.

## Revisión del docente (`verificar.js`)

Si el proyecto usa `"type": "module"`, guarda **una copia** del script del docente como `verificar.cjs` y ejecútalo desde la raíz con `node verificar.cjs --build` (después de `npm install`). El script genera `reporte-verificacion.txt`; este archivo es temporal y no debe incluirse en la entrega.

**Git:** un ZIP no conserva un historial real si no incluye `.git`. Inicializa Git en tu computadora, registra los cambios futuros con fechas reales y, si corresponde, publica el repositorio. El verificador no puede certificar retrospectivamente trabajo previo sin historial.

**Advertencias razonables:** la autenticación utiliza sesiones propias almacenadas en MySQL, no JWT ni `express-session`. Las validaciones se realizan en el servidor mediante funciones propias; no es obligatorio instalar Zod o Joi. El despliegue con HTTPS pertenece a la V4, aún pendiente.

## Uso en teléfonos y recuperación de errores (V3.2)

La interfaz se adapta a escritorio, tabletas y teléfonos. En pantallas pequeñas, abre el menú con el botón de la esquina superior izquierda; puedes cerrarlo con la X, tocando fuera o seleccionando un módulo. Los listados de activos, mantenimientos y usuarios se muestran como tarjetas, mientras que los formularios se apilan verticalmente.

**Prueba rápida con Chrome o Edge:** abre la aplicación, pulsa `F12`, activa la vista de dispositivo (`Ctrl+Shift+M`) y comprueba anchos de **360, 390, 768 y 1280 píxeles**. Verifica el menú, los botones de las tarjetas, la edición de un activo, los reportes, el calendario y la gestión de usuarios como administrador. Confirma que no aparezca desplazamiento horizontal de toda la página.

**Páginas de error y recuperación:**

- Visita `http://localhost:5173/ruta-que-no-existe` para ver la página 404 con enlaces a inicio y al panel.
- Si el servidor deja de responder al cargar registros, aparece un aviso con **Reintentar** y una explicación breve; inicia MySQL y Express y vuelve a intentarlo.
- Si falla el renderizado de una pantalla, React muestra una página de recuperación con **Volver a cargar** y enlaces de navegación.

Estas pantallas no sustituyen la revisión de los errores de Node.js en la terminal. **La versión continúa siendo V3**: se conservan MySQL, permisos y sesiones, sin cambios de esquema ni credenciales.
