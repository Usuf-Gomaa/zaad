import { useEffect, useState } from "react";
import { liveQuery } from "dexie";
import { moduleRepositories, type ModulePreference } from "../../db/modules";
export function useModulePreferences() {
  const [preferences, setPreferences] = useState<ModulePreference[]>([]);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    setError(false);
    const subscription = liveQuery(() =>
      moduleRepositories.preferences.list(),
    ).subscribe({ next: setPreferences, error: () => setError(true) });
    return () => subscription.unsubscribe();
  }, [retry]);
  return { preferences, error, retry: () => setRetry((n) => n + 1) };
}
