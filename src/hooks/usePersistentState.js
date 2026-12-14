import { useEffect, useState } from "react";
import { loadJSON, saveJSON } from "../game/storage";

/**
 * useState backed by localStorage. Object defaults are shallow-merged with the
 * stored value so new settings keys appear for returning players.
 */
export function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = loadJSON(key, undefined);
    if (stored === undefined) return initialValue;

    if (Array.isArray(initialValue)) {
      return Array.isArray(stored) ? stored : initialValue;
    }

    if (initialValue && typeof initialValue === "object" && stored && typeof stored === "object") {
      return { ...initialValue, ...stored };
    }

    return stored;
  });

  useEffect(() => {
    saveJSON(key, value);
  }, [key, value]);

  return [value, setValue];
}
