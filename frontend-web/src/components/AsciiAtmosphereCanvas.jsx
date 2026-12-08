import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

// Unified dots & stars character set (zero slashes or dashes) shared across Light & Dark modes
const DOT_STAR_RAMP = ['·', '∘', ':', '•', '◦', '✧', '✦'];
const BRAILLE_RAMP = ['⠀', '⠁', '⠃', '⠇', '⠏', '⠿'];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    Math.round(lerp(c1[0], c2[0], clamped)),
    Math.round(lerp(c1[1], c2[1], clamped)),
    Math.round(lerp(c1[2], c2[2], clamped)),
  ];
}

// Symmetrical vertical wave field for Desktop/Laptop + gentle cursor-centered ripple
function sampleDesktopField(symX, nx, ny, t, mouseNx, mouseNy, mouseActive, aspect) {
  const dx = (nx - mouseNx) * aspect;
  const dy = ny - mouseNy;
  const distSq = dx * dx + dy * dy;
  const dist = Math.sqrt(distSq);

  const cursorRipple = mouseActive
    ? Math.exp(-distSq * 10.0) * (0.5 + 0.5 * Math.sin(dist * 20 - t * 3.0)) * 0.42
    : 0;

  // Pure vertical wave propagation mirrored symmetrically around horizontal center (symX)
  const w1 = Math.sin(ny * 4.8 - t * 0.42 + Math.cos(symX * 3.2) * 0.55);
  const w2 = Math.cos(symX * 4.4 + Math.sin(ny * 3.2 - t * 0.28) * 0.45);
  const val = (w1 * 0.55 + w2 * 0.45 + 1) * 0.5 + cursorRipple;
  return { val: Math.max(0, Math.min(1, val)), ripple: cursorRipple };
}

export default function AsciiAtmosphereCanvas() {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();
  const stateRef = useRef({
    isDark,
    mouseNx: 0.5,
    mouseNy: 0.35,
    smoothMouseNx: 0.5,
    smoothMouseNy: 0.35,
    mouseActive: false,
    scrollProgress: 0,
    lastScrollY: 0,
    lastScrollTime: 0,
    targetScrollSpeed: 0,
    smoothScrollSpeed: 0,
    smoothReach: 0.32,
    mobilePhase: 0,
    lastFrameTime: 0,
  });

  useEffect(() => {
    stateRef.current.isDark = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let isMobile = false;
    const cellW = 18;
    const cellH = 22;

    const updateSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cellW) + 1;
      rows = Math.ceil(height / cellH) + 1;
    };

    const updateScroll = () => {
      const s = stateRef.current;
      const now = performance.now();
      const sy = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      const dt = Math.max(12, now - (s.lastScrollTime || now - 16));
      const deltaY = Math.abs(sy - s.lastScrollY);
      // Capped instantaneous scroll speed so fast mobile flicks never spike or glitch
      const rawVel = Math.min(1.6, (deltaY / dt) * 1.15);

      s.targetScrollSpeed = Math.min(1.6, Math.max(s.targetScrollSpeed * 0.8, rawVel));
      s.lastScrollY = sy;
      s.lastScrollTime = now;
      s.scrollProgress = Math.max(0, Math.min(1, sy / maxScroll));
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      stateRef.current.mouseNx = e.clientX / Math.max(1, width);
      stateRef.current.mouseNy = e.clientY / Math.max(1, height);
      stateRef.current.mouseActive = true;
    };

    const onPointerLeave = () => {
      stateRef.current.mouseActive = false;
    };

    updateSize();
    const initNow = performance.now();
    stateRef.current.lastScrollY = window.scrollY || 0;
    stateRef.current.lastScrollTime = initNow;
    stateRef.current.lastFrameTime = initNow;
    updateScroll();

    window.addEventListener('resize', updateSize, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    let animId = 0;
    let lastFrame = 0;
    const frameInterval = 1000 / 24;

    const renderFrame = (now) => {
      const s = stateRef.current;
      const frameDt = Math.min(0.05, Math.max(0.001, (now - (s.lastFrameTime || now)) * 0.001));
      s.lastFrameTime = now;

      s.smoothMouseNx += (s.mouseNx - s.smoothMouseNx) * 0.16;
      s.smoothMouseNy += (s.mouseNy - s.smoothMouseNy) * 0.16;

      // Gentle damped scroll speed & reach so high-speed mobile scrolls never stutter or snap backward
      if (now - s.lastScrollTime > 70) {
        s.targetScrollSpeed *= 0.90;
      }
      s.smoothScrollSpeed += (s.targetScrollSpeed - s.smoothScrollSpeed) * 0.09;

      const maxZone = 0.60;
      const speedNorm = Math.min(1, s.smoothScrollSpeed / 1.2);
      const targetReach = lerp(0.32, maxZone, speedNorm);
      s.smoothReach += (targetReach - s.smoothReach) * 0.085;

      // Monotonically integrate phase (strictly forward, zero backward jumps when speed varies)
      s.mobilePhase += frameDt * (1.05 + speedNorm * 2.15);

      const {
        isDark: dark,
        smoothMouseNx,
        smoothMouseNy,
        mouseActive,
        scrollProgress,
        smoothReach,
        mobilePhase,
      } = s;
      const t = now * 0.001;
      const aspect = width / Math.max(1, height);
      const halfW = width * 0.5;

      ctx.clearRect(0, 0, width, height);
      ctx.font = dark
        ? '500 12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
        : '600 12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      let baseRgb;
      let accentRgb;
      if (dark) {
        if (scrollProgress < 0.55) {
          const p = scrollProgress / 0.55;
          baseRgb = lerpRgb([110, 231, 198], [212, 230, 185], p);
          accentRgb = lerpRgb([245, 202, 108], [248, 232, 176], p);
        } else {
          const p = (scrollProgress - 0.55) / 0.45;
          baseRgb = lerpRgb([212, 230, 185], [238, 242, 214], p);
          accentRgb = lerpRgb([248, 232, 176], [255, 246, 206], p);
        }
      } else {
        baseRgb = [6, 18, 14];
        accentRgb = [92, 52, 6];
      }

      if (isMobile) {
        // Mobile viewport-locked symmetrical vertical wave: bottom 0% up to 60% display mark
        const fadeStart = 0.42;
        const zoneStartNy = 1.0 - maxZone;
        const startRow = Math.max(0, Math.floor((height * zoneStartNy) / cellH));

        for (let r = startRow; r < rows; r++) {
          const py = r * cellH + cellH * 0.5;
          const ny = py / Math.max(1, height);
          const hFromBottom = 1.0 - ny;
          if (hFromBottom < 0 || hFromBottom > maxZone) continue;

          let markFade = 1.0;
          if (hFromBottom > fadeStart) {
            const ft = Math.min(1, (hFromBottom - fadeStart) / (maxZone - fadeStart));
            markFade = 0.5 * (1 + Math.cos(ft * Math.PI));
          }
          if (markFade < 0.02) continue;

          for (let c = 0; c < cols; c++) {
            const px = c * cellW + cellW * 0.5;
            // Symmetrical horizontal distance from screen center (0 at center, 1 at left & right edges)
            const symX = Math.abs(px - halfW) / Math.max(1, halfW);

            // Purely symmetrical vertical crest profile
            const waveShape =
              Math.cos(symX * 3.6) * 0.45 +
              Math.cos(symX * 7.2 + 0.6) * 0.25 +
              0.30 * Math.sin(mobilePhase * 0.65 + Math.cos(symX * 2.8) * 1.1);

            const localCrest = Math.max(0.14, Math.min(maxZone, smoothReach * (0.82 + 0.18 * waveShape)));
            if (hFromBottom > localCrest) continue;

            const crestFeather = Math.min(1, (localCrest - hFromBottom) / 0.11);
            // Symmetrical vertical upward ripple
            const internalCurrent =
              0.5 + 0.5 * Math.sin(hFromBottom * 20.0 - mobilePhase * 1.25 + Math.cos(symX * 3.2) * 0.7);
            const norm = Math.pow(crestFeather, 0.75) * (0.58 + 0.42 * internalCurrent);
            if (norm < 0.20) continue;

            const symColDist = Math.round(Math.abs(px - halfW) / cellW);
            const useAlt = ((r + symColDist) % 4 === 0) && norm > 0.60;
            const activeRamp = useAlt ? DOT_STAR_RAMP : BRAILLE_RAMP;
            const idx = Math.min(activeRamp.length - 1, Math.floor(norm * (activeRamp.length - 1)));
            const ch = activeRamp[idx];
            if (!ch || ch === ' ' || ch === '⠀') continue;

            const mix = norm > 0.70 ? (norm - 0.70) / 0.30 : 0;
            const [cr, cg, cb] = lerpRgb(baseRgb, accentRgb, mix);

            const maxAlpha = dark ? 0.26 : 0.30;
            const alpha = Math.min(maxAlpha, norm * maxAlpha * markFade);
            if (alpha < 0.025) continue;

            ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
            ctx.fillText(ch, px, py);
          }
        }
        return;
      }

      // Desktop / Laptop (>= 768px): symmetrical vertical waves + cursor ripples
      for (let r = 0; r < rows; r++) {
        const py = r * cellH + cellH * 0.5;
        const ny = py / Math.max(1, height);

        for (let c = 0; c < cols; c++) {
          const px = c * cellW + cellW * 0.5;
          const nx = px / Math.max(1, width);
          const symX = Math.abs(px - halfW) / Math.max(1, halfW);
          const edgeBoost = 0.44 + Math.pow(symX, 1.35) * 0.7;

          const { val, ripple } = sampleDesktopField(
            symX,
            nx,
            ny,
            t,
            smoothMouseNx,
            smoothMouseNy,
            mouseActive,
            aspect
          );

          const threshold = 0.46;
          if (val < threshold) continue;

          const norm = (val - threshold) / (1 - threshold);
          const symColDist = Math.round(Math.abs(px - halfW) / cellW);
          const useAlt = ((r + symColDist) % 5 === 0) && (norm > 0.60 || ripple > 0.14);
          const activeRamp = useAlt ? DOT_STAR_RAMP : BRAILLE_RAMP;
          const idx = Math.min(activeRamp.length - 1, Math.floor(norm * (activeRamp.length - 1)));
          const ch = activeRamp[idx];
          if (!ch || ch === ' ' || ch === '⠀') continue;

          const rippleMix = Math.min(1, ripple * 1.9);
          const mix = Math.max(rippleMix, norm > 0.74 ? (norm - 0.74) / 0.26 : 0);
          const [cr, cg, cb] = lerpRgb(baseRgb, accentRgb, mix);

          const baseAlpha = dark ? 0.145 : 0.19;
          const rippleBoost = ripple * (dark ? 0.17 : 0.21);
          const alpha = Math.min(dark ? 0.22 : 0.28, norm * baseAlpha * edgeBoost + rippleBoost);

          ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
          ctx.fillText(ch, px, py);
        }
      }
    };

    const tick = (now) => {
      if (!document.hidden && now - lastFrame >= frameInterval) {
        lastFrame = now;
        renderFrame(now);
      }
      animId = requestAnimationFrame(tick);
    };

    if (prefersReducedMotion) {
      renderFrame(1200);
    } else {
      animId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none"
      style={{ zIndex: -2 }}
    />
  );
}
