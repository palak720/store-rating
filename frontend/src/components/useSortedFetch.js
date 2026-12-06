import { useEffect, useState, useCallback } from 'react';
import api from '../api';

// Fetches a list with debounced filters + sort state. Returns { rows, loading, error, sort, setSort, refresh }.
export default function useSortedFetch(url, filters, defaultSort) {
  const [rows, setRows] = useState([]);
  const [sort, setSort] = useState(defaultSort);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const key = JSON.stringify([filters, sort, tick]);
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get(url, { params: { ...filters, ...sort } });
        if (!cancelled) { setRows(data); setError(''); }
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || 'Could not load data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key]);

  return { rows, loading, error, sort, setSort, refresh };
}
