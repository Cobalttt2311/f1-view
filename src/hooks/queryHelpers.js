/**
 * Scoped TanStack Query v5 placeholderData helper.
 * Preserves previous data ONLY when the leading context keys match
 * (e.g. changing sort column/direction or timezone on the SAME round/season/metric),
 * while returning `undefined` when switching session, metric, round, or season
 * so `isLoading` triggers immediately and the UI never appears frozen.
 */
export function keepIfSameKey(...contextValues) {
  return (previousData, previousQuery) => {
    if (!previousData || !previousQuery?.queryKey) return undefined;
    const prevKey = previousQuery.queryKey;
    return contextValues.every((val, idx) => prevKey[idx] === val)
      ? previousData
      : undefined;
  };
}
