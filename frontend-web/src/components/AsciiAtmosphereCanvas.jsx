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

// Desktop/laptop full-canvas wave field + gentle cursor-centered ripple
function sampleDesktopField(nx, ny, t, mouseNx, mouseNy, mouseActive, aspect) {
  const dx = (nx - mouseNx) * aspect;
  const dy = ny - mouseNy;
  const distSq = dx * dx + dy * dy;
  const dist = Math.sqrt(distSq);

  const cursorRipple = mouseActive
    ? Math.exp(-distSq * 10.0) * (0.5 + 0.5 * Math.sin(dist * 20 - t * 3.0)) * 0.42
    : 0;

  const w1 = Math.sin(nx * 4.8 + t * 0.42 + Math.cos(ny * 3.4 - t * 0.25));
  const w2 = Math.cos(ny * 5.2 - t * 0.34 + Math.sin(nx * 2.9 + t * 0.28));
  const val = (w1 * 0.52 + w2 * 0.48 + 1) * 0.5 + cursorRipple;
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
    scrollY: 0,
    lastScrollY: 0,
    lastScrollTime: 0,
    targetScrollSpeed: 0,
    smoothScrollSpeed: 0,
    scrollAccum: 0,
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

      const dt = Math.max(8, now - (s.lastScrollTime || now - 16));
      const deltaY = Math.abs(sy - s.lastScrollY);
      const instantSpeed = Math.min(3.5, (deltaY / dt) * 1.85);

      s.targetScrollSpeed = Math.max(s.targetScrollSpeed * 0.75, instantSpeed);
      s.scrollAccum += deltaY;
      s.lastScrollY = sy;
      s.lastScrollTime = now;
      s.scrollY = sy;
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
    stateRef.current.lastScrollY = window.scrollY || 0;
    stateRef.current.lastScrollTime = performance.now();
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
      s.smoothMouseNx += (s.mouseNx - s.smoothMouseNx) * 0.16;
      s.smoothMouseNy += (s.mouseNy - s.smoothMouseNy) * 0.16;

      // Decay scroll speed smoothly back toward calm idle when user stops scrolling
      if (now - s.lastScrollTime > 65) {
        s.targetScrollSpeed *= 0.91;
      }
      s.smoothScrollSpeed += (s.targetScrollSpeed - s.smoothScrollSpeed) * 0.16;

      const {
        isDark: dark,
        smoothMouseNx,
        smoothMouseNy,
        mouseActive,
        scrollProgress,
        smoothScrollSpeed,
        scrollAccum,
      } = s;
      const t = now * 0.001;
      const aspect = width / Math.max(1, height);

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
        // Mobile viewport-locked wave: rises from bottom edge up to 60% display height (ny >= 0.40)
        // Stays clearly visible up toward ~50% mark, then gradually fades out between ~42% and 60%
        const maxZone = 0.60;
        const fadeStart = 0.42;
        const speedNorm = Math.min(1, smoothScrollSpeed / 1.15);
        const reach = lerp(0.32, maxZone, speedNorm);
        const zoneStartNy = 1.0 - maxZone; // 0.40 = 60% mark from bottom
        const startRow = Math.max(0, Math.floor((height * zoneStartNy) / cellH));
        const wavePhase = t * (1.15 + speedNorm * 3.4) + scrollAccum * 0.02;

        for (let r = startRow; r < rows; r++) {
          const py = r * cellH + cellH * 0.5;
          const ny = py / Math.max(1, height);
          const hFromBottom = 1.0 - ny; // 0 at bottom edge, 0.60 at the 60% mark
          if (hFromBottom < 0 || hFromBottom > maxZone) continue;

          // Keep solid visibility nearly up to 50%, then gradually fade to 0 at 60%
          let markFade = 1.0;
          if (hFromBottom > fadeStart) {
            const ft = Math.min(1, (hFromBottom - fadeStart) / (maxZone - fadeStart));
            markFade = 0.5 * (1 + Math.cos(ft * Math.PI));
          }
          if (markFade < 0.02) continue;

          for (let c = 0; c < cols; c++) {
            const px = c * cellW + cellW * 0.5;
            const nx = px / Math.max(1, width);

            // Rolling wave crest profile rising up toward 60% on scroll
            const waveShape =
              Math.sin(nx * 6.28 + wavePhase) * 0.52 +
              Math.sin(nx * 12.56 - wavePhase * 1.35 + 1.1) * 0.30 +
              Math.cos(nx * 3.14 + t * 0.75) * 0.18;

            const localCrest = Math.max(0.12, Math.min(maxZone, reach * (0.82 + 0.18 * waveShape)));
            if (hFromBottom > localCrest) continue;

            // Gentle feather only near the top edge of the wave crest so wave body stays visible
            const crestFeather = Math.min(1, (localCrest - hFromBottom) / 0.11);
            const internalCurrent =
              0.5 + 0.5 * Math.sin(hFromBottom * 22.0 - wavePhase * 1.2 + nx * 4.2);
            const norm = Math.pow(crestFeather, 0.75) * (0.58 + 0.42 * internalCurrent);
            if (norm < 0.20) continue;

            const useAlt = ((r + c) % 4 === 0) && norm > 0.60;
            const activeRamp = useAlt ? DOT_STAR_RAMP : BRAILLE_RAMP;
            const idx = Math.min(activeRamp.length - 1, Math.floor(norm * (activeRamp.length - 1)));
            const ch = activeRamp[idx];
            if (!ch || ch === ' ' || ch === '⠀') continue;

            const mix = norm > 0.70 ? (norm - 0.70) / 0.30 : 0;
            const [cr, cg, cb] = lerpRgb(baseRgb, accentRgb, mix);

            const maxAlpha = dark ? 0.28 : 0.32;
            const alpha = Math.min(maxAlpha, norm * maxAlpha * markFade);
            if (alpha < 0.025) continue;

            ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
            ctx.fillText(ch, px, py);
          }
        }
        return;
      }

      // Desktop / Laptop (>= 768px): full-screen wave & cursor ripples
      for (let r = 0; r < rows; r++) {
        const py = r * cellH + cellH * 0.5;
        const ny = py / Math.max(1, height);

        for (let c = 0; c < cols; c++) {
          const px = c * cellW + cellW * 0.5;
          const nx = px / Math.max(1, width);

          const centerDist = Math.abs(nx - 0.5) * 2;
          const edgeBoost = 0.44 + Math.pow(centerDist, 1.35) * 0.7;

          const { val, ripple } = sampleDesktopField(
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
          const useAlt = ((r + c) % 5 === 0) && (norm > 0.60 || ripple > 0.14);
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
