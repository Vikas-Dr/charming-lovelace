import { useState, useCallback } from 'react';
import { fetchVTUResult } from '../services/vtuApi';

/**
 * Custom hook to manage VTU result fetching state.
 * 
 * @returns {{ data, loading, error, fetchResult, reset }}
 */
export function useResultData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResult = useCallback(async ({ usn, semester }) => {
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await fetchVTUResult({ usn, semester });
      setData(result);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, fetchResult, reset };
}
