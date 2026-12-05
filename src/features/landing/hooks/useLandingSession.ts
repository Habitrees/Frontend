import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getAuthenticatedSession,
  refreshAccessToken,
  subscribeToSession,
} from "../../../shared/api/axios";

export function useLandingSession() {
  const authenticated = useSyncExternalStore(
    subscribeToSession,
    getAuthenticatedSession
  );

  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (authenticated !== null) return;

    let active = true;

    void refreshAccessToken()
      .catch(() => undefined)
      .finally(() => {
        if (active) {
          setChecked(true);
        }
      });

    return () => {
      active = false;
    };
  }, [authenticated]);

  const isAuthenticated = authenticated === true;
  const isLoading = authenticated === null && !checked;
  const isGuest =
    authenticated === false || (authenticated === null && checked);

  return {
    isAuthenticated,
    isLoading,
    isGuest,
  };
}
