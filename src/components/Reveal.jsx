import { useEffect, useRef, useState } from "react";

/** Revelado progresivo al entrar al viewport; no oculta contenido sin JS. */
export default function Reveal({ children, as: Tag = "div", className = "", delay = 0 }) {
  const element = useRef(null);
  const [isVisible, setVisible] = useState(false);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={element} className={`reveal ${isVisible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` }}>
      {children}
    </Tag>
  );
}
