import { useCallback, useEffect, useRef, useState } from "react";
import { ToastContext } from "./ToastContext";
import Icon from "./Icon";

export default function ToastProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const timers = useRef(new Map());
  useEffect(() => () => {
    for (const timer of timers.current.values()) window.clearTimeout(timer);
    timers.current.clear();
  }, []);

  const dismiss = useCallback((id) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setMessages((items) => items.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((message, type = "success") => {
    const id = crypto.randomUUID();
    setMessages((items) => [...items.slice(-3), { id, message, type }]);
    timers.current.set(id, window.setTimeout(() => dismiss(id), 4300));
  }, [dismiss]);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {messages.map((item) => (
          <div className={`toast toast-${item.type}`} key={item.id} role="status">
            <span className="toast-icon"><Icon name={item.type === "error" ? "warning" : "check"} size={20}/></span>
            <p>{item.message}</p>
            <button type="button" onClick={() => dismiss(item.id)} aria-label="Cerrar aviso"><Icon name="close" size={17}/></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
