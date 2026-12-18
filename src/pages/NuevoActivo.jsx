import ActivoForm from "../components/ActivoForm";
export default function NuevoActivo({ activos, agregarActivo }) {
  return <ActivoForm activos={activos} guardar={(_id, datos) => agregarActivo(datos)}/>;
}
