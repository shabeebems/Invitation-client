"use client";

import { useEffect, useState } from "react";
import type { AdminUser } from "@/lib/api";
import { SESSION_REFRESH_EVENT, loadSession } from "@/lib/session";

/** Signed-in user for chrome (nav/banner). Refreshes after verify and when the tab is shown again. */
export function useSessionUser() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const next = await loadSession();
      if (!cancelled) {
        setUser(next);
        setChecked(true);
      }
    }

    void refresh();

    function onVisible() {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === SESSION_REFRESH_EVENT) {
        void refresh();
      }
    }

    function onRefresh() {
      void refresh();
    }

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(SESSION_REFRESH_EVENT, onRefresh);
    window.addEventListener("storage", onStorage);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(SESSION_REFRESH_EVENT, onRefresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return { user, checked };
}
