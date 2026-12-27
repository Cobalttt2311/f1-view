import { useState, useCallback } from "react";

/**
 * Manages server-side sort state (sortKey + sortDir) without running any client-side sorting.
 */
export function useServerSort(defaultKey = null, defaultDir = "asc") {
  const [sortKey, setSortKey] = useState(defaultKey);
  const [sortDir, setSortDir] = useState(defaultDir);

  const requestSort = useCallback((key) => {
    setSortKey((prevKey) => {
      if (prevKey === key) {
        setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        return prevKey;
      }
      setSortDir("asc");
      return key;
    });
  }, []);

  const resetSort = useCallback(
    (nextKey = defaultKey, nextDir = defaultDir) => {
      setSortKey(nextKey);
      setSortDir(nextDir);
    },
    [defaultKey, defaultDir]
  );

  return { sortKey, sortDir, requestSort, resetSort };
}
