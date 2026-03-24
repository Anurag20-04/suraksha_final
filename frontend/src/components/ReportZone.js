import React, { useState } from 'react';
import api from '../utils/api';

const TYPES = [
  { id: 'harassment',        label: '😰 Harassment',        color: '#dc2626' },
  { id: 'theft',             label: '🔓 Theft / Robbery',   color: '#f59e0b' },
  { id: 'poor-lighting',     label: '🌑 Poor Lighting',      color: '#6366f1' },
  { id: 'suspicious-person', label: '👁 Suspicious Person',  color: '#f97316' },
  { id: 'other',             label: '⚠️ Other',              color: '#94a3b8' },
];

export default function ReportZone({ lat, lng, onClose }) {
  const [type, setType]         = useState('');
  const [desc, setDesc]         = useState('');
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);

  const submit = async () => {
    if (!type) return;
    setLoading(true);
    try {
      await api.post('/reports', { lat, lng, type, description: desc });
      setDone(true);
      setTimeout(() => onClose?.(), 2000);
    } catch {
      alert('Failed to submit. Check your connection.');
    }
    setLoading(false);
  };

  if (done) return (
    <div style={{
      padding: '30px 20px', textAlign: 'center',
      background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
      borderRadius: 'var(--r)',
    }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--green)', marginBottom: 6 }}>Report submitted!</div>
      <div style={{ fontSize: 13, color: 'var(--text2)' }}>Thank you for making this area safer for everyone.</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h3 style={{ fontSize: 16, fontWeight: 800 }}>Report Unsafe Area</h3>
      <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7, marginTop: -6 }}>
        Your report is anonymous and helps other women stay safe.
        {lat && <> &nbsp;📍 Location: {lat.toFixed(4)}, {lng.toFixed(4)}</>}
      </p>

      {/* Type picker */}
      <div>
        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text3)', letterSpacing: 1.5, marginBottom: 8, textTransform: 'uppercase' }}>
          What happened?
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {TYPES.map(t => (
            <button
              key={t.id}
              onClick={() => setType(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 14px', borderRadius: 'var(--r-sm)',
                background: type === t.id ? `${t.color}18` : 'var(--card)',
                border: `1px solid ${type === t.id ? t.color + '55' : 'var(--border)'}`,
                cursor: 'pointer', fontFamily: 'var(--font)',
                fontSize: 14, fontWeight: type === t.id ? 700 : 500,
                color: type === t.id ? t.color : 'var(--text)',
                textAlign: 'left', transition: 'all 0.15s',
              }}
            >
              <span style={{
                width: 10, height: 10, borderRadius: '50%',
                background: type === t.id ? t.color : 'transparent',
                border: `2px solid ${type === t.id ? t.color : 'var(--border2)'}`,
                flexShrink: 0, transition: 'all 0.15s',
              }}/>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional description */}
      <div>
        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text3)', letterSpacing: 1.5, marginBottom: 6, textTransform: 'uppercase' }}>
          Description (optional)
        </div>
        <textarea
          rows={3}
          placeholder="Briefly describe what happened…"
          value={desc}
          onChange={e => setDesc(e.target.value)}
          style={{
            width: '100%', padding: '12px 14px',
            background: 'var(--input-bg)', border: '1px solid var(--border)',
            borderRadius: 'var(--r-sm)', color: 'var(--text)',
            fontFamily: 'var(--font)', fontSize: 13, resize: 'none',
            outline: 'none', lineHeight: 1.6,
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--pink)'; e.target.style.boxShadow = '0 0 0 3px var(--pink-glow)'; }}
          onBlur={e  => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
        />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          className="btn btn-pink"
          onClick={submit}
          disabled={!type || loading}
          style={{ flex: 2 }}
        >
          {loading ? <><span className="spin"/> Submitting…</> : '🚩 Submit Report'}
        </button>
        <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
      </div>
    </div>
  );
}
