import { useState, useEffect, useCallback } from "react";
import { getMyInitiative, type ApiInitiative } from "@/lib/api";
import { getUserSession } from "@/pages/sign-in-up";

export interface UserInitiativeState {
  initiative: ApiInitiative | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useUserInitiative(): UserInitiativeState {
  const [initiative, setInitiative] = useState<ApiInitiative | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const session = getUserSession();
    if (!session?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getMyInitiative(session.id);
      setInitiative(data);
    } catch (e) {
      setError("فشل تحميل المبادرة");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { initiative, loading, error, reload: load };
}
