# Estado real de la preparación de ACTIVATI V4.0.0

## Ejecutado en el entorno de preparación
- 22/22 pruebas unitarias superadas con Node 22.16.0: reglas de activos y mantenimiento, filtros, fechas, validación de producción y configuración de GA4.
- Análisis sintáctico de 63 archivos JS/JSX y comprobación de imports relativos: 0 errores y 0 imports locales ausentes. Se utilizó el analizador Babel recuperado del archivo previo del proyecto. Esto no equivale a compilar Vite.
- Se comprobó que el SQL contiene las cuatro tablas originales. No se ejecutó en MySQL.
- Verificador original del docente: 21 correctos, 3 advertencias y 1 problema en la carpeta sin Git. El problema corresponde a ausencia de repositorio en la copia ZIP. Las advertencias corresponden a sesiones propias (no JWT/express-session), validación manual (sin librería externa) y coincidencias de localhost en backend de desarrollo y pruebas; el cliente utiliza rutas relativas /api. Véase evidencia original. No se cambiaron sus criterios para mejorar la nota.

## Bloqueos y comprobaciones pendientes
La red del entorno no resuelve registry.npmjs.org (EAI_AGAIN). No se pudieron instalar Express, Vite y las restantes dependencias ni generar un lockfile fiable; `npm run build` y `npm run test:api` se intentaron pero quedaron bloqueados por dependencias ausentes. No hay servidor MySQL ni Docker disponible aquí. Por lo tanto no se ha confirmado arranque real, navegador, persistencia, seguridad HTTP completa, Lighthouse, ni despliegue público. La V4 se entrega como código preparado para producción, no como servicio certificado o ya publicado.

La propuesta de Railway debe configurarse con la cuenta del propietario, incluyendo su presupuesto, dominio y base de datos. GA4 requiere una propiedad y su ID. GitHub requiere elegir el repositorio/cuenta correctos. El historial opcional en el bundle contiene únicamente la importación real de la instantánea V3.2 y la preparación V4, no recupera los commits históricos del estudiante. Usar el repositorio original si existe; no reemplazarlo ni inventar commits antiguos. Conservar el ZIP V3.2 original como respaldo.
