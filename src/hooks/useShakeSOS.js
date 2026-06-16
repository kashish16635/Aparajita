import { useEffect, useRef, useCallback } from 'react';

/**
 * Shake-to-SOS Hook
 * Detects rapid phone shaking using DeviceMotionEvent
 * Triggers onShake callback after SHAKE_COUNT shakes within SHAKE_WINDOW ms
 */
const useShakeSOS = (onShake, { threshold = 15, shakeCount = 3, window: shakeWindow = 1500 } = {}) => {
  const lastX = useRef(null);
  const lastY = useRef(null);
  const lastZ = useRef(null);
  const shakes = useRef([]);
  const triggered = useRef(false);

  const handleMotion = useCallback((event) => {
    const { x, y, z } = event.accelerationIncludingGravity || {};
    if (x == null) return;

    if (lastX.current !== null) {
      const deltaX = Math.abs(x - lastX.current);
      const deltaY = Math.abs(y - lastY.current);
      const deltaZ = Math.abs(z - lastZ.current);

      if (Math.max(deltaX, deltaY, deltaZ) > threshold) {
        const now = Date.now();
        shakes.current.push(now);
        // Keep only shakes within the time window
        shakes.current = shakes.current.filter(t => now - t < shakeWindow);

        if (shakes.current.length >= shakeCount && !triggered.current) {
          triggered.current = true;
          onShake();
          // Reset after 10 seconds to allow re-trigger
          setTimeout(() => { triggered.current = false; }, 10000);
        }
      }
    }

    lastX.current = x;
    lastY.current = y;
    lastZ.current = z;
  }, [onShake, threshold, shakeCount, shakeWindow]);

  useEffect(() => {
    // Request permission on iOS 13+
    if (typeof DeviceMotionEvent?.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission()
        .then(permission => {
          if (permission === 'granted') {
            window.addEventListener('devicemotion', handleMotion);
          }
        })
        .catch(console.error);
    } else {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [handleMotion]);
};

export default useShakeSOS;
