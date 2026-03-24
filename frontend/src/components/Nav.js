import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export function Topbar({ right, title = 'SURAKSHA' }) {
  return (
    <div className="topbar">
      <div className="topbar-brand">
        <span className="topbar-logo">🛡️</span>
        <span className="topbar-name">{title}</span>
      </div>
      {right && <div className="topbar-right">{right}</div>}
    </div>
  );
}

const TABS = [
  { path: '/',          icon: '🏠', label: 'Home'      },
  { path: '/map',       icon: '🗺️',  label: 'Map'       },
  { path: '/safewalk',  icon: '🚶',  label: 'SafeWalk'  },
  { path: '/profile',   icon: '👤', label: 'Profile'   },
];

export function BottomNav() {
  const navigate     = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="bottom-nav">
      {TABS.map(t => (
        <button
          key={t.path}
          className={`bnav-btn ${pathname === t.path ? 'active' : ''}`}
          onClick={() => navigate(t.path)}
        >
          <span className="icon">{t.icon}</span>
          {t.label}
        </button>
      ))}
    </nav>
  );
}
