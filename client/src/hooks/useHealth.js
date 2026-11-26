import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export function useHealth() {
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    const controller = new AbortController();

    api
      .health(controller.signal)
      .then(() => setStatus('online'))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setStatus('offline');
      });

    return () => controller.abort();
  }, []);

  return status;
}
