import { useEffect, useRef, useState } from "react";

export default function AnimatedNumber({ value = 0 }) {
  const [shown, setShown] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const from = previous.current;
    const shouldReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = shouldReduce ? 0 : 850;
    let frame;
    const start = performance.now();
    function tick(now) {
      const fraction = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - fraction, 3);
      setShown(Math.round(from + (target - from) * eased));
      if (fraction < 1) frame = requestAnimationFrame(tick);
      else previous.current = target;
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown.toLocaleString("es-PE")}</>;
}
