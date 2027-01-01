import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import {
  getAuthenticatedSession,
  refreshAccessToken,
  subscribeToSession,
} from "../shared/api/axios";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const authenticated = useSyncExternalStore(subscribeToSession, getAuthenticatedSession);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (authenticated !== null || failed) return;

    let active = true;
    // The shared client deduplicates refreshes and publishes false on 401.
    void refreshAccessToken().catch(() => {
      if (active && getAuthenticatedSession() === null) setFailed(true);
    });

    return () => {
      active = false;
    };
  }, [authenticated, failed]);

  if (authenticated === true) return children;
  if (authenticated === false) return <Navigate to="/login" replace />;

  return (
    <main dir="rtl" className="grid min-h-screen place-content-center text-center">
      {failed ? (
        <div role="alert">
          <p>بررسی وضعیت ورود انجام نشد.</p>
          <button type="button" className="mt-4 underline" onClick={() => setFailed(false)}>
            تلاش مجدد
          </button>
        </div>
      ) : (
        <p role="status">در حال بررسی وضعیت ورود…</p>
      )}
    </main>
  );
}
