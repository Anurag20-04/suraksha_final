import React, { useState, useEffect } from 'react';
import { Topbar, BottomNav } from '../components/Nav';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const STATUS_CONFIG = {
  active:    { icon:'🔴', color:'#fca5a5', label:'ACTIVE'     },
  resolved:  { icon:'✅', color:'#4ade80', label:'RESOLVED'   },
  cancelled: { icon:'⚪', color:'#9e849f', label:'CANCELLED'  },
};

export default function Alerts() {
  const { user } = useAuth();
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded]   = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get('/alerts/mine');
      setAlerts(data.alerts || []);
    } catch {}
    setLoading(false);
    setLoaded(true);
  };

  useEffect(() => { if (user) load(); }, [user]); // eslint-disable-line

  return (
    <div className="page">
      <Topbar/>
      <div className="scroll" style={{ paddingTop:16 }}>
        <div className="section-label">ALERT HISTORY</div>

        {!user ? (
          <div style={{ padding:'40px 18px', textAlign:'center' }}>
            <div style={{ fontSize:44, marginBottom:14 }}>🔒</div>
            <h3 style={{ marginBottom:8 }}>Login to see alerts</h3>
            <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.7 }}>
              Your emergency alert history and recordings are stored securely after you sign in.
            </p>
          </div>
        ) : loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:40 }}>
            <span className="spin" style={{ width:28, height:28 }}/>
          </div>
        ) : alerts.length === 0 && loaded ? (
          <div style={{ padding:'40px 18px', textAlign:'center' }}>
            <div style={{ fontSize:44, marginBottom:14 }}>🛡️</div>
            <h3 style={{ marginBottom:8 }}>All clear!</h3>
            <p style={{ fontSize:13, color:'var(--text2)' }}>No emergency alerts triggered. Stay safe!</p>
          </div>
        ) : (
          <>
            {/* Stats row */}
            {alerts.length > 0 && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, padding:'0 18px', marginBottom:16 }}>
                {[
                  { n: alerts.length, l:'Total' },
                  { n: alerts.filter(a=>a.status==='resolved').length, l:'Safe', c:'var(--green)' },
                  { n: alerts.filter(a=>a.recordingUrl).length, l:'Recorded', c:'var(--pink)' },
                ].map(s => (
                  <div key={s.l} className="card" style={{ textAlign:'center', padding:'12px 8px' }}>
                    <div style={{ fontSize:24, fontWeight:900, fontFamily:'var(--mono)', color:s.c||'var(--text)' }}>{s.n}</div>
                    <div style={{ fontSize:10, color:'var(--text3)', marginTop:3, fontWeight:700, letterSpacing:0.5 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ padding:'0 18px', display:'flex', flexDirection:'column', gap:10 }}>
              {alerts.map(a => {
                const sc = STATUS_CONFIG[a.status] || STATUS_CONFIG.cancelled;
                const dt = new Date(a.triggeredAt);
                return (
                  <div key={a._id} className="card">
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                      <div>
                        <div style={{ fontSize:13, fontWeight:700 }}>
                          {dt.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
                        </div>
                        <div style={{ fontSize:12, fontFamily:'var(--mono)', color:'var(--text3)', marginTop:1 }}>
                          {dt.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                        </div>
                      </div>
                      <div className={`badge badge-${a.status === 'resolved' ? 'safe' : a.status === 'active' ? 'danger' : 'moderate'}`}>
                        {sc.icon} {sc.label}
                      </div>
                    </div>

                    <div style={{ fontSize:12, color:'var(--text2)', display:'flex', alignItems:'center', gap:5, marginBottom:8 }}>
                      📍 {a.address || `${a.lat?.toFixed(4)}, ${a.lng?.toFixed(4)}`}
                    </div>

                    <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                      <span style={{ fontSize:11, padding:'2px 8px', background:'rgba(255,255,255,0.05)', borderRadius:100, color:'var(--text3)' }}>
                        📢 {a.notified?.length || 0} notified
                      </span>
                      {a.recordingUrl && (
                        <a href={a.recordingUrl} target="_blank" rel="noreferrer"
                          style={{ fontSize:11, padding:'2px 8px', background:'var(--pink-glow)', borderRadius:100, color:'var(--pink-soft)', textDecoration:'none', border:'1px solid var(--pink-ring)' }}>
                          🎙️ Recording
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        <div style={{ height:16 }}/>
      </div>
      <BottomNav/>
    </div>
  );
}
