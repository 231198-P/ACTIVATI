import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useToast from "./useToast";
import { limpiarTexto, validarActivo } from "../utils/validaciones";

const inicial = { codigo:"", nombre:"", categoria:"", marca:"", modelo:"", serie:"", area:"", responsable:"", estado:"Operativo", fechaAdquisicion:"" };
const categorias = ["Computadora", "Impresora", "Proyector", "Red", "Energía", "Periférico", "Mobiliario", "Climatización"];
const areas = ["Administración", "Contabilidad", "Sistemas", "Archivo", "Sala de reuniones", "Sala de servidores"];
const estados = ["Operativo", "En mantenimiento", "Fuera de servicio", "Dado de baja"];
const campos = [
  { nombre:"codigo", etiqueta:"Código", placeholder:"Ej. EQ-010", requerido:true },
  { nombre:"nombre", etiqueta:"Nombre del activo", placeholder:"Ej. Laptop Dell", requerido:true },
  { nombre:"categoria", etiqueta:"Categoría", opciones:categorias, requerido:true },
  { nombre:"marca", etiqueta:"Marca", requerido:true },
  { nombre:"modelo", etiqueta:"Modelo" },
  { nombre:"serie", etiqueta:"Número de serie" },
  { nombre:"area", etiqueta:"Área", opciones:areas, requerido:true },
  { nombre:"responsable", etiqueta:"Responsable" },
  { nombre:"estado", etiqueta:"Estado", opciones:estados, requerido:true },
  { nombre:"fechaAdquisicion", etiqueta:"Fecha de adquisición", tipo:"date" },
];

export default function ActivoForm({ activos, activo, guardar }) {
  const editar = Boolean(activo);
  const [formulario, setFormulario] = useState(() => activo ? { ...activo } : { ...inicial });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const navegar = useNavigate();
  const avisar = useToast();
  const cambiar = ({ target: { name, value } }) => {
    setFormulario(anterior => ({ ...anterior, [name]:value }));
    setErrores(anterior => ({ ...anterior, [name]:undefined }));
  };
  const enviar = async (evento) => {
    evento.preventDefault();
    const err = validarActivo(formulario, activos, activo?.id ?? null);
    setErrores(err);
    if (Object.keys(err).length) { avisar("Revisa los campos señalados antes de guardar.", "error"); return; }
    const datos = limpiarTexto(formulario, ["codigo", "nombre", "marca", "modelo", "serie", "responsable"]);
    setGuardando(true);
    try {
      const resultado = await guardar(editar ? activo.id : null, datos);
      avisar(editar ? "Activo actualizado correctamente." : "Activo registrado correctamente.");
      navegar(editar ? `/activos/${activo.id}` : `/activos/${resultado.id}`);
    } catch (error) {
      if (error.detalles) setErrores(error.detalles);
      avisar(error.message || "No se pudo guardar el activo.", "error");
    } finally { setGuardando(false); }
  };
  return <>
    <div className="titulo-pagina"><p>GESTIÓN DE ACTIVOS</p><h1>{editar ? "Editar activo" : "Registrar activo"}</h1>
      <span>Completa los datos institucionales. Los campos con * son obligatorios.</span></div>
    <form className="formulario-activo" onSubmit={enviar} noValidate>
      <div className="form-tip"><strong>Ficha del equipo</strong><span>El código debe ser único. Las fechas de adquisición no pueden ser futuras.</span></div>
      {campos.map(c => <div key={c.nombre}>
        <label htmlFor={`activo-${c.nombre}`}>{c.etiqueta}{c.requerido ? " *" : ""}</label>
        {c.opciones ? <select id={`activo-${c.nombre}`} name={c.nombre} value={formulario[c.nombre] || ""} onChange={cambiar} aria-invalid={Boolean(errores[c.nombre])} aria-describedby={errores[c.nombre] ? `error-${c.nombre}` : undefined}>
          {c.nombre !== "estado" && <option value="">Seleccionar…</option>}
          {c.opciones.map(op => <option key={op} value={op}>{op}</option>)}
        </select> : <input id={`activo-${c.nombre}`} name={c.nombre} type={c.tipo || "text"} placeholder={c.placeholder || c.etiqueta} value={formulario[c.nombre] || ""} onChange={cambiar} aria-invalid={Boolean(errores[c.nombre])} aria-describedby={errores[c.nombre] ? `error-${c.nombre}` : undefined}/>}
        {errores[c.nombre] && <small className="field-error" id={`error-${c.nombre}`}>{errores[c.nombre]}</small>}
      </div>)}
      <div className="acciones-formulario"><button type="button" className="boton-cancelar" onClick={() => navegar(editar ? `/activos/${activo.id}` : "/activos")}>Cancelar</button><button type="submit" className="boton-principal" disabled={guardando}>{guardando ? "Guardando…" : editar ? "Guardar cambios" : "Registrar activo"}</button></div>
    </form>
  </>;
}
