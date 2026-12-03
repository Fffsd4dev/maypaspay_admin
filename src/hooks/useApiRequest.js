import { useEffect, useState } from 'react';
import { getErrorMessage } from '@/api/client';

/**
 * Runs `load()` whenever `key` changes and returns { data, loading, error }.
 * Answers from an older request are ignored, so fast filter changes never show stale data.
 *
 * key      any string that changes when the request should run again (e.g. JSON of the params)
 * enabled  pass false to skip loading (e.g. while a date range is invalid)
 */
export default function useApiRequest(load, key, { enabled = true, errorMessage = 'Could not load this data.' } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    load()
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(getErrorMessage(err, errorMessage)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [key, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error };
}