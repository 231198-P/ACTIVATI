import { useContext } from "react";
import { ToastContext } from "./ToastContext";

export default function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast debe utilizarse dentro de ToastProvider");
  return notify;
}
