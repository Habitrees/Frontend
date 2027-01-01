import { useEffect, useId, useRef, useState } from "react";
import { Info } from "lucide-react";

interface ReportAxisHintProps {
  axis: "horizontal" | "vertical";
  label: string;
  description: string;
}

export function ReportAxisHint({ axis, label, description }: ReportAxisHintProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const hintRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!visible) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !hintRef.current?.contains(event.target)) setVisible(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [visible]);

  return (
    <div className={`reports-axis-hint-row reports-axis-hint-row--${axis}`}>
      <span ref={hintRef} className="reports-axis-hint" onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
        <button type="button" dir="rtl" aria-describedby={id} className="reports-axis-hint-trigger"
          onFocus={() => setVisible(true)} onBlur={() => setVisible(false)} onClick={() => setVisible(true)}
          onKeyDown={(event) => { if (event.key === "Escape") setVisible(false); }}>
          {label}
          <Info size={14} aria-hidden="true" />
        </button>
        <span id={id} role="tooltip" dir="rtl" className="reports-axis-hint-popover" hidden={!visible}>
          {description}
        </span>
      </span>
    </div>
  );
}
