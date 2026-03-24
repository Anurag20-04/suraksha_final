import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import api from '../utils/api';
import { io } from 'socket.io-client';

const Ctx = createContext(null);
const SOCKET_URL = process.env.REACT_APP_SOCKET || 'http://localhost:5000';

export function EmergencyProvider({ children }) {
  const [isActive,  setIsActive]  = useState(false);
  const [alertId,   setAlertId]   = useState(null);
  const [elapsed,   setElapsed]   = useState(0);
  const [location,  setLocation]  = useState({ lat: null, lng: null });
  const [recState,  setRecState]  = useState('idle'); // idle|recording|uploading|done|failed
  const [notified,  setNotified]  = useState([]);
  const [uploadUrl, setUploadUrl] = useState('');

  const timerRef    = useRef(null);
  const locInterval = useRef(null);
  const mrRef       = useRef(null);
  const chunksRef   = useRef([]);
  const streamRef   = useRef(null);
  const socketRef   = useRef(null);
  const alertIdRef  = useRef(null);
  const recRef      = useRef('idle'); // always fresh — avoids stale closures

  const setRec = (v) => { recRef.current = v; setRecState(v); };

  useEffect(() => { alertIdRef.current = alertId; }, [alertId]);

  // ── Geolocation promise ──
  const getPos = () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('no geolocation')); return; }
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  // ── Start mic recording ──
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      // Try webm/opus first, fall back to whatever browser supports
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'audio/webm';
      if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = '';
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      chunksRef.current = [];
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.start(1000);
      mrRef.current = mr;
      setRec('recording');
    } catch (err) {
      console.warn('Mic denied, location-only mode:', err.message);
      setRec('failed');
    }
  }, []);

  // ── Stop + upload to Cloudinary via backend ──
  const stopAndUpload = useCallback(async (aId) => {
    if (!mrRef.current || mrRef.current.state === 'inactive') return;
    setRec('uploading');

    // Wait for final data
    await new Promise(resolve => {
      mrRef.current.onstop = resolve;
      mrRef.current.stop();
    });
    streamRef.current?.getTracks().forEach(t => t.stop());

    if (!chunksRef.current.length) { setRec('failed'); return; }

    try {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      const form = new FormData();
      form.append('file', blob, `sos_${Date.now()}.webm`);
      form.append('type', 'audio');
      if (aId) form.append('alertId', aId);

      const { data } = await api.post('/recordings/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      setUploadUrl(data.recording?.url || '');
      setRec('done');
    } catch (err) {
      console.warn('Upload failed:', err.message);
      setRec('failed');
    }
  }, []);

  // ── TRIGGER — main emergency flow ──
  const triggerEmergency = useCallback(async () => {
    if (isActive) return;

    navigator.vibrate?.([200, 100, 200, 100, 500]);
    setIsActive(true);
    setElapsed(0);
    setRec('idle');
    setUploadUrl('');

    // Get location
    let pos = { lat: 20.5937, lng: 78.9629 }; // India centre fallback
    try { pos = await getPos(); } catch {}
    setLocation(pos);

    // Create alert (works without login — optionalAuth on backend)
    let createdId = null;
    try {
      const { data } = await api.post('/alerts', { lat: pos.lat, lng: pos.lng });
      createdId = data.alert._id;
      setAlertId(createdId);
      setNotified(data.notified || []);
    } catch {
      // Offline / server down — still show emergency screen
      setNotified([
        { name: 'Police',         phone: '100'  },
        { name: 'Ambulance',      phone: '102'  },
        { name: 'Women Helpline', phone: '1091' },
      ]);
    }

    // Real-time socket room
    const sock = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = sock;
    if (createdId) sock.emit('join-room', createdId);

    // Live location every 15s
    locInterval.current = setInterval(async () => {
      try {
        const p = await getPos();
        setLocation(p);
        if (alertIdRef.current) {
          api.patch(`/alerts/${alertIdRef.current}/location`, { lat: p.lat, lng: p.lng }).catch(() => {});
          sock.emit('location-ping', { alertId: alertIdRef.current, lat: p.lat, lng: p.lng });
        }
      } catch {}
    }, 15000);

    // Timer
    timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000);

    // Start mic recording async (doesn't block UI)
    startRecording();
  }, [isActive, startRecording]);

  // ── Shared teardown ──
  const teardown = useCallback(async (status) => {
    clearInterval(timerRef.current);
    clearInterval(locInterval.current);
    socketRef.current?.disconnect();

    // Upload if still recording
    if (recRef.current === 'recording') {
      await stopAndUpload(alertIdRef.current);
    }

    if (alertIdRef.current) {
      api.patch(`/alerts/${alertIdRef.current}/resolve`, { status }).catch(() => {});
    }

    setIsActive(false);
    setAlertId(null);
    setElapsed(0);
    setNotified([]);
    setRec('idle');
    setUploadUrl('');
    mrRef.current   = null;
    chunksRef.current = [];
  }, [stopAndUpload]);

  const cancelEmergency  = useCallback(() => teardown('cancelled'), [teardown]);
  const resolveEmergency = useCallback(() => teardown('resolved'),  [teardown]);

  // Format timer
  const fmt = `${String(Math.floor(elapsed / 60)).padStart(2,'0')}:${String(elapsed % 60).padStart(2,'0')}`;

  // Cleanup on unmount
  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearInterval(locInterval.current);
    socketRef.current?.disconnect();
  }, []);

  return (
    <Ctx.Provider value={{
      isActive, alertId, elapsed, fmt, location, recState,
      notified, uploadUrl,
      triggerEmergency, cancelEmergency, resolveEmergency,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const useEmergency = () => useContext(Ctx);
