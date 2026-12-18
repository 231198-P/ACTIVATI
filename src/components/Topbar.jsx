import { Link, useLocation } from "react-router-dom";
import Icon from "./Icon";
import NotificationsPanel from "./NotificationsPanel";

function construirRuta(path, activos, mantenimientos) {
  const tramos = path.split("/").filter(Boolean);
  const ruta = [{ label: "Inicio", to: "/" }];
  if (tramos[0] === "dashboard") return [...ruta, { label: "Panel principal" }];
  if (tramos[0] === "calendario") return [...ruta, { label: "Calendario" }];
  if (tramos[0] === "reportes") return [...ruta, { label: "Reportes" }];
  if (tramos[0] === "ayuda") return [...ruta, { label: "Ayuda" }];
  if (tramos[0] === "usuarios") return [...ruta, { label: "Usuarios y permisos" }];
  if (tramos[0] === "activos") {
    ruta.push({ label: "Activos", to: "/activos" });
    if (tramos[1] === "nuevo") ruta.push({ label: "Registrar activo" });
    else if (tramos[1]) {
      const activo = activos.find((a) => String(a.id) === tramos[1]);
      ruta.push({ label: activo?.codigo || "Detalle del activo", to: `/activos/${tramos[1]}` });
      if (tramos[2] === "editar") ruta.push({ label: "Editar" });
    }
  } else if (tramos[0] === "mantenimientos") {
    ruta.push({ label: "Mantenimientos", to: "/mantenimientos" });
    if (tramos[1] === "nuevo") ruta.push({ label: "Programar" });
    else if (tramos[1]) {
      const mantenimiento = mantenimientos.find((m) => String(m.id) === tramos[1]);
      ruta.push({ label: mantenimiento ? `Trabajo #${mantenimiento.id}` : "Mantenimiento", to: `/mantenimientos/${tramos[1]}` });
      if (tramos[2] === "editar") ruta.push({ label: "Editar" });
    }
  } else {
    ruta.push({ label: "Página no encontrada" });
  }
  // El último tramo representa la ubicación actual, no una navegación redundante.
  return ruta.map((item, i) => i === ruta.length - 1 ? { label: item.label } : item);
}

export default function Topbar({ toggleSidebar, mobileMenuOpen = false, isMobile = false, desktopCollapsed = false, mantenimientos, activos, tema, alternarTema, usuario, salir }) {
  const location = useLocation();
  const ruta = construirRuta(location.pathname, activos, mantenimientos);
  const fecha = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric" }).format(new Date());

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-menu" type="button" onClick={toggleSidebar} aria-controls="navegacion-lateral" aria-expanded={isMobile ? mobileMenuOpen : !desktopCollapsed} aria-label={isMobile ? (mobileMenuOpen ? "Cerrar menú" : "Abrir menú de navegación") : (desktopCollapsed ? "Expandir menú lateral" : "Contraer menú lateral")} title="Menú de navegación"><Icon name={mobileMenuOpen ? "close" : "menu"} size={21}/></button>
        <nav className="topbar-breadcrumb" aria-label="Ruta de navegación">
          {ruta.map((tramo, i) => (
            <span className="topbar-crumb" key={`${i}-${tramo.label}`}>
              {i > 0 && <Icon name="chevron" className="crumb-chevron" size={13}/>}
              {tramo.to ? <Link className="crumb-link" to={tramo.to}>{tramo.label}</Link> : <strong aria-current="page">{tramo.label}</strong>}
            </span>
          ))}
        </nav>
      </div>
      <div className="topbar-right">
        <span className="topbar-date"><Icon name="calendar" size={16}/>{fecha}</span>
        <Link to="/ayuda" className="topbar-menu topbar-help" aria-label="Centro de ayuda" title="Ayuda y recorrido"><Icon name="help" size={20}/></Link>
        <button className="topbar-menu theme-toggle" onClick={alternarTema} type="button" title={tema === "claro" ? "Activar modo oscuro" : "Activar modo claro"} aria-label={tema === "claro" ? "Activar modo oscuro" : "Activar modo claro"}><Icon name={tema === "claro" ? "moon" : "sun"} size={20}/></button>
        <NotificationsPanel activos={activos} mantenimientos={mantenimientos}/>
        <div className="v3-session"><span className="topbar-avatar" title={`${usuario.nombre} · ${usuario.rol}`}>{usuario.nombre.slice(0,2).toUpperCase()}</span><div className="v3-session-copy"><strong>{usuario.nombre}</strong><small>{usuario.rol}</small></div><button type="button" className="v3-exit" onClick={salir} title="Cerrar sesión">Salir</button></div>
      </div>
    </header>
  );
}
