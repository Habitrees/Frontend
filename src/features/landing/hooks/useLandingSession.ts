import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getAuthenticatedSession,
  refreshAccessToken,
  subscribeToSession,
} from "../../../shared/api/axios";

export function useLandingSession() {
  const authenticated = useSyncExternalStore(subscribeToSession, getAuthenticatedSession);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (authenticated !== null) return;

    let active = true;
    void refreshAccessToken().catch(() => {
      if (active) setChecked(true);
    });

    return () => { active = false; };
  }, [authenticated]);

  return authenticated === false || (authenticated === null && checked);
}
