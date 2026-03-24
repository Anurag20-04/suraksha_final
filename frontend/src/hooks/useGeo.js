import { useState, useEffect, useCallback } from 'react';

export function useGeo() {
  const [pos, setPos]         = useState({ lat: null, lng: null });
  const [perm, setPerm]       = useState('unknown');
  const [loading, setLoading] = useState(false);

  const request = useCallback(() => {
    if (!navigator.geolocation) { setPerm('denied'); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      p => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setPerm('granted');
        setLoading(false);
      },
      () => { setPerm('denied'); setLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then(r => {
        setPerm(r.state);
        if (r.state === 'granted') request();
        r.onchange = () => { setPerm(r.state); if (r.state === 'granted') request(); };
      });
    }
  }, [request]);

  return { ...pos, perm, loading, request };
}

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
      const check = () => setSlow(['slow-2g','2g','3g'].includes(conn.effectiveType));
      check();
      conn.addEventListener('change', check);
      return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); conn.removeEventListener('change', check); };
    }
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  return { online, slow, bad: !online || slow };
}
