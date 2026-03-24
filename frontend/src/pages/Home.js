import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar, BottomNav } from '../components/Nav';
import SOSButton from '../components/SOSButton';
import { useAuth } from '../context/AuthContext';
import { useEmergency } from '../context/EmergencyContext';
import { useGeo, useNetwork } from '../hooks/useGeo';
import { useShakeToSOS } from '../hooks/useShakeToSOS';

// ── Risk zones for NSHM campus ──
const ZONES = [
  { name: 'NSHM Main Gate',        score: 25, level: 'safe',     reason: 'Guarded, well-lit' },
  { name: 'Hostel Road',           score: 45, level: 'moderate', reason: 'Low light at night' },
  { name: 'Market Area',           score: 50, level: 'moderate', reason: 'Crowded, risky at night' },
  { name: 'Durgapur Station Road', score: 60, level: 'moderate', reason: 'High traffic, incidents reported' },
  { name: 'Dark Side Streets',     score: 70, level: 'danger',   reason: 'No CCTV, harassment reported' },
  { name: 'Industrial Stretch',    score: 75, level: 'danger',   reason: 'Isolated, low footfall' },
  { name: 'Isolated Bypass',       score: 80, level: 'danger',   reason: 'Critical — avoid after dark' },
];

const LEVEL_COLOR = { safe: 'var(--green)', moderate: 'var(--yellow)', danger: 'var(--red)' };

function QuickCall({ emoji, label, num, color }) {
  return (
    <a
      href={`tel:${num}`}
      style={{
        display: 'flex', alignItems: 'center', gap: 13,
        padding: '13px 16px',
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 'var(--r)', textDecoration: 'none',
        transition: 'opacity 0.18s',
      }}
      onTouchStart={e => e.currentTarget.style.opacity = '0.65'}
      onTouchEnd={e => e.currentTarget.style.opacity = '1'}
    >
      <div style={{
        width: 44, height: 44, borderRadius: '50%',
        background: `${color}1f`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 19, flexShrink: 0,
      }}>{emoji}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: 12, fontFamily: 'var(--mono)', color, marginTop: 1, fontWeight: 700 }}>{num}</div>
      </div>
      <span style={{ fontSize: 20 }}>→</span>
    </a>
  );
}

export default function Home() {
  const { user }                = useAuth();
  const { lat, lng, perm, request } = useGeo();
  const { bad }                 = useNetwork();
  const { triggerEmergency }    = useEmergency();
  const navigate                = useNavigate();
  const [greeting, setGreeting] = useState('');
  const [nightRisk, setNightRisk] = useState(false);
  const [shakeEnabled, setShakeEnabled] = useState(true);
  const [shakeBanner, setShakeBanner] = useState(false);

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12)      setGreeting('Good morning');
    else if (h < 17) setGreeting('Good afternoon');
    else             setGreeting('Good evening');
    setNightRisk(h >= 20 || h < 6);
  }, []);

  // Shake to SOS
  const onShake = useCallback(async () => {
    setShakeBanner(true);
    setTimeout(() => setShakeBanner(false), 3000);
    await triggerEmergency();
    navigate('/emergency');
  }, [triggerEmergency, navigate]);

  useShakeToSOS(onShake, shakeEnabled);

  return (
    <div className="page">
      <Topbar right={
        <button className="icon-btn" onClick={() => window.open('tel:100')} title="Call Police">📞</button>
      }/>

      {/* Network banner */}
      {bad && (
        <div className="net-banner">
          ⚠️ Weak connection — emergency still works
        </div>
      )}

      {/* Shake banner */}
      {shakeBanner && (
        <div style={{ padding: '10px 18px', background: 'rgba(220,38,38,0.15)', borderBottom: '1px solid rgba(220,38,38,0.3)', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 700, color: '#fca5a5' }}>
          🚨 Shake detected — triggering SOS…
        </div>
      )}

      {/* Location permission */}
      {perm === 'denied' && (
        <div style={{
          padding: '10px 18px', background: 'rgba(59,130,246,0.08)',
          borderBottom: '1px solid rgba(59,130,246,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{ fontSize: 12, color: '#93c5fd', fontWeight: 600 }}>
            📍 Enable location for precise alerts
          </div>
          <button
            className="btn btn-ghost"
            style={{ width: 'auto', padding: '0 14px', minHeight: 36, fontSize: 12 }}
            onClick={request}
          >Allow</button>
        </div>
      )}

      <div className="scroll">
        {/* Hero */}
        <div className="anim" style={{ padding: '20px 18px 8px', textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '5px 14px', borderRadius: 100,
            background: 'var(--pink-glow)', border: '1px solid var(--pink-ring)',
            fontSize: 10, fontWeight: 800, color: 'var(--pink-soft)',
            letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 14,
          }}>
            <span style={{ width: 6, height: 6, background: 'var(--pink)', borderRadius: '50%', animation: 'blink 1.5s infinite' }}/>
            ACTIVE PROTECTION
          </div>
          <h1 style={{ fontSize: 23, marginBottom: 8 }}>
            {greeting}{user ? `, ${user.name.split(' ')[0]}` : ''} 👋
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
            {lat ? `📍 Location active` : 'Enable location for precise alerts.'}
          </p>
          {nightRisk && (
            <p style={{ fontSize: 12, color: 'var(--yellow)', marginTop: 6, fontWeight: 700 }}>
              🌙 Night mode — stay alert, avoid isolated areas
            </p>
          )}
          {/* Shake hint */}
          <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>
            💡 Shake your phone 3× to trigger SOS
            &nbsp;·&nbsp;
            <button
              onClick={() => setShakeEnabled(p => !p)}
              style={{ background: 'none', border: 'none', color: shakeEnabled ? 'var(--green)' : 'var(--text3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 700 }}
            >
              {shakeEnabled ? 'ON' : 'OFF'}
            </button>
          </p>
        </div>

        {/* SOS button */}
        <SOSButton />

        {/* Emergency Contacts */}
        <div className="section-label anim d1">EMERGENCY NUMBERS</div>
        <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: 8 }} className="anim d1">
          <div style={{ display: 'flex', gap: 8 }}>
            <a href="tel:100" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '16px 8px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.22)', borderRadius: 'var(--r)', textDecoration: 'none', minHeight: 80 }}>
              <span style={{ fontSize: 22 }}>🚔</span>
              <span style={{ fontSize: 13, fontWeight: 800, color: '#93c5fd' }}>100</span>
              <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600 }}>POLICE</span>
            </a>
            <a href="tel:102" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '16px 8px', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 'var(--r)', textDecoration: 'none', minHeight: 80 }}>
              <span style={{ fontSize: 22 }}>🚑</span>
              <span style={{ fontSize: 13, fontWeight: 800, color: '#fca5a5' }}>102</span>
              <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600 }}>AMBULANCE</span>
            </a>
            <a href="tel:1091" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '16px 8px', background: 'var(--pink-glow)', border: '1px solid var(--pink-ring)', borderRadius: 'var(--r)', textDecoration: 'none', minHeight: 80 }}>
              <span style={{ fontSize: 22 }}>📞</span>
              <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--pink-soft)' }}>1091</span>
              <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600 }}>HELPLINE</span>
            </a>
          </div>

          {/* Personal guardians */}
          {user?.guardians?.length > 0 && user.guardians.map(g => (
            <QuickCall key={g._id} emoji="👩" label={g.name} num={g.phone} color="var(--pink-soft)" />
          ))}
        </div>

        {/* Navigation shortcuts */}
        <div style={{ padding: '20px 18px 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }} className="anim d2">
          <button className="btn btn-ghost" onClick={() => navigate('/map')}>
            🗺️ &nbsp;Risk Map
          </button>
          <button className="btn btn-pink" onClick={() => navigate('/map?mode=route')}>
            🧭 &nbsp;Safe Route
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/safewalk')}
            style={{ gridColumn: '1 / -1', borderColor: 'rgba(244,63,117,0.3)', color: 'var(--pink-soft)' }}>
            🚶‍♀️ &nbsp;Start Safe Walk Timer
          </button>
        </div>

        {/* Risk zones */}
        <div style={{ height: 20 }}/>
        <div className="section-label anim d3">NSHM AREA SAFETY ZONES</div>
        <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: 8 }} className="anim d3">
          {ZONES.map(z => (
            <div key={z.name} className="card" style={{ padding: '12px 15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <div style={{ width: 9, height: 9, borderRadius: '50%', background: LEVEL_COLOR[z.level], flexShrink: 0 }}/>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{z.name}</span>
                </div>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 800, color: LEVEL_COLOR[z.level] }}>
                  {z.score}/100
                </span>
              </div>
              <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden', marginTop: 8 }}>
                <div style={{ height: '100%', width: `${z.score}%`, background: LEVEL_COLOR[z.level], borderRadius: 2 }}/>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 6 }}>{z.reason}</div>
            </div>
          ))}
        </div>

        {/* Discreet safety tools */}
        <div style={{ height: 8 }}/>
        <div className="section-label anim d4">DISCREET TOOLS</div>
        <div style={{ padding: '0 18px' }} className="anim d4">
          <button
            className="btn btn-ghost"
            onClick={() => navigate('/fake-call')}
            style={{ marginBottom: 8 }}
          >
            📞 &nbsp;Trigger Fake Incoming Call
          </button>
          <p style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', lineHeight: 1.8 }}>
            Simulates an incoming call — discreetly leave an unsafe situation without raising suspicion
          </p>
        </div>

        <div style={{ height: 20 }}/>
      </div>

      <BottomNav />
    </div>
  );
}
