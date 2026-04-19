import { useEffect, useState } from "react";
import { toast } from "../lib/toast";

export function Toast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timeout: number | undefined;
    const unsub = toast.subscribe((msg) => {
      setMessage(msg);
      if (timeout) window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setMessage(null), 1500);
    });
    return () => {
      unsub();
      if (timeout) window.clearTimeout(timeout);
    };
  }, []);

  if (!message) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}
