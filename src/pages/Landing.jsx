import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import ScenesCarousel from "../components/landing/ScenesCarousel";
import "./landing.css";

const enlaces = [
  { href: "#funcionalidades", label: "Funcionalidades" },
  { href: "#escenas", label: "Sistema" },
  { href: "#proceso", label: "Cómo funciona" },
];

const funcionalidades = [
  { icon: "assets", titulo: "Gestión de activos", texto: "Registra, edita y consulta equipos con código, marca, serie, área y responsable.", grande: true },
  { icon: "calendar", titulo: "Programación de mantenimientos", texto: "Agenda intervenciones preventivas y correctivas con fecha, técnico y costo." },
  { icon: "activity", titulo: "Seguimiento de estados", texto: "Cada equipo y cada intervención muestran su estado: operativo, en proceso, finalizado." },
  { icon: "bell", titulo: "Alertas de mantenimiento", texto: "Detecta los mantenimientos vencidos y los próximos a vencer antes de que fallen los equipos." },
  { icon: "chart", titulo: "Dashboard y estadísticas", texto: "Un panel con el resumen del inventario y lo que requiere atención hoy.", grande: true },
];

const pasos = [
  { icon: "plus", titulo: "Registra el activo", texto: "Crea la ficha del equipo con su código, categoría, área y responsable." },
  { icon: "calendar", titulo: "Programa el mantenimiento", texto: "Elige el tipo, la fecha y el técnico a cargo de la intervención." },
  { icon: "activity", titulo: "Da seguimiento", texto: "Actualiza el estado hasta dejar el equipo operativo de nuevo." },
  { icon: "chart", titulo: "Controla desde el panel", texto: "Revisa alertas y estadísticas para decidir qué atender primero." },
];

export default function Landing({ tema, alternarTema, activos, mantenimientos }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.title = "ACTIVATI | Control de equipos y mantenimiento";
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="lp">
      <a className="lp-saltar" href="#inicio">Ir al contenido</a>
      <header className={`lp-nav${scrolled ? " con-fondo" : ""}${menu ? " abierto" : ""}`}>
        <div className="lp-nav-in">
          <a className="lp-marca" href="#inicio" onClick={() => setMenu(false)}>
            <span className="lp-logo"><Icon name="assets" size={22}/></span>
            <strong>ACTIVA<span>TI</span></strong>
          </a>
          <nav className="lp-links" aria-label="Secciones">
            {enlaces.map((l) => <a key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</a>)}
            <Link className="lp-mobile-cta" to="/dashboard" onClick={() => setMenu(false)}>Ingresar al sistema <Icon name="arrow" size={16}/></Link>
          </nav>
          <button type="button" className="lp-theme-toggle" onClick={alternarTema} title={tema === "claro" ? "Activar modo oscuro" : "Activar modo claro"} aria-label={tema === "claro" ? "Activar modo oscuro" : "Activar modo claro"}><Icon name={tema === "claro" ? "moon" : "sun"} size={19}/></button>
          <Link className="btn btn-claro lp-nav-cta" to="/dashboard">Ingresar al sistema</Link>
          <button type="button" className="lp-burger" aria-expanded={menu} aria-label="Abrir menú" onClick={() => setMenu((m) => !m)}>
            <Icon name={menu ? "close" : "menu"} size={22}/>
          </button>
        </div>
      </header>

      <main>
        <section className="lp-hero" id="inicio">
          <div className="lp-hero-in">
            <div className="lp-hero-texto">
              <h1>Tus equipos funcionando, tus mantenimientos al día.</h1>
              <p>ACTIVATI reúne el inventario de equipos y activos fijos con la programación de mantenimientos, para que tu institución sepa qué tiene, en qué estado está y qué toca revisar.</p>
              <div className="lp-hero-botones">
                <Link className="btn btn-primario" to="/dashboard">Ingresar al sistema<Icon name="arrow" size={18}/></Link>
                <a className="btn btn-fantasma" href="#funcionalidades">Conocer funcionalidades</a>
              </div>
            </div>
            <div className="lp-hero-arte" aria-hidden="true">
              <div className="lp-panel">
                <div className="lp-ventana-barra"><i/><i/><i/></div>
                <div className="lp-panel-cuerpo">
                  <div className="lp-kpis">
                    <span><Icon name="assets" size={18}/>Activos</span>
                    <span><Icon name="tools" size={18}/>Mantenimientos</span>
                    <span><Icon name="bell" size={18}/>Alertas</span>
                  </div>
                  <div className="lp-grafica">
                    {[46, 70, 54, 86, 62, 78, 94].map((h, i) => <i key={i} style={{ height: `${h}%`, "--i": i }}/>)}
                  </div>
                  <div className="lp-fila"><i className="pill-operativo"/><b/><em/></div>
                  <div className="lp-fila"><i className="pill-en-mantenimiento"/><b/><em/></div>
                  <div className="lp-fila"><i className="pill-programado"/><b/><em/></div>
                </div>
              </div>
              <div className="lp-flotante"><Icon name="shield" size={20}/><span>Mantenimiento preventivo</span></div>
            </div>
          </div>
        </section>

        <section className="lp-seccion" id="funcionalidades">
          <Reveal className="lp-titulo">
            <h2>Todo lo que necesitas para cuidar tus equipos</h2>
            <p>Cinco herramientas conectadas entre sí, desde el registro de un activo hasta el panel de control.</p>
          </Reveal>
          <div className="lp-grid">
            {funcionalidades.map((f, i) => (
              <Reveal key={f.titulo} delay={i * 90} className={`lp-tarjeta${f.grande ? " grande" : ""}`}>
                <span className="lp-tarjeta-icono"><Icon name={f.icon} size={24}/></span>
                <h3>{f.titulo}</h3>
                <p>{f.texto}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="lp-seccion lp-oscura" id="escenas">
          <Reveal className="lp-titulo">
            <h2>Así se ve el control de tus activos</h2>
            <p>Tres escenas de demostración con datos ficticios: inventario, mantenimiento y supervisión.</p>
          </Reveal>
          <Reveal delay={120}><ScenesCarousel activos={activos} mantenimientos={mantenimientos}/></Reveal>
        </section>

        <section className="lp-seccion" id="proceso">
          <Reveal className="lp-titulo">
            <h2>Cómo funciona</h2>
            <p>Cuatro pasos para pasar del inventario disperso a un control ordenado.</p>
          </Reveal>
          <ol className="lp-pasos">
            {pasos.map((p, i) => (
              <Reveal as="li" key={p.titulo} delay={i * 110} className="lp-paso">
                <span className="lp-paso-num">{i + 1}</span>
                <span className="lp-paso-icono"><Icon name={p.icon} size={22}/></span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </Reveal>
            ))}
          </ol>
        </section>

        <section className="lp-final">
          <Reveal className="lp-final-in">
            <h2>Entra al panel y revisa el estado de tus equipos</h2>
            <p>Consulta activos, programa mantenimientos y atiende primero lo que está por vencer.</p>
            <Link className="btn btn-primario" to="/dashboard">Ingresar al panel administrativo<Icon name="arrow" size={18}/></Link>
          </Reveal>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-footer-in">
          <span className="lp-marca"><span className="lp-logo"><Icon name="assets" size={18}/></span><strong>ACTIVA<span>TI</span></strong></span>
          <span>Control de equipos, activos fijos y mantenimientos</span>
          <span>© {new Date().getFullYear()} ACTIVATI</span>
        </div>
      </footer>
    </div>
  );
}
