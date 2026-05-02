import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { getMyInitiative, type ApiInitiative } from "@/lib/api";
import { getUserSession } from "@/pages/sign-in-up";

interface UserInitiativeContextValue {
  initiative: ApiInitiative | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const UserInitiativeContext = createContext<UserInitiativeContextValue>({
  initiative: null,
  loading: false,
  error: null,
  reload: () => {},
});

export function UserInitiativeProvider({ children }: { children: ReactNode }) {
  const [initiative, setInitiative] = useState<ApiInitiative | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const session = getUserSession();
    if (!session?.id) {
      setInitiative(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getMyInitiative(session.id);
      setInitiative(data);
    } catch {
      setError("فشل تحميل المبادرة");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const onStorage = () => {
      const s = getUserSession();
      if (!s?.id) {
        setInitiative(null);
        setLoading(false);
      } else {
        load();
      }
    };
    // Re-pull when the tab regains focus or becomes visible so admin-side
    // changes (status updates, deletions) propagate without a hard refresh.
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  return (
    <UserInitiativeContext.Provider value={{ initiative, loading, error, reload: load }}>
      {children}
    </UserInitiativeContext.Provider>
  );
}

export function useUserInitiativeContext() {
  return useContext(UserInitiativeContext);
}
