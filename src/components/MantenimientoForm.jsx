import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import useToast from "./useToast";
import { limpiarTexto, validarMantenimiento } from "../utils/validaciones";

const inicial = { activoId:"", tipo:"Preventivo", fechaProgramada:"", fechaRealizada:"", tecnico:"", descripcion:"", costo:"", estado:"Programado" };
export default function MantenimientoForm({ mantenimiento, activos, guardar }) {
  const editar = Boolean(mantenimiento);
  const [params] = useSearchParams();
  const recomendado = params.get("activoId");
  const [formulario, setFormulario] = useState(() => mantenimiento ? { ...mantenimiento, activoId:String(mantenimiento.activoId) } : { ...inicial, activoId:activos.some(a => String(a.id) === recomendado) ? recomendado : "" });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const navegar = useNavigate();
  const avisar = useToast();
  const cambiar = ({ target:{ name, value } }) => { setFormulario(anterior => ({ ...anterior, [name]:value })); setErrores(anterior => ({ ...anterior, [name]:undefined })); };
  const campos = [
    { nombre:"activoId", etiqueta:"Activo", requerido:true, opciones:activos.filter(a => a.estado !== "Dado de baja" || String(a.id) === String(formulario.activoId)).map(a => ({ valor:String(a.id), texto:`${a.codigo} — ${a.nombre}${a.estado === "Dado de baja" ? " (de baja)" : ""}` })) },
    { nombre:"tipo", etiqueta:"Tipo de mantenimiento", requerido:true, opciones:["Preventivo", "Correctivo"] },
    { nombre:"fechaProgramada", etiqueta:"Fecha programada", requerido:true, tipo:"date" },
    { nombre:"fechaRealizada", etiqueta:"Fecha realizada", tipo:"date", deshabilitado:formulario.estado !== "Finalizado" },
    { nombre:"tecnico", etiqueta:"Técnico responsable", requerido:true },
    { nombre:"costo", etiqueta:"Costo estimado / realizado (S/)", tipo:"number" },
    { nombre:"estado", etiqueta:"Estado", requerido:true, opciones:["Programado", "En proceso", "Finalizado", "Cancelado"] },
    { nombre:"descripcion", etiqueta:"Descripción", requerido:true, textoLargo:true },
  ];
  const enviar = async evento => {
    evento.preventDefault();
    const err = validarMantenimiento(formulario, activos);
    setErrores(err);
    if (Object.keys(err).length) { avisar("Revisa los datos señalados antes de guardar.", "error"); return; }
    const datos = limpiarTexto(formulario, ["tecnico", "descripcion"]);
    setGuardando(true);
    try {
      await guardar(editar ? mantenimiento.id : null, { ...datos, activoId:Number(datos.activoId), costo:Number(datos.costo || 0) });
      avisar(editar ? "Mantenimiento actualizado correctamente." : "Mantenimiento programado correctamente.");
      navegar("/mantenimientos");
    } catch (error) {
      if (error.detalles) setErrores(error.detalles);
      avisar(error.message || "No se pudo guardar el mantenimiento.", "error");
    } finally { setGuardando(false); }
  };
  return <>
    <div className="titulo-pagina"><p>CONTROL TÉCNICO</p><h1>{editar ? "Editar mantenimiento" : "Programar mantenimiento"}</h1><span>Indica equipo, intervención, técnico responsable y estado del trabajo.</span></div>
    <form className="formulario-activo" onSubmit={enviar} noValidate>
      <div className="form-tip"><strong>Reglas de registro</strong><span>Una intervención finalizada requiere fecha de realización; las demás deben dejar esa fecha vacía. No se admiten costos negativos ni activos dados de baja.</span></div>
      {campos.map(c => <div className={c.textoLargo ? "campo-descripcion" : ""} key={c.nombre}>
        <label htmlFor={`mt-${c.nombre}`}>{c.etiqueta}{c.requerido ? " *" : ""}</label>
        {c.textoLargo ? <textarea rows="4" id={`mt-${c.nombre}`} name={c.nombre} value={formulario[c.nombre] || ""} onChange={cambiar} aria-invalid={Boolean(errores[c.nombre])}/>
        : c.opciones ? <select id={`mt-${c.nombre}`} name={c.nombre} value={formulario[c.nombre]} onChange={evento => {
          const value = evento.target.value;
          if (c.nombre === "estado" && value !== "Finalizado") setFormulario(anterior => ({ ...anterior, estado:value, fechaRealizada:"" }));
          else cambiar(evento);
          setErrores(anterior => ({ ...anterior, [c.nombre]:undefined, fechaRealizada:undefined }));
        }} aria-invalid={Boolean(errores[c.nombre])}>
          {c.nombre === "activoId" && <option value="">Selecciona un equipo…</option>}
          {c.opciones.map(op => <option key={typeof op === "string" ? op : op.valor} value={typeof op === "string" ? op : op.valor}>{typeof op === "string" ? op : op.texto}</option>)}
        </select> : <input type={c.tipo || "text"} id={`mt-${c.nombre}`} name={c.nombre} value={formulario[c.nombre] ?? ""} onChange={cambiar} disabled={c.deshabilitado} min={c.tipo === "number" ? "0" : undefined} step={c.tipo === "number" ? "0.01" : undefined} aria-invalid={Boolean(errores[c.nombre])}/>}
        {c.nombre === "fechaRealizada" && <small className="field-help">Disponible únicamente cuando el estado sea Finalizado.</small>}
        {errores[c.nombre] && <small className="field-error" id={`error-${c.nombre}`}>{errores[c.nombre]}</small>}
      </div>)}
      <div className="acciones-formulario"><button type="button" className="boton-cancelar" onClick={() => navegar("/mantenimientos")}>Cancelar</button><button className="boton-principal" type="submit" disabled={guardando}>{guardando ? "Guardando…" : editar ? "Guardar cambios" : "Registrar mantenimiento"}</button></div>
    </form>
  </>;
}
