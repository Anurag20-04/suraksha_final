import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmergency } from '../context/EmergencyContext';
import ShareLocation from '../components/ShareLocation';

const REC_LABEL = {
  idle:      { icon: '⏳', text: 'Starting…',           color: 'var(--text2)'  },
  recording: { icon: '🎙️', text: 'Recording audio',      color: '#ef4444'       },
  uploading: { icon: '☁️',  text: 'Uploading to cloud…',  color: 'var(--yellow)' },
  done:      { icon: '✅', text: 'Evidence secured',     color: 'var(--green)'  },
  failed:    { icon: '📍', text: 'Location-only mode',   color: 'var(--yellow)' },
};

function Row({ icon, label, sub, stateLabel = 'ACTIVE', stateColor = 'var(--green)' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 'var(--r-sm)', padding: '13px 14px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'rgba(34,197,94,0.14)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
        }}>{icon}</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>{label}</div>
          {sub && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.38)', marginTop: 2, fontFamily: 'var(--mono)' }}>{sub}</div>}
        </div>
      </div>
      <div style={{ fontSize: 10, fontWeight: 800, color: stateColor, fontFamily: 'var(--mono)', letterSpacing: 0.5 }}>
        {stateLabel}
      </div>
    </div>
  );
}

export default function Emergency() {
  const navigate = useNavigate();
  const { isActive, fmt, location, recState, notified, uploadUrl, cancelEmergency, resolveEmergency } = useEmergency();
  const rec = REC_LABEL[recState] || REC_LABEL.idle;

  // Redirect to home if emergency not active (e.g. back button pressed)
  useEffect(() => {
    if (!isActive) navigate('/');
  }, [isActive, navigate]);

  // Shake-to-SOS is already triggered before reaching this screen.
  // Here we keep the page from sleeping on Android using a no-op wake lock.
  const wakeLockRef = useRef(null);
  useEffect(() => {
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen')
        .then(lock => { wakeLockRef.current = lock; })
        .catch(() => {});
    }
    return () => { wakeLockRef.current?.release().catch(() => {}); };
  }, []);

  const handleSafe   = async () => { await resolveEmergency(); navigate('/'); };
  const handleCancel = async () => { await cancelEmergency();  navigate('/'); };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 900,
      background: '#060208',
      display: 'flex', flexDirection: 'column',
      maxWidth: 430, margin: '0 auto',
      overflowY: 'auto', WebkitOverflowScrolling: 'touch',
    }}>
      {/* Atmospheric dark-red vignette */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: `
          radial-gradient(ellipse 120% 60% at 50% 0%, rgba(127,29,29,0.42) 0%, transparent 62%),
          radial-gradient(ellipse 80% 40% at 50% 100%, rgba(100,10,10,0.2) 0%, transparent 60%)
        `,
        animation: 'em-breath 3.5s ease-in-out infinite',
      }}/>
      <style>{`@keyframes em-breath{0%,100%{opacity:.8}50%{opacity:1}}`}</style>

      <div style={{
        position: 'relative', zIndex: 1,
        padding: '36px 20px 50px',
        display: 'flex', flexDirection: 'column',
        gap: 18, alignItems: 'center',
        minHeight: '100%',
      }}>

        {/* ── Active pill ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 16px', borderRadius: 100,
          background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)',
          fontSize: 11, fontWeight: 800, color: '#fca5a5', letterSpacing: 1.5,
        }}>
          <span style={{ width: 8, height: 8, background: '#ef4444', borderRadius: '50%', animation: 'blink 0.9s infinite' }}/>
          EMERGENCY ACTIVE
        </div>

        {/* ── Headline ── */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 34, fontWeight: 900, color: '#fff', lineHeight: 1.15, marginBottom: 8 }}>
            Help is<br/>on the way
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)' }}>
            Stay calm · Keep your phone close
          </p>
        </div>

        {/* ── Timer ── */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--mono)', fontSize: 58, fontWeight: 700,
            color: 'rgba(255,255,255,0.92)', letterSpacing: 6, lineHeight: 1,
          }}>
            {fmt}
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.28)', letterSpacing: 3, marginTop: 5 }}>
            TIME ELAPSED
          </div>
        </div>

        {/* ── Status rows ── */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Row
            icon={rec.icon}
            label={rec.text}
            sub={uploadUrl ? 'Saved to Cloudinary ✓' : recState === 'recording' ? 'Capturing…' : ''}
            stateLabel={recState === 'recording' ? '🔴 REC' : recState === 'done' ? 'SAVED' : recState === 'uploading' ? 'UPLOADING' : 'ACTIVE'}
            stateColor={rec.color}
          />
          <Row
            icon="📍"
            label="Live Location"
            sub={location.lat ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : 'Acquiring GPS…'}
            stateLabel="LIVE"
            stateColor="var(--green)"
          />
          <Row
            icon="📢"
            label="Alerts Dispatched"
            sub={`${notified.length} contact${notified.length !== 1 ? 's' : ''} notified`}
            stateLabel="SENT"
            stateColor="var(--green)"
          />
        </div>

        {/* ── Notified list ── */}
        <div style={{
          width: '100%',
          background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.18)',
          borderRadius: 'var(--r)', padding: '14px 16px',
        }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: '#4ade80', letterSpacing: 2, marginBottom: 10, textTransform: 'uppercase' }}>
            Alerts sent to
          </div>
          {(notified.length ? notified : [
            { name: 'Police', phone: '100' },
            { name: 'Ambulance', phone: '102' },
          ]).map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
              <span style={{ color: '#4ade80', fontSize: 12, flexShrink: 0 }}>✔</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', flex: 1, fontWeight: 600 }}>{c.name}</span>
              <a href={`tel:${c.phone}`} style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>{c.phone}</a>
            </div>
          ))}
        </div>

        {/* ── Share location ── */}
        <ShareLocation lat={location.lat} lng={location.lng}/>

        {/* ── Direct call buttons ── */}
        <div style={{ width: '100%', display: 'flex', gap: 10 }}>
          <a href="tel:100" style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            padding: '14px 8px', borderRadius: 'var(--r-sm)', textDecoration: 'none',
            background: 'rgba(59,130,246,0.14)', border: '1px solid rgba(59,130,246,0.28)',
            fontSize: 13, fontWeight: 800, color: '#93c5fd', fontFamily: 'var(--font)', minHeight: 48,
          }}>🚔 Police 100</a>
          <a href="tel:1091" style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            padding: '14px 8px', borderRadius: 'var(--r-sm)', textDecoration: 'none',
            background: 'rgba(244,63,117,0.12)', border: '1px solid rgba(244,63,117,0.22)',
            fontSize: 13, fontWeight: 800, color: 'var(--pink-soft)', fontFamily: 'var(--font)', minHeight: 48,
          }}>📞 Helpline 1091</a>
        </div>

        {/* ── Resolution buttons ── */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button onClick={handleSafe} style={{
            width: '100%', minHeight: 54, border: 'none', borderRadius: 'var(--r)',
            background: 'linear-gradient(135deg, #16a34a, #14532d)',
            color: '#fff', fontSize: 16, fontWeight: 900, cursor: 'pointer',
            fontFamily: 'var(--font)', letterSpacing: 0.3,
            boxShadow: '0 4px 20px rgba(22,163,74,0.3)',
          }}>
            ✅ &nbsp;I'm Safe — Stop Alert
          </button>
          <button onClick={handleCancel} style={{
            width: '100%', minHeight: 48, borderRadius: 'var(--r)',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.04)',
            color: 'rgba(255,255,255,0.35)', fontSize: 14, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'var(--font)',
          }}>
            Cancel (false alarm)
          </button>
        </div>

      </div>
    </div>
  );
}
