import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar, BottomNav } from '../components/Nav';
import { useEmergency } from '../context/EmergencyContext';
import { useGeo } from '../hooks/useGeo';

const DURATIONS = [
  { label: '5 min',  value: 5  * 60 },
  { label: '10 min', value: 10 * 60 },
  { label: '15 min', value: 15 * 60 },
  { label: '20 min', value: 20 * 60 },
  { label: '30 min', value: 30 * 60 },
];

/**
 * SafeWalk — set a timer. If you don't press "I'm Safe" before it expires,
 * the app automatically triggers the SOS emergency flow.
 *
 * Real use case: "I'm walking home, if I don't check in within 10 minutes,
 * something is wrong."
 */
export default function SafeWalk() {
  const navigate                        = useNavigate();
  const { triggerEmergency }            = useEmergency();
  const { lat, lng }                    = useGeo();
  const [selected, setSelected]         = useState(DURATIONS[1]); // 10 min default
  const [running, setRunning]           = useState(false);
  const [remaining, setRemaining]       = useState(0);
  const [expired, setExpired]           = useState(false);
  const [destination, setDestination]   = useState('');
  const timerRef                        = useRef(null);

  const startWalk = useCallback(() => {
    setRemaining(selected.value);
    setRunning(true);
    setExpired(false);
  }, [selected]);

  const cancelWalk = useCallback(() => {
    clearInterval(timerRef.current);
    setRunning(false);
    setRemaining(0);
    setExpired(false);
  }, []);

  const iAmSafe = useCallback(() => {
    clearInterval(timerRef.current);
    setRunning(false);
    setRemaining(0);
    navigate('/');
  }, [navigate]);

  // Countdown
  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(timerRef.current);
          setExpired(true);
          setRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running]);

  // Auto-trigger SOS when expired
  useEffect(() => {
    if (expired) {
      navigator.vibrate?.([300, 100, 300, 100, 600]);
      triggerEmergency();
      navigate('/emergency');
    }
  }, [expired, triggerEmergency, navigate]);

  const pct      = running ? (remaining / selected.value) * 100 : 100;
  const mins     = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs     = String(remaining % 60).padStart(2, '0');
  const r        = 70;
  const circ     = 2 * Math.PI * r;
  const dash     = circ * (1 - pct / 100);
  const urgColor = remaining < 60 ? '#dc2626' : remaining < 180 ? '#f59e0b' : 'var(--pink)';

  return (
    <div className="page">
      <Topbar/>
      <div className="scroll" style={{ paddingTop: 20 }}>

        {/* Header */}
        <div style={{ padding: '0 18px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🚶‍♀️</div>
          <h2 style={{ marginBottom: 6 }}>Safe Walk Timer</h2>
          <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
            Set a timer for your walk. If you don't press{' '}
            <strong style={{ color: 'var(--green)' }}>"I'm Safe"</strong> before it
            runs out, the app automatically triggers SOS.
          </p>
        </div>

        {!running ? (
          /* Setup UI */
          <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Destination (optional) */}
            <div className="field">
              <label>DESTINATION (optional)</label>
              <input
                type="text"
                placeholder="e.g. Hostel Block C, Home, Library…"
                value={destination}
                onChange={e => setDestination(e.target.value)}
              />
            </div>

            {/* Duration picker */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text3)', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 10 }}>
                HOW LONG IS YOUR WALK?
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {DURATIONS.map(d => (
                  <button
                    key={d.value}
                    onClick={() => setSelected(d)}
                    style={{
                      padding: '10px 16px', borderRadius: 'var(--r-sm)',
                      border: `1px solid ${selected.value === d.value ? 'var(--pink)' : 'var(--border)'}`,
                      background: selected.value === d.value ? 'var(--pink-glow)' : 'var(--card)',
                      color: selected.value === d.value ? 'var(--pink)' : 'var(--text2)',
                      fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700,
                      cursor: 'pointer', transition: 'all 0.15s', minHeight: 44,
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* How it works */}
            <div className="card" style={{ background: 'rgba(244,63,117,0.06)', border: '1px solid var(--pink-ring)' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--pink-soft)', letterSpacing: 1.5, marginBottom: 10, textTransform: 'uppercase' }}>
                HOW IT WORKS
              </div>
              {[
                '1. Set your walk duration and tap Start',
                '2. Walk to your destination normally',
                '3. Tap "I\'m Safe" when you arrive',
                '4. If you don\'t — SOS triggers automatically',
              ].map(s => (
                <div key={s} style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6, lineHeight: 1.7 }}>{s}</div>
              ))}
            </div>

            <button className="btn btn-pink" onClick={startWalk} style={{ marginTop: 4 }}>
              🚶‍♀️ &nbsp;Start {selected.label} Walk
            </button>

            {lat && (
              <p style={{ fontSize: 11, color: 'var(--green)', textAlign: 'center' }}>
                📍 Location active — alerts will include your position
              </p>
            )}
          </div>
        ) : (
          /* Running UI */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 18px', gap: 24 }}>

            {/* Circular countdown */}
            <div style={{ position: 'relative', width: 180, height: 180 }}>
              <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8"/>
                <circle
                  cx="90" cy="90" r={r}
                  fill="none"
                  stroke={urgColor}
                  strokeWidth="8"
                  strokeDasharray={circ}
                  strokeDashoffset={dash}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }}
                />
              </svg>
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 2,
              }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 36, fontWeight: 700, color: urgColor, letterSpacing: 3 }}>
                  {mins}:{secs}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: 2, textTransform: 'uppercase' }}>
                  remaining
                </div>
              </div>
            </div>

            {destination && (
              <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text2)' }}>
                📍 Walking to: <strong style={{ color: 'var(--text)' }}>{destination}</strong>
              </div>
            )}

            {remaining < 60 && (
              <div style={{
                padding: '10px 16px', background: 'rgba(220,38,38,0.12)',
                border: '1px solid rgba(220,38,38,0.3)', borderRadius: 'var(--r-sm)',
                fontSize: 13, fontWeight: 700, color: '#fca5a5', textAlign: 'center',
                animation: 'blink 0.8s ease-in-out infinite',
              }}>
                ⚠️ Less than 1 minute left — press "I'm Safe" now!
              </div>
            )}

            <button
              onClick={iAmSafe}
              style={{
                width: '100%', minHeight: 58,
                background: 'linear-gradient(135deg, #16a34a, #14532d)',
                border: 'none', borderRadius: 'var(--r)',
                color: '#fff', fontSize: 17, fontWeight: 900,
                cursor: 'pointer', fontFamily: 'var(--font)',
                boxShadow: '0 4px 24px rgba(22,163,74,0.35)',
              }}
            >
              ✅ &nbsp;I'm Safe — I Arrived
            </button>

            <button
              onClick={cancelWalk}
              style={{
                width: '100%', minHeight: 46,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 'var(--r)',
                color: 'rgba(255,255,255,0.35)', fontSize: 13,
                cursor: 'pointer', fontFamily: 'var(--font)',
              }}
            >
              Cancel walk timer
            </button>
          </div>
        )}

        <div style={{ height: 20 }}/>
      </div>
      <BottomNav/>
    </div>
  );
}
