import { NavLink, Link } from "react-router-dom";
import Icon from "./Icon";

export default function Sidebar({ collapsed, usuario, onNavigate }) {
  const navItems = [
    { to: "/dashboard", label: "Panel principal", icon: "dashboard", end: true },
    { to: "/activos", label: "Activos y equipos", icon: "assets" },
    { to: "/mantenimientos", label: "Mantenimientos", icon: "maintenance" },
    { to: "/calendario", label: "Calendario", icon: "calendar" },
    { to: "/reportes", label: "Reportes", icon: "chart" },
    ...(usuario?.rol === "admin" ? [{ to: "/usuarios", label: "Usuarios y permisos", icon: "user" }] : []),
    { to: "/ayuda", label: "Ayuda y guía", icon: "help" },
  ];

  return (
    <aside id="navegacion-lateral" className={`sidebar ${collapsed ? "sidebar-mini" : ""}`}>
      <Link className="sidebar-brand" to="/dashboard" onClick={onNavigate} title="Ir al panel principal">
        <span className="brand-symbol"><Icon name="assets" size={25}/></span>
        <span className="brand-copy"><strong>ACTIVA<span>TI</span></strong><small>GESTIÓN INSTITUCIONAL</small></span>
      </Link>
      <button type="button" className="sidebar-close" aria-label="Cerrar menú" onClick={onNavigate}><Icon name="close" size={20}/></button>
      <div className="sidebar-divider"/>
      <p className="sidebar-section-title">ESPACIO DE TRABAJO</p>
      <nav className="sidebar-menu" aria-label="Navegación principal">
        {navItems.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} title={collapsed ? label : undefined}
            className={({ isActive }) => `menu-link${isActive ? " activo" : ""}`}>
            <Icon name={icon} size={20}/><span className="menu-label">{label}</span>
            <Icon name="chevron" className="menu-chevron" size={15}/>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-help-icon"><Icon name="shield" size={20}/></div>
        <div className="sidebar-footer-copy"><strong>Control confiable</strong><small>Gestión de equipos</small></div>
      </div>
    </aside>
  );
}
