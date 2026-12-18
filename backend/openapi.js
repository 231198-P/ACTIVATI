// Contrato OpenAPI 3: Swagger UI lo presenta en /api/docs.
const campo = (name, description, schema = { type: "string" }) => ({ name, in: "query", required: false, description, schema });
const texto = { type: "string" };
const positivo = { type: "integer", minimum: 1 };
const estadosActivos = ["Operativo", "En mantenimiento", "Fuera de servicio", "Dado de baja"];
const estadosMantenimiento = ["Programado", "En proceso", "Finalizado", "Cancelado"];
const tipos = ["Preventivo", "Correctivo"];
const fecha = { type: "string", format: "date" };
const error = { description: "Error con mensaje y código", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } };
const detalle = ref => ({ description: "Registro encontrado", content: { "application/json": { schema: { $ref: `#/components/schemas/${ref}` } } } });
const lista = ref => ({
  description: "Sin parámetros devuelve un arreglo; con parámetros devuelve datos y paginacion.",
  content: { "application/json": { schema: { oneOf: [
    {type:"array", items: {$ref:`#/components/schemas/${ref}`}},
    {type:"object", required:["datos","paginacion"], properties: {
      datos: { type:"array", items: {$ref:`#/components/schemas/${ref}`} },
      paginacion: { $ref: "#/components/schemas/Paginacion" },
    }},
  ] } } },
});
const cuerpo = ref => ({required:true, content:{"application/json":{schema:{$ref:`#/components/schemas/${ref}`}}}});
const id = [{name:"id", in:"path", required:true, description:"ID numérico del registro", schema:positivo}];
const errores = { "400":error, "404":error, "409":error, "413":error, "415":error, "422":error, "500":error };
const parametrosComunes = [
  campo("q", "Búsqueda libre por nombre, código y campos relacionados (máximo 120 caracteres)."),
  campo("orden", "Campo para ordenar."),
  campo("direccion", "Dirección del ordenamiento.", {type:"string",enum:["asc","desc"],default:"asc"}),
  campo("page", "Página (1-100000).", {type:"integer",minimum:1,maximum:100000,default:1}),
  campo("limit", "Registros por página (1-100).", {type:"integer",minimum:1,maximum:100,default:10}),
];
export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "ACTIVATI — API REST",
    version: "4.0.0",
    description: "Gestión persistente con MySQL. Requiere sesión y permisos según rol. Las operaciones de modificación requieren además la cabecera X-CSRF-Token que se devuelve en /api/auth/me.",
  },
  servers: [{url:"/",description:"Servidor ACTIVATI (mismo origen)"}],
  tags: [ {name:"Sistema"}, {name:"Sesiones"}, {name:"Activos"}, {name:"Mantenimientos"}, {name:"Usuarios"} ],
  security:[{sesionCookie:[]}],
  paths: {
    "/api/auth/me": {get:{tags:["Sesiones"],summary:"Ver usuario autenticado y token CSRF",responses:{"200":{description:"Usuario y csrf de la sesión actual"},"401":error}}},
    "/api/usuarios": {get:{tags:["Usuarios"],summary:"Listar usuarios (solo administrador)",responses:{"200":{description:"Cuentas, sin contraseñas"},"403":error}}},
    "/api/salud": {get:{tags:["Sistema"],summary:"Comprobar estado del backend",responses:{"200":{description:"Servidor activo"}}}},
    "/api/resumen": {get:{tags:["Sistema"],summary:"Totales del inventario y mantenimientos",responses:{"200":{description:"Totales actuales"}}}},
    "/api/activos": {
      get:{tags:["Activos"],summary:"Listar activos / buscar, ordenar y paginar",description:"Sin parámetros entrega un arreglo para compatibilidad con React. Al enviar cualquier parámetro de consulta, retorna `{ datos, paginacion }`.",parameters:[
        ...parametrosComunes,
        campo("estado","Estado exacto",{type:"string",enum:estadosActivos}),
        campo("categoria","Categoría del activo"), campo("area","Área de pertenencia"),
      ],responses:{"200":lista("Activo"),"400":error}},
      post:{tags:["Activos"],summary:"Registrar activo",requestBody:cuerpo("ActivoEntrada"),responses:{"201":detalle("Activo"),...errores}},
    },
    "/api/activos/{id}": {
      get:{tags:["Activos"],summary:"Consultar un activo por ID",parameters:id,responses:{"200":detalle("Activo"),"404":error,"400":error}},
      put:{tags:["Activos"],summary:"Actualizar un activo",parameters:id,requestBody:cuerpo("ActivoEntrada"),responses:{"200":detalle("Activo"),...errores}},
      delete:{tags:["Activos"],summary:"Eliminar activo sin mantenimientos relacionados",parameters:id,responses:{"204":{description:"Eliminación correcta, sin contenido"},...errores}},
    },
    "/api/mantenimientos": {
      get:{tags:["Mantenimientos"],summary:"Listar, buscar, ordenar y paginar mantenimientos",description:"Sin filtros devuelve un arreglo. Si se incluye al menos un parámetro, responde `{datos, paginacion}`.",parameters:[
        ...parametrosComunes,campo("estado","Estado exacto",{type:"string",enum:estadosMantenimiento}),
        campo("tipo","Tipo de intervención",{type:"string",enum:tipos}),
        campo("activoId","ID del activo",positivo),campo("desde","Fecha programada mínima",fecha),
        campo("hasta","Fecha programada máxima",fecha),
        campo("urgencia","Urgencia calculada por fecha",{type:"string",enum:["vencidos","proximos","pendientes"]}),
      ],responses:{"200":lista("Mantenimiento"),"400":error}},
      post:{tags:["Mantenimientos"],summary:"Programar mantenimiento",requestBody:cuerpo("MantenimientoEntrada"),responses:{"201":detalle("Mantenimiento"),...errores}},
    },
    "/api/mantenimientos/{id}": {
      get:{tags:["Mantenimientos"],summary:"Consultar mantenimiento por ID",parameters:id,responses:{"200":detalle("Mantenimiento"),"400":error,"404":error}},
      put:{tags:["Mantenimientos"],summary:"Actualizar mantenimiento",parameters:id,requestBody:cuerpo("MantenimientoEntrada"),responses:{"200":detalle("Mantenimiento"),...errores}},
      delete:{tags:["Mantenimientos"],summary:"Eliminar mantenimiento",parameters:id,responses:{"204":{description:"Eliminado sin contenido"},...errores}},
    },
  },
  components: {securitySchemes:{sesionCookie:{type:"apiKey",in:"cookie",name:"activati_sid",description:"Cookie HttpOnly de sesión. Se envía automáticamente desde el navegador donde iniciaste sesión."}}, schemas:{
    Error:{type:"object",properties:{error:texto,codigo:texto,detalles:{type:"object",additionalProperties:texto}}},
    Paginacion:{type:"object",properties:{page:positivo,limit:positivo,total:{type:"integer",minimum:0},paginas:positivo,anterior:{type:"integer",nullable:true},siguiente:{type:"integer",nullable:true}}},
    ActivoEntrada:{type:"object",required:["codigo","nombre","categoria","marca","area","estado"],properties:{
      codigo:{...texto,example:"EQ-020"},nombre:{...texto,example:"Laptop oficina"},categoria:{...texto,example:"Computadora"},
      marca:{...texto,example:"Lenovo"},modelo:{...texto,example:"ThinkPad"},serie:{...texto,example:"SER-011"},
      area:{...texto,example:"Sistemas"},responsable:{...texto,example:"Equipo TI"},
      estado:{type:"string",enum:estadosActivos},fechaAdquisicion:{...fecha,example:"2025-03-10"},
    }},
    Activo:{allOf:[{type:"object",required:["id"],properties:{id:positivo}},{$ref:"#/components/schemas/ActivoEntrada"}]},
    MantenimientoEntrada:{type:"object",required:["activoId","tipo","fechaProgramada","tecnico","descripcion","estado"],properties:{
      activoId:{...positivo,example:1},tipo:{type:"string",enum:tipos},
      fechaProgramada:{...fecha,example:"2026-10-15"},fechaRealizada:{type:"string",description:"Vacío salvo si finalizó",example:""},
      tecnico:{...texto,example:"Luis Vargas"},descripcion:{...texto,example:"Revisión general del equipo"},
      costo:{type:"number",minimum:0,maximum:1000000,example:80},estado:{type:"string",enum:estadosMantenimiento},
    }},
    Mantenimiento:{allOf:[{type:"object",required:["id"],properties:{id:positivo}},{$ref:"#/components/schemas/MantenimientoEntrada"}]},
  }},
};

// Swagger permite agregar el token manualmente en las operaciones que cambian datos.
for(const metodos of Object.values(openapi.paths))for(const metodo of ['post','put','delete']){
  const operacion=metodos[metodo];if(!operacion)continue;
  operacion.parameters=[...(operacion.parameters||[]),{name:'X-CSRF-Token',in:'header',required:true,description:'Obtener de GET /api/auth/me',schema:{type:'string'}}];
}
