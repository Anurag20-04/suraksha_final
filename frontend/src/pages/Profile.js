import React, { useState } from 'react';
import { Topbar, BottomNav } from '../components/Nav';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

function LoginForm({ onSwitch }) {
  const { login } = useAuth();
  const [f, setF] = useState({ email:'', password:'' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const go = async () => {
    if (!f.email || !f.password) { setErr('Both fields required'); return; }
    setLoading(true); setErr('');
    try { await login(f.email, f.password); }
    catch (e) { setErr(e.response?.data?.error || 'Wrong email or password'); }
    setLoading(false);
  };

  return (
    <div style={{ padding:'20px 18px' }}>
      <div className="card anim" style={{ textAlign:'center', padding:'28px 20px' }}>
        <div style={{ fontSize:42, marginBottom:12 }}>🛡️</div>
        <h2 style={{ marginBottom:6 }}>Sign In</h2>
        <p style={{ fontSize:13, color:'var(--text2)', marginBottom:20, lineHeight:1.7 }}>
          Login to add personal contacts and view your alert history
        </p>
        <div style={{
          padding:'10px 14px', background:'rgba(220,38,38,0.1)', border:'1px solid rgba(220,38,38,0.2)',
          borderRadius:'var(--r-sm)', fontSize:12, color:'#fca5a5', fontWeight:700, marginBottom:20,
        }}>
          🔴 Emergency SOS works WITHOUT login
        </div>
        <div className="field">
          <label>EMAIL</label>
          <input type="email" placeholder="you@email.com" value={f.email} onChange={e=>setF(p=>({...p,email:e.target.value}))}/>
        </div>
        <div className="field">
          <label>PASSWORD</label>
          <input type="password" placeholder="••••••••" value={f.password}
            onChange={e=>setF(p=>({...p,password:e.target.value}))}
            onKeyDown={e=>e.key==='Enter'&&go()}/>
        </div>
        {err && <div className="msg-error">{err}</div>}
        <button className="btn btn-pink" style={{ marginTop:16 }} onClick={go} disabled={loading}>
          {loading ? <><span className="spin"/>&nbsp;Signing In…</> : 'Sign In'}
        </button>
        <div style={{ margin:'16px 0', fontSize:12, color:'var(--text3)' }}>— or —</div>
        <button className="btn btn-ghost" onClick={onSwitch}>Create Account</button>
      </div>
    </div>
  );
}

function RegisterForm({ onSwitch }) {
  const { register } = useAuth();
  const [f, setF] = useState({ name:'', email:'', phone:'', password:'' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  const go = async () => {
    if (!f.name||!f.email||!f.phone||!f.password) { setErr('All fields required'); return; }
    setLoading(true); setErr('');
    try { await register(f); }
    catch (e) { setErr(e.response?.data?.error || 'Registration failed'); }
    setLoading(false);
  };

  return (
    <div style={{ padding:'20px 18px' }}>
      <div className="card anim" style={{ padding:'28px 20px' }}>
        <div style={{ textAlign:'center', fontSize:36, marginBottom:12 }}>✨</div>
        <h2 style={{ textAlign:'center', marginBottom:4 }}>Create Account</h2>
        <p style={{ fontSize:13, color:'var(--text2)', textAlign:'center', marginBottom:20 }}>Join SURAKSHA — it's free</p>
        {[
          { k:'name',     type:'text',     label:'FULL NAME',  ph:'Priya Sharma'       },
          { k:'email',    type:'email',    label:'EMAIL',      ph:'you@email.com'       },
          { k:'phone',    type:'tel',      label:'PHONE',      ph:'+91 9876543210'      },
          { k:'password', type:'password', label:'PASSWORD',   ph:'Minimum 6 characters'},
        ].map(({k,type,label,ph}) => (
          <div key={k} className="field">
            <label>{label}</label>
            <input type={type} placeholder={ph} value={f[k]} onChange={set(k)}
              onKeyDown={e=>e.key==='Enter'&&go()}/>
          </div>
        ))}
        {err && <div className="msg-error">{err}</div>}
        <button className="btn btn-pink" style={{ marginTop:8 }} onClick={go} disabled={loading}>
          {loading ? <><span className="spin"/>&nbsp;Creating…</> : 'Create Account'}
        </button>
        <div style={{ margin:'14px 0', fontSize:12, color:'var(--text3)', textAlign:'center' }}>— or —</div>
        <button className="btn btn-ghost" onClick={onSwitch}>Already have an account</button>
      </div>
    </div>
  );
}

function LoggedIn() {
  const { user, logout, refreshUser } = useAuth();
  const [contacts, setContacts] = useState(user?.guardians || []);
  const [newC, setNewC] = useState({ name:'', phone:'' });
  const [adding, setAdding] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [loadsRec, setLoadsRec] = useState(false);
  const [showRec, setShowRec] = useState(false);

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || 'U';

  const addContact = async () => {
    if (!newC.name || !newC.phone) return;
    setAdding(true);
    try {
      const { data } = await api.post('/contacts', newC);
      setContacts(data.contacts);
      setNewC({ name:'', phone:'' });
      setShowAdd(false);
      refreshUser();
    } catch (e) { alert(e.response?.data?.error || 'Failed to add'); }
    setAdding(false);
  };

  const removeContact = async (id) => {
    if (!window.confirm('Remove this contact?')) return;
    try {
      const { data } = await api.delete(`/contacts/${id}`);
      setContacts(data.contacts);
      refreshUser();
    } catch {}
  };

  const loadRecordings = async () => {
    setLoadsRec(true);
    try {
      const { data } = await api.get('/recordings/mine');
      setRecordings(data.recordings || []);
    } catch {}
    setLoadsRec(false);
    setShowRec(true);
  };

  return (
    <div>
      {/* Profile header */}
      <div style={{ display:'flex', alignItems:'center', gap:16, padding:'22px 18px 16px' }}>
        <div style={{
          width:60, height:60, borderRadius:'50%', flexShrink:0,
          background:'linear-gradient(135deg, var(--pink), #9333ea)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:22, fontWeight:900, color:'#fff',
          boxShadow:'0 4px 20px var(--pink-glow)',
        }}>{initials}</div>
        <div>
          <div style={{ fontSize:18, fontWeight:800 }}>{user?.name}</div>
          <div style={{ fontSize:12, color:'var(--text2)', marginTop:2 }}>{user?.email}</div>
          <div style={{ fontSize:11, color:'var(--green)', marginTop:4, display:'flex', alignItems:'center', gap:4, fontWeight:700 }}>
            <span>✓</span> Account verified
          </div>
        </div>
      </div>

      <div className="divider"/>

      {/* Emergency contacts */}
      <div className="section-label">EMERGENCY CONTACTS</div>
      <div style={{ padding:'0 18px' }}>

        {/* System contacts */}
        {[
          { name:'Police',         phone:'100',  emoji:'🚔' },
          { name:'Ambulance',      phone:'102',  emoji:'🚑' },
          { name:'Women Helpline', phone:'1091', emoji:'📞' },
        ].map(c => (
          <div key={c.phone} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--r-sm)', marginBottom:6, opacity:0.7 }}>
            <div style={{ width:40, height:40, borderRadius:'50%', background:'rgba(59,130,246,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0 }}>{c.emoji}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:700 }}>{c.name}</div>
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:1 }}>System — always active</div>
            </div>
            <a href={`tel:${c.phone}`} style={{ fontFamily:'var(--mono)', fontSize:12, fontWeight:700, color:'var(--blue)', textDecoration:'none' }}>{c.phone}</a>
          </div>
        ))}

        {/* User contacts */}
        {contacts.map(c => (
          <div key={c._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--r-sm)', marginBottom:6 }}>
            <div style={{ width:40, height:40, borderRadius:'50%', background:'var(--pink-glow)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0 }}>👩</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:700 }}>{c.name}</div>
              <div style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--pink-soft)', marginTop:1 }}>{c.phone}</div>
            </div>
            <button onClick={() => removeContact(c._id)} style={{ background:'rgba(220,38,38,0.12)', border:'none', borderRadius:'50%', width:30, height:30, cursor:'pointer', color:'#fca5a5', fontSize:12 }}>✕</button>
          </div>
        ))}

        {/* Add contact */}
        {showAdd ? (
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:'16px', marginTop:8 }}>
            <div className="field" style={{ marginBottom:8 }}>
              <label>CONTACT NAME</label>
              <input type="text" placeholder="Mom / Sister / Friend" value={newC.name} onChange={e=>setNewC(p=>({...p,name:e.target.value}))}/>
            </div>
            <div className="field">
              <label>PHONE NUMBER</label>
              <input type="tel" placeholder="+91 XXXXXXXXXX" value={newC.phone} onChange={e=>setNewC(p=>({...p,phone:e.target.value}))}/>
            </div>
            <div style={{ display:'flex', gap:8, marginTop:4 }}>
              <button className="btn btn-pink" onClick={addContact} disabled={adding}>
                {adding ? <span className="spin"/> : 'Save Contact'}
              </button>
              <button className="btn btn-ghost" style={{ flex:'none', width:100 }} onClick={()=>setShowAdd(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-ghost" style={{ marginTop:8 }} onClick={()=>setShowAdd(true)}>
            + Add Emergency Contact
          </button>
        )}
      </div>

      <div className="divider"/>

      {/* Recordings */}
      <div className="section-label">MY RECORDINGS</div>
      <div style={{ padding:'0 18px' }}>
        {!showRec ? (
          <button className="btn btn-ghost" onClick={loadRecordings} disabled={loadsRec}>
            {loadsRec ? <><span className="spin"/> Loading…</> : '🎙️ View My Recordings'}
          </button>
        ) : recordings.length === 0 ? (
          <div className="card" style={{ textAlign:'center', padding:'20px', color:'var(--text3)', fontSize:13 }}>
            No recordings yet. They'll appear here after emergencies.
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {recordings.map(r => (
              <div key={r._id} className="card" style={{ padding:'13px 14px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ fontSize:22 }}>{r.type === 'video' ? '🎥' : '🎙️'}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:700 }}>{r.type === 'video' ? 'Video' : 'Audio'} Recording</div>
                    <div style={{ fontSize:11, color:'var(--text3)', marginTop:1 }}>
                      {new Date(r.createdAt).toLocaleString('en-IN')}
                      {r.durationSec > 0 && ` · ${r.durationSec}s`}
                    </div>
                  </div>
                  <a href={r.url} target="_blank" rel="noreferrer"
                    style={{ background:'var(--pink-glow)', border:'1px solid var(--pink-ring)', borderRadius:'var(--r-sm)', padding:'6px 12px', color:'var(--pink-soft)', fontSize:12, fontWeight:700, textDecoration:'none' }}>
                    ▶ Play
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="divider"/>

      {/* Sign out */}
      <div style={{ padding:'0 18px 20px' }}>
        <button className="btn btn-ghost" onClick={logout} style={{ color:'#fca5a5', borderColor:'rgba(220,38,38,0.2)' }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState('login');

  if (loading) return (
    <div className="page" style={{ alignItems:'center', justifyContent:'center' }}>
      <span className="spin" style={{ width:32, height:32 }}/>
    </div>
  );

  return (
    <div className="page">
      <Topbar/>
      <div className="scroll">
        {user
          ? <LoggedIn/>
          : mode === 'login'
            ? <LoginForm onSwitch={() => setMode('register')}/>
            : <RegisterForm onSwitch={() => setMode('login')}/>
        }
      </div>
      <BottomNav/>
    </div>
  );
}
