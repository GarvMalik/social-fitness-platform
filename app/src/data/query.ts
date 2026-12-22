import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

// A tiny cache-free query layer: screens reload on focus, on pull-to-refresh, and whenever a write calls invalidate().
const listeners = new Set<() => void>();

/** Call after a write so every mounted screen refreshes its data. */
export function invalidate() {
  for (const l of [...listeners]) l();
}

type State<T> = { key: string; data: T | null; error: unknown };

/**
 * `deps` identify what is being loaded (for example the group id). Data from earlier deps is never shown
 * as if it belonged to the new ones: `loading` stays true until the first result for the current deps.
 */
export function useQuery<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const key = JSON.stringify(deps.map((d) => (typeof d === 'object' && d !== null ? 'obj' : d)));
  const [state, setState] = useState<State<T>>({ key: '', data: null, error: null });
  const [refreshing, setRefreshing] = useState(false);
  const loadRef = useRef(load);
  const keyRef = useRef(key);
  const lastRun = useRef(0);
  useLayoutEffect(() => { loadRef.current = load; keyRef.current = key; });

  const run = useCallback(async (pull = false) => {
    const k = keyRef.current;
    lastRun.current = Date.now();
    if (pull) setRefreshing(true);
    try {
      const data = await loadRef.current();
      if (keyRef.current === k) setState({ key: k, data, error: null });
    } catch (error) {
      if (keyRef.current === k) setState((s) => ({ key: k, data: s.key === k ? s.data : null, error }));
    } finally {
      if (pull) setRefreshing(false);
    }
  }, []);

  useEffect(() => { run(); }, [key, run]);
  // Refocusing a screen refreshes it, but not right after the mount load.
  useFocusEffect(useCallback(() => { if (Date.now() - lastRun.current > 1500) run(); }, [run]));
  useEffect(() => {
    const l = () => { run(); };
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, [run]);

  const current = state.key === key;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: !current,
    refreshing,
    reload: () => run(true),
  };
}
