import { Link, useParams } from "react-router-dom";
import ActivoForm from "../components/ActivoForm";
export default function EditarActivo({ activos, actualizarActivo }) {
  const { id } = useParams();
  const activo = activos.find(a => String(a.id) === id);
  if (!activo) return <div className="panel"><h2>Activo no encontrado</h2><p>El registro ya no existe.</p><Link to="/activos">Volver a activos</Link></div>;
  return <ActivoForm key={activo.id} activos={activos} activo={activo} guardar={actualizarActivo}/>;
}
