import { Link, useParams } from "react-router-dom";
import MantenimientoForm from "../components/MantenimientoForm";
export default function EditarMantenimiento({ activos, mantenimientos, actualizarMantenimiento }) {
  const { id } = useParams();
  const mantenimiento = mantenimientos.find(m => String(m.id) === id);
  if (!mantenimiento) return <div className="panel"><h2>Mantenimiento no encontrado</h2><p>El registro ya no existe.</p><Link to="/mantenimientos">Volver a mantenimientos</Link></div>;
  return <MantenimientoForm key={mantenimiento.id} activos={activos} mantenimiento={mantenimiento} guardar={actualizarMantenimiento}/>;
}
