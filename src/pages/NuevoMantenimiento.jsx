import MantenimientoForm from "../components/MantenimientoForm";
export default function NuevoMantenimiento({ activos, agregarMantenimiento }) {
  return <MantenimientoForm activos={activos} guardar={(_id, datos) => agregarMantenimiento(datos)}/>;
}
