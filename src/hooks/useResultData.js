import { useState, useCallback, useEffect } from 'react';
import { fetchVTUResult, fetchCaptcha, fetchActiveCycles } from '../services/vtuApi';

/**
 * Custom hook to manage VTU result fetching state.
 * 
 * @returns {{ data, loading, error, captcha, fetchResult, loadCaptcha, reset }}
 */
export function useResultData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [captcha, setCaptcha] = useState(null);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [cyclesLoading, setCyclesLoading] = useState(false);
  const [cyclesError, setCyclesError] = useState(null);

  // Load active cycles on mount
  useEffect(() => {
    const loadCycles = async () => {
      setCyclesLoading(true);
      setCyclesError(null);
      try {
        const data = await fetchActiveCycles();
        setCycles(data);
      } catch (err) {
        setCyclesError(err.message || 'Failed to load exam cycles');
        console.error(err.message);
      } finally {
        setCyclesLoading(false);
      }
    };
    loadCycles();
  }, []);

  const loadCaptcha = useCallback(async (cycle) => {
    setCaptchaLoading(true);
    setCaptchaError(null);
    try {
      const captchaData = await fetchCaptcha(cycle);
      setCaptcha(captchaData);
    } catch (err) {
      setCaptchaError(err.message || 'Failed to load CAPTCHA');
      console.error(err.message);
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  const fetchResult = useCallback(async ({ usn, semester, captchaCode, cookie, token, cycle }) => {
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await fetchVTUResult({ usn, semester, captchaCode, cookie, token, cycle });
      setData(result);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
      // Refresh captcha on failure
      loadCaptcha(cycle);
    } finally {
      setLoading(false);
    }
  }, [loadCaptcha]);

  const reset = useCallback((cycle) => {
    setData(null);
    setError(null);
    setLoading(false);
    loadCaptcha(cycle);
  }, [loadCaptcha]);

  return {
    data,
    loading,
    error,
    captcha,
    captchaLoading,
    captchaError,
    cycles,
    cyclesLoading,
    cyclesError,
    fetchResult,
    loadCaptcha,
    reset
  };
}
