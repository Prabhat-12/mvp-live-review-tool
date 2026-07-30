import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

const MOBILE_MAX_WIDTH = 767;

export function MobileWarningBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
    const update = () => setShow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!show) return null;

  return (
    <div
      role="status"
      className="flex flex-shrink-0 items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-slate-800"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.75} />
      <p>
        Markd works best on desktop. Some features may be limited on smaller screens.
      </p>
    </div>
  );
}
