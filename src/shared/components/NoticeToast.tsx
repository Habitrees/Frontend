import { useEffect } from "react";
import { Info } from "lucide-react";
import "./notice-toast.css";

export function NoticeToast({ notice, onDismiss }: {
  notice: { message: string } | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onDismiss, 2200);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss]);

  return (
    <div className="notice-toast-region" role="status">
      {notice && (
        <p className="notice-toast"><Info size={20} aria-hidden="true" /> <span>{notice.message}</span></p>
      )}
    </div>
  );
}
