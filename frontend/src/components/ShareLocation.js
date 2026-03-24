import React, { useState } from 'react';

/**
 * Generates a Google Maps link with the user's current coordinates
 * and copies it to clipboard + opens WhatsApp / SMS pre-filled.
 */
export default function ShareLocation({ lat, lng }) {
  const [copied, setCopied] = useState(false);

  if (!lat || !lng) return null;

  const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
  const msg = `🚨 I need help! My location: ${mapsLink}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  const smsLink = `sms:?body=${encodeURIComponent(msg)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(mapsLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback: select text
      const el = document.createElement('textarea');
      el.value = mapsLink;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div style={{
      width: '100%',
      background: 'rgba(244,63,117,0.07)',
      border: '1px solid rgba(244,63,117,0.2)',
      borderRadius: 'var(--r)',
      padding: '14px 16px',
    }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--pink-soft)', letterSpacing: 2, marginBottom: 10, textTransform: 'uppercase' }}>
        SHARE YOUR LOCATION
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {/* WhatsApp */}
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '11px 8px', borderRadius: 'var(--r-sm)', textDecoration: 'none',
            background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.25)',
            fontSize: 12, fontWeight: 800, color: '#4ade80', fontFamily: 'var(--font)',
            minHeight: 44,
          }}
        >
          💬 WhatsApp
        </a>

        {/* SMS */}
        <a
          href={smsLink}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '11px 8px', borderRadius: 'var(--r-sm)', textDecoration: 'none',
            background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.22)',
            fontSize: 12, fontWeight: 800, color: '#93c5fd', fontFamily: 'var(--font)',
            minHeight: 44,
          }}
        >
          📱 SMS
        </a>

        {/* Copy */}
        <button
          onClick={copyLink}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '11px 8px', borderRadius: 'var(--r-sm)',
            background: copied ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.1)'}`,
            fontSize: 12, fontWeight: 800, color: copied ? '#4ade80' : 'rgba(255,255,255,0.5)',
            fontFamily: 'var(--font)', cursor: 'pointer', minHeight: 44,
            transition: 'all 0.2s',
          }}
        >
          {copied ? '✓ Copied' : '📋 Copy'}
        </button>
      </div>
    </div>
  );
}
