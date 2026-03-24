import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Fake Call Screen — shows a realistic incoming call UI.
 * Useful for discreetly escaping a dangerous situation.
 * The "caller" is configurable. Press End to go back.
 */
const CALLERS = [
  { name: "Mom",        avatar: "👩" },
  { name: "Dad",        avatar: "👨" },
  { name: "Sister",     avatar: "👧" },
  { name: "Best Friend",avatar: "👯" },
];

export default function FakeCall() {
  const navigate            = useNavigate();
  const [answered, setAnswered] = useState(false);
  const [elapsed, setElapsed]   = useState(0);
  const [caller]                = useState(() => CALLERS[Math.floor(Math.random() * CALLERS.length)]);
  const timerRef                = useRef(null);

  // Ring sound via Web Audio API (simple beep pattern)
  const audioCtx = useRef(null);
  useEffect(() => {
    if (answered) return;
    let stopped = false;
    const ring = async () => {
      if (stopped) return;
      try {
        if (!audioCtx.current) audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
        const ctx = audioCtx.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 440;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc.start(); osc.stop(ctx.currentTime + 0.8);
      } catch {}
      if (!stopped) setTimeout(ring, 2000);
    };
    ring();
    return () => { stopped = true; };
  }, [answered]);

  // Call timer when answered
  useEffect(() => {
    if (answered) timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [answered]);

  const fmt = `${String(Math.floor(elapsed / 60)).padStart(2,'0')}:${String(elapsed % 60).padStart(2,'0')}`;

  const handleEnd = () => { audioCtx.current?.close(); navigate(-1); };
  const handleAnswer = () => setAnswered(true);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 950,
      background: 'linear-gradient(160deg, #1a0f2e 0%, #0d0a1a 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'space-between',
      padding: '60px 30px 70px',
      maxWidth: 430, margin: '0 auto',
    }}>

      {/* Top — caller info */}
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 100, height: 100, borderRadius: '50%',
          background: 'rgba(255,255,255,0.07)',
          border: '2px solid rgba(255,255,255,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 48, margin: '0 auto 20px',
          animation: answered ? 'none' : 'ring-avatar 1s ease-in-out infinite',
        }}>
          {caller.avatar}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', letterSpacing: 1, marginBottom: 8 }}>
          {answered ? 'CONNECTED' : 'INCOMING CALL'}
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', marginBottom: 6 }}>
          {caller.name}
        </div>
        <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.45)' }}>
          {answered ? fmt : 'Mobile'}
        </div>
      </div>

      {/* Middle — call quality bars (decorative) */}
      {answered && (
        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', opacity: 0.4 }}>
          {[12,18,24,18,12].map((h,i) => (
            <div key={i} style={{ width: 4, height: h, background: '#fff', borderRadius: 2, animation: `eq ${0.6+i*0.15}s ease-in-out infinite alternate` }}/>
          ))}
        </div>
      )}

      {/* Bottom — buttons */}
      <div>
        {!answered ? (
          <div style={{ display: 'flex', gap: 50, alignItems: 'center' }}>
            {/* Decline */}
            <div style={{ textAlign: 'center' }}>
              <button onClick={handleEnd} style={{
                width: 70, height: 70, borderRadius: '50%',
                background: '#dc2626', border: 'none', cursor: 'pointer',
                fontSize: 26, boxShadow: '0 4px 20px rgba(220,38,38,0.4)',
              }}>📵</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 8 }}>Decline</div>
            </div>
            {/* Answer */}
            <div style={{ textAlign: 'center' }}>
              <button onClick={handleAnswer} style={{
                width: 70, height: 70, borderRadius: '50%',
                background: '#16a34a', border: 'none', cursor: 'pointer',
                fontSize: 26, boxShadow: '0 4px 20px rgba(22,163,74,0.4)',
                animation: 'answer-pulse 1.2s ease-in-out infinite',
              }}>📞</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 8 }}>Answer</div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <button onClick={handleEnd} style={{
              width: 70, height: 70, borderRadius: '50%',
              background: '#dc2626', border: 'none', cursor: 'pointer',
              fontSize: 26, boxShadow: '0 4px 20px rgba(220,38,38,0.4)',
            }}>📵</button>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 8 }}>End Call</div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes ring-avatar {
          0%,100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.15); }
          50%      { box-shadow: 0 0 0 18px rgba(255,255,255,0); }
        }
        @keyframes answer-pulse {
          0%,100% { box-shadow: 0 4px 20px rgba(22,163,74,0.4); }
          50%      { box-shadow: 0 4px 32px rgba(22,163,74,0.7); }
        }
        @keyframes eq {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1.2); }
        }
      `}</style>
    </div>
  );
}
