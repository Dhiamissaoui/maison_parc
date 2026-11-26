import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export function useEquipments(params, refreshKey = 0) {
  const key = JSON.stringify(params);
  const [reloadIndex, setReloadIndex] = useState(0);
  const [state, setState] = useState({ items: [], meta: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: null }));

    api
      .listEquipments(JSON.parse(key), controller.signal)
      .then((payload) => {
        setState({ items: payload.data, meta: payload.meta, loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState((current) => ({ ...current, loading: false, error }));
      });

    return () => controller.abort();
  }, [key, refreshKey, reloadIndex]);

  const reload = useCallback(() => setReloadIndex((index) => index + 1), []);

  return { ...state, reload };
}

export function useStats(refreshKey = 0) {
  const [reloadIndex, setReloadIndex] = useState(0);
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: null }));

    api
      .getStats(controller.signal)
      .then((payload) => setState({ data: payload.data, loading: false, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState((current) => ({ ...current, loading: false, error }));
      });

    return () => controller.abort();
  }, [refreshKey, reloadIndex]);

  const reload = useCallback(() => setReloadIndex((index) => index + 1), []);

  return { ...state, reload };
}
