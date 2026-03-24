import React, { useState, useRef, useCallback } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { useNavigate } from 'react-router-dom';

export default function SOSButton() {
  const { isActive, triggerEmergency } = useEmergency();
  const navigate = useNavigate();
  const [pressing, setPressing]   = useState(false);
  const [progress, setProgress]   = useState(0);
  const holdRef     = useRef(null);
  const progressRef = useRef(null);
  const HOLD = 900; // ms to hold

  const start = useCallback(() => {
    if (isActive) { navigate('/emergency'); return; }
    setPressing(true);
    const t0 = Date.now();
    progressRef.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / HOLD) * 100);
      setProgress(p);
    }, 16);
    holdRef.current = setTimeout(async () => {
      clearInterval(progressRef.current);
      setProgress(100);
      setPressing(false);
      await triggerEmergency();
      navigate('/emergency');
    }, HOLD);
  }, [isActive, triggerEmergency, navigate]);

  const cancel = useCallback(() => {
    clearTimeout(holdRef.current);
    clearInterval(progressRef.current);
    setPressing(false);
    setProgress(0);
  }, []);

  const r = 52; // circle radius
  const circ = 2 * Math.PI * r;

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12, padding:'24px 0 16px' }}>
      <div style={{ fontSize:11, fontWeight:800, color:'var(--text3)', letterSpacing:2, textTransform:'uppercase' }}>
        {isActive ? '🔴 ACTIVE — tap to view' : 'HOLD TO TRIGGER SOS'}
      </div>

      {/* Ring container */}
      <div style={{ position:'relative', width:160, height:160, display:'flex', alignItems:'center', justifyContent:'center' }}>
        {/* Pulsing rings */}
        {[0,1,2].map(i => (
          <div key={i} style={{
            position:'absolute', borderRadius:'50%',
            border:`1.5px solid rgba(220,38,38,${0.4 - i*0.12})`,
            inset: `${i*10}px`,
            animation:`sos-ring 2.6s ease-in-out ${i*0.85}s infinite`,
          }}/>
        ))}

        {/* SVG progress ring */}
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', transform:'rotate(-90deg)', overflow:'visible' }}>
          <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(220,38,38,0.15)" strokeWidth="3.5"/>
          <circle
            cx="80" cy="80" r={r}
            fill="none"
            stroke={pressing ? '#dc2626' : 'rgba(153,27,27,0.6)'}
            strokeWidth="3.5"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress / 100)}
            strokeLinecap="round"
            style={{ transition: pressing ? 'none' : 'stroke-dashoffset 0.25s' }}
          />
        </svg>

        {/* The button itself */}
        <button
          onMouseDown={start} onMouseUp={cancel} onMouseLeave={cancel}
          onTouchStart={e => { e.preventDefault(); start(); }}
          onTouchEnd={e => { e.preventDefault(); cancel(); }}
          onTouchCancel={cancel}
          style={{
            position:'relative', zIndex:2,
            width: pressing ? 96 : 100,
            height: pressing ? 96 : 100,
            borderRadius:'50%',
            background: isActive
              ? 'radial-gradient(circle at 40% 35%, #ef4444, #7f1d1d)'
              : 'radial-gradient(circle at 40% 35%, #c41e3a, #7f1d1d 70%, #4a0a0a)',
            border:'none',
            cursor:'pointer',
            boxShadow: pressing
              ? '0 0 0 8px rgba(220,38,38,0.35), 0 6px 30px rgba(220,38,38,0.6), inset 0 1px 0 rgba(255,255,255,0.12)'
              : '0 0 0 3px rgba(153,27,27,0.4), 0 8px 36px rgba(220,38,38,0.4), inset 0 1px 0 rgba(255,255,255,0.15)',
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2,
            transition:'width 0.1s, height 0.1s, box-shadow 0.15s',
            animation: isActive ? 'sos-active 1.4s ease-in-out infinite' : 'none',
            touchAction:'none',
            WebkitUserSelect:'none',
            userSelect:'none',
          }}
        >
          <span style={{ fontSize:22, fontWeight:900, color:'#fff', letterSpacing:3, lineHeight:1 }}>
            {isActive ? '🚨' : 'SOS'}
          </span>
          <span style={{ fontSize:9, fontWeight:700, color:'rgba(255,255,255,0.65)', letterSpacing:1.5, textTransform:'uppercase' }}>
            {isActive ? 'TAP' : pressing ? `${Math.round(progress)}%` : 'HOLD 1s'}
          </span>
        </button>
      </div>

      <div style={{ fontSize:11, color:'var(--text3)', textAlign:'center', maxWidth:220, lineHeight:1.7 }}>
        No login needed &nbsp;·&nbsp; Works offline &nbsp;·&nbsp; Calls Police &amp; Ambulance
      </div>

      {/* Inline keyframes */}
      <style>{`
        @keyframes sos-ring {
          0%,100% { transform:scale(1); opacity:0.8; }
          50%      { transform:scale(1.05); opacity:0.35; }
        }
        @keyframes sos-active {
          0%,100% { box-shadow: 0 0 0 4px rgba(220,38,38,0.4), 0 8px 36px rgba(220,38,38,0.5); }
          50%      { box-shadow: 0 0 0 12px rgba(220,38,38,0.15), 0 12px 48px rgba(220,38,38,0.7); }
        }
      `}</style>
    </div>
  );
}
