import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";

const slides = [
  {
    kicker: "UNA NUEVA FORMA DE ADMINISTRAR",
    title: "Cada activo bajo control.",
    emphasis: "Cada decisión, más simple.",
    body: "Organiza el inventario de tu institución con información clara, accesible y siempre a la mano.",
    action: "Explorar activos", to: "/activos", image: "/banners/activos.svg", color: "blue"
  },
  {
    kicker: "MANTENIMIENTO INTELIGENTE",
    title: "Anticípate a las fallas.",
    emphasis: "Protege tus equipos.",
    body: "Programa revisiones y da seguimiento a cada intervención sin perder de vista los próximos plazos.",
    action: "Ver mantenimientos", to: "/mantenimientos", image: "/banners/mantenimiento.svg", color: "purple"
  },
  {
    kicker: "INFORMACIÓN PARA ACTUAR",
    title: "Todos los indicadores.",
    emphasis: "En un solo lugar.",
    body: "Consulta el estado del equipamiento y prioriza lo que realmente necesita atención.",
    action: "Registrar un activo", to: "/activos/nuevo", image: "/banners/analitica.svg", color: "cyan"
  },
];

export default function HeroCarousel({ puedeEditar = true }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((index) => (index + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const jump = (direction) => setActive((index) => (index + direction + slides.length) % slides.length);

  return (
    <section className={`hero-carousel hero-${slides[active].color}`}
      aria-label="Presentación del sistema"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)} onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}>
      {slides.map((slide, index) => (
        <div key={slide.title} className={`hero-slide ${index === active ? "hero-slide-active" : ""}`}
          aria-hidden={index !== active}>
          <div className="hero-copy">
            <div className="hero-eyebrow"><Icon name="sparkle" size={15}/>{slide.kicker}</div>
            <h2>{slide.title}<br/><span>{slide.emphasis}</span></h2>
            <p>{slide.body}</p>
            {index === active ? (
              <Link className="hero-cta" to={!puedeEditar && slide.to === "/activos/nuevo" ? "/reportes" : slide.to}>{!puedeEditar && slide.to === "/activos/nuevo" ? "Ver reportes" : slide.action}<Icon name="arrow" size={17}/></Link>
            ) : <span className="hero-cta hero-cta-placeholder" aria-hidden="true">{!puedeEditar && slide.to === "/activos/nuevo" ? "Ver reportes" : slide.action}</span>}
          </div>
          <img className="hero-art" src={slide.image} alt="" loading={index === 0 ? "eager" : "lazy"}/>
        </div>
      ))}
      <div className="hero-bottom">
        <div className="hero-dots" role="group" aria-label="Seleccionar diapositiva">
          {slides.map((slide, index) => (
            <button key={slide.title} type="button" aria-label={`Ver diapositiva ${index + 1}: ${slide.title}`}
              aria-pressed={active === index} onClick={() => setActive(index)}
              className={`hero-dot ${active === index ? "selected" : ""}`} />
          ))}
        </div>
        <div className="hero-arrows">
          <button type="button" onClick={() => jump(-1)} aria-label="Diapositiva anterior"><Icon name="previous" size={17}/></button>
          <button type="button" onClick={() => jump(1)} aria-label="Siguiente diapositiva"><Icon name="chevron" size={17}/></button>
        </div>
      </div>
    </section>
  );
}
