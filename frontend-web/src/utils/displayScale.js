/**
 * Computes responsive display scale factor from the active viewport dimensions
 * across standard (<1800px), 1080p, 1440p QHD, Ultrawide, and 4K UHD layouts.
 */
export function computeDisplayScale() {
  if (typeof window === "undefined") return 1.0;

  const iw = window.innerWidth;
  const ih = window.innerHeight || window.screen.height || 1080;

  if (iw < 768) return 1.0;

  if (iw >= 3200) {
    return (iw / ih > 2.0) ? 1.3 : 1.45;
  }
  if (iw >= 2200) {
    return 1.25;
  }
  if (iw >= 1800) {
    return 1.05;
  }
  return 1.0;
}

/**
 * Applies computed display scale uniformly via root font-size and CSS variables.
 */
export function applyDisplayScale(scale = computeDisplayScale()) {
  if (typeof document === "undefined") return scale;
  const num = Math.min(Math.max(parseFloat(scale) || 1.0, 0.85), 1.6);
  const root = document.documentElement;
  root.style.setProperty("--display-scale", num.toString());
  root.style.setProperty("--phone-scale", num.toString());
  root.style.fontSize = `${16 * num}px`;
  return num;
}

/**
 * Samples display frame intervals over 30 animation frames and enables `.high-fps-mode` at >= 110Hz.
 */
export function startRefreshRateMonitor() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  let frames = 0;
  let lastTime = performance.now();
  const deltas = [];

  const sample = (now) => {
    const delta = now - lastTime;
    lastTime = now;
    if (delta > 2 && delta < 100) {
      deltas.push(delta);
    }
    frames++;
    if (frames < 30) {
      requestAnimationFrame(sample);
    } else if (deltas.length > 0) {
      deltas.sort((a, b) => a - b);
      const trimmed = deltas.slice(Math.floor(deltas.length * 0.2), Math.ceil(deltas.length * 0.8));
      const avg = trimmed.reduce((sum, v) => sum + v, 0) / (trimmed.length || 1);
      if (1000 / avg >= 110) {
        document.body.classList.add("high-fps-mode");
      }
    }
  };

  requestAnimationFrame(sample);
}
