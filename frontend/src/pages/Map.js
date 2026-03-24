import React, { useState, useCallback } from 'react';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Topbar, BottomNav } from '../components/Nav';
import ReportZone from '../components/ReportZone';
import { useGeo } from '../hooks/useGeo';
import { useSearchParams } from 'react-router-dom';

const ZONES = [
  { name:'NSHM Main Gate',        lat:23.5204, lng:87.3119, score:25, color:'#22c55e', level:'safe'     },
  { name:'Hostel Road',           lat:23.5198, lng:87.3105, score:45, color:'#f59e0b', level:'moderate' },
  { name:'Market Area',           lat:23.5215, lng:87.3142, score:50, color:'#f59e0b', level:'moderate' },
  { name:'Durgapur Station Road', lat:23.5187, lng:87.3088, score:60, color:'#f59e0b', level:'moderate' },
  { name:'Dark Side Streets',     lat:23.5193, lng:87.3132, score:70, color:'#dc2626', level:'danger'   },
  { name:'Industrial Stretch',    lat:23.5231, lng:87.3158, score:75, color:'#dc2626', level:'danger'   },
  { name:'Isolated Bypass',       lat:23.5172, lng:87.3065, score:80, color:'#ff1a1a', level:'danger'   },
];

const ROUTES = [
  { id:'r1', name:'Via NSHM Gate Road',  score:28, level:'safe',     dist:'2.1 km', time:'7 min', color:'#22c55e',
    path:[[23.5204,87.3119],[23.5207,87.3126],[23.5211,87.3133],[23.5215,87.3142]] },
  { id:'r2', name:'Via Market Road',     score:52, level:'moderate', dist:'1.8 km', time:'6 min', color:'#f59e0b',
    path:[[23.5204,87.3119],[23.5199,87.3109],[23.5194,87.3099],[23.5187,87.3088]] },
  { id:'r3', name:'Via Station Bypass',  score:74, level:'danger',   dist:'1.5 km', time:'5 min', color:'#dc2626',
    path:[[23.5204,87.3119],[23.5185,87.3082],[23.5172,87.3065]] },
];

// Click-on-map to set report location
function ClickHandler({ onMapClick }) {
  useMapEvents({ click: e => onMapClick(e.latlng) });
  return null;
}

function FlyTo({ lat, lng }) {
  const map = useMap();
  React.useEffect(() => { if (lat && lng) map.flyTo([lat, lng], 15, { duration: 1.2 }); }, [lat, lng, map]);
  return null;
}

export default function Map() {
  const { lat, lng, perm, request } = useGeo();
  const [params]            = useSearchParams();
  const [tab, setTab]       = useState(params.get('mode') === 'route' ? 'routes' : 'map');
  const [selRoute, setSelRoute] = useState(null);
  const [reportPos, setReportPos]   = useState(null);
  const [showReport, setShowReport] = useState(false);

  const CENTER = lat && lng ? [lat, lng] : [23.5204, 87.3119];

  const handleMapClick = useCallback(latlng => {
    if (tab === 'map') {
      setReportPos({ lat: latlng.lat, lng: latlng.lng });
      setShowReport(true);
    }
  }, [tab]);

  return (
    <div className="page">
      <Topbar right={
        <button className="icon-btn" onClick={request} title="Re-centre">📍</button>
      }/>

      {/* Tabs */}
      <div style={{ display:'flex', background:'var(--bg2)', borderBottom:'1px solid var(--border)', flexShrink:0 }}>
        {[['map','🗺️ Risk Map'],['routes','🧭 Safe Routes']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{
            flex:1, padding:'13px 0', background:'none', border:'none',
            fontFamily:'var(--font)', fontSize:13, fontWeight:700,
            color: tab===id ? 'var(--pink)' : 'var(--text3)',
            borderBottom: tab===id ? '2px solid var(--pink)' : '2px solid transparent',
            cursor:'pointer',
          }}>{label}</button>
        ))}
      </div>

      <div className="scroll" style={{ paddingBottom:90 }}>
        {/* Leaflet map */}
        <div style={{ margin:'12px 18px 0', borderRadius:'var(--r)', overflow:'hidden', border:'1px solid var(--border)', height:280 }}>
          <MapContainer center={CENTER} zoom={14} style={{ height:'100%', width:'100%' }} zoomControl attributionControl={false}>
            {/* CartoDB Dark tiles — free, no API key */}
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"/>

            <ClickHandler onMapClick={handleMapClick}/>
            {lat && lng && <FlyTo lat={lat} lng={lng}/>}

            {/* Zone circles */}
            {ZONES.map(z => (
              <React.Fragment key={z.name}>
                <Circle center={[z.lat, z.lng]} radius={220}
                  pathOptions={{ color:z.color, weight:1.5, fillColor:z.color, fillOpacity:0.13 }}/>
                <CircleMarker center={[z.lat, z.lng]} radius={8}
                  pathOptions={{ color:'#fff', weight:1.5, fillColor:z.color, fillOpacity:1 }}>
                  <Popup>
                    <div style={{ fontFamily:'var(--font)', minWidth:130 }}>
                      <div style={{ fontWeight:800, marginBottom:4 }}>{z.name}</div>
                      <div style={{ color:z.color, fontWeight:700, fontSize:13 }}>Risk: {z.score}/100</div>
                      <div style={{ color:'#94a3b8', fontSize:11, marginTop:3 }}>Tap map to report incident here</div>
                    </div>
                  </Popup>
                </CircleMarker>
              </React.Fragment>
            ))}

            {/* Selected route */}
            {selRoute && (
              <Polyline positions={selRoute.path}
                pathOptions={{ color:selRoute.color, weight:6, opacity:0.88, lineCap:'round', lineJoin:'round' }}/>
            )}

            {/* Faded unselected routes */}
            {tab === 'routes' && ROUTES.map(r => r.id !== selRoute?.id && (
              <Polyline key={r.id} positions={r.path}
                pathOptions={{ color:r.color, weight:3, opacity:0.22, lineCap:'round' }}/>
            ))}

            {/* User location */}
            {lat && lng && (
              <CircleMarker center={[lat,lng]} radius={9}
                pathOptions={{ color:'#fff', weight:2.5, fillColor:'#3b82f6', fillOpacity:1 }}>
                <Popup><div style={{ fontFamily:'var(--font)', fontWeight:700 }}>📍 You are here</div></Popup>
              </CircleMarker>
            )}
          </MapContainer>
        </div>

        {/* Legend + hint */}
        <div style={{ padding:'8px 18px 0', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
            {[['#22c55e','Safe'],['#f59e0b','Moderate'],['#dc2626','High Risk']].map(([c,l]) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'var(--text2)' }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:c }}/> {l}
              </div>
            ))}
          </div>
          {tab === 'map' && (
            <div style={{ fontSize:10, color:'var(--text3)', fontStyle:'italic' }}>
              Tap map to report incident
            </div>
          )}
        </div>

        <div className="divider"/>

        {/* Report form modal */}
        {showReport && reportPos && (
          <div style={{ padding:'0 18px 16px' }}>
            <ReportZone
              lat={reportPos.lat}
              lng={reportPos.lng}
              onClose={() => { setShowReport(false); setReportPos(null); }}
            />
          </div>
        )}

        {/* Zone list */}
        {tab === 'map' && !showReport && (
          <>
            <div className="section-label">CAMPUS ZONES</div>
            <div style={{ padding:'0 18px', display:'flex', flexDirection:'column', gap:8 }}>
              {ZONES.map(z => (
                <div key={z.name} className="card" style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px' }}>
                  <div style={{ width:10, height:10, borderRadius:'50%', background:z.color, flexShrink:0 }}/>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:700 }}>{z.name}</div>
                  </div>
                  <div style={{ fontFamily:'var(--mono)', fontSize:12, fontWeight:800, color:z.color }}>{z.score}/100</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Routes list */}
        {tab === 'routes' && (
          <>
            <div className="section-label">ROUTES — SAFEST FIRST</div>
            <div style={{ padding:'0 18px', display:'flex', flexDirection:'column', gap:10 }}>
              {ROUTES.map((r, i) => (
                <div key={r.id} className="card"
                  onClick={() => setSelRoute(selRoute?.id === r.id ? null : r)}
                  style={{
                    cursor:'pointer',
                    border: selRoute?.id===r.id ? `1px solid ${r.color}` : '1px solid var(--border)',
                    background: selRoute?.id===r.id ? `${r.color}0e` : 'var(--card)',
                    transition:'all 0.2s',
                  }}
                >
                  {i === 0 && (
                    <div style={{ fontSize:10, fontWeight:800, color:'#4ade80', letterSpacing:1, marginBottom:8 }}>
                      ✦ SAFEST — RECOMMENDED
                    </div>
                  )}
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:42, height:42, borderRadius:10, background:`${r.color}1a`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>
                      {r.level==='safe' ? '🛡️' : r.level==='moderate' ? '⚠️' : '🚨'}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:700 }}>{r.name}</div>
                      <div style={{ fontSize:11, color:'var(--text2)', marginTop:3 }}>
                        {r.dist} · {r.time} · Risk score: {r.score}/100
                      </div>
                    </div>
                    <div style={{
                      padding:'3px 9px', borderRadius:100, fontSize:10, fontWeight:800,
                      background:`${r.color}18`, color:r.color, border:`1px solid ${r.color}35`,
                    }}>
                      {r.level.toUpperCase()}
                    </div>
                  </div>
                </div>
              ))}
              <p style={{ fontSize:11, color:'var(--text3)', textAlign:'center', paddingTop:4 }}>
                Tap a route to highlight it on the map above
              </p>
            </div>
          </>
        )}

        <div style={{ height:20 }}/>
      </div>

      <BottomNav/>
    </div>
  );
}
