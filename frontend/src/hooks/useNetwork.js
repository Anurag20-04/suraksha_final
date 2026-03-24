import { useState, useEffect } from 'react';

export function useNetwork() {
  const [online, setOnline] = useState(navigator.onLine);
  const [slow, setSlow]     = useState(false);

  useEffect(() => {
    const on  = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online',  on);
    window.addEventListener('offline', off);

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn) {
      const check = () => setSlow(['slow-2g', '2g', '3g'].includes(conn.effectiveType) || conn.downlink < 1);
      check();
      conn.addEventListener('change', check);
      return () => {
        window.removeEventListener('online', on);
        window.removeEventListener('offline', off);
        conn.removeEventListener('change', check);
      };
    }
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return { online, slow, bad: !online || slow };
}
