import { useEffect, useRef, useCallback } from 'react';

/**
 * useShakeToSOS — detects 3 rapid shakes and calls onShake().
 * Works on Android Chrome/Firefox which expose DeviceMotion.
 * Threshold and count are tuned to avoid accidental triggers.
 */
export function useShakeToSOS(onShake, enabled = true) {
  const lastTime   = useRef(0);
  const lastX      = useRef(0);
  const lastY      = useRef(0);
  const lastZ      = useRef(0);
  const shakeCount = useRef(0);
  const resetTimer = useRef(null);

  const handler = useCallback((e) => {
    if (!enabled) return;
    const { x, y, z } = e.accelerationIncludingGravity || e.acceleration || {};
    if (x == null) return;

    const now = Date.now();
    const dt  = now - lastTime.current;
    if (dt < 100) return;          // debounce — max 10 samples/sec
    lastTime.current = now;

    const dX = Math.abs(x - lastX.current);
    const dY = Math.abs(y - lastY.current);
    const dZ = Math.abs(z - lastZ.current);
    lastX.current = x; lastY.current = y; lastZ.current = z;

    const total = dX + dY + dZ;
    if (total > 35) {              // shake threshold (m/s²)
      shakeCount.current += 1;

      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => { shakeCount.current = 0; }, 1500);

      if (shakeCount.current >= 3) {
        shakeCount.current = 0;
        onShake();
      }
    }
  }, [enabled, onShake]);

  useEffect(() => {
    // iOS 13+ requires permission
    if (typeof DeviceMotionEvent?.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission()
        .then(r => { if (r === 'granted') window.addEventListener('devicemotion', handler); })
        .catch(() => {});
    } else {
      window.addEventListener('devicemotion', handler);
    }
    return () => window.removeEventListener('devicemotion', handler);
  }, [handler]);
}
