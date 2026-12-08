import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const PALETTES = {
  'emerald-gold': {
    dark: [[45, 212, 191], [226, 162, 59]],
    light: [[5, 130, 92], [180, 108, 14]],
  },
  'blue-cyan': {
    dark: [[56, 189, 248], [96, 165, 250]],
    light: [[2, 118, 182], [37, 99, 235]],
  },
  'indigo-violet': {
    dark: [[129, 140, 248], [167, 139, 250]],
    light: [[67, 56, 202], [109, 40, 217]],
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

function pointOnRoundedRect(s, left, top, w, h, r) {
  const straightW = Math.max(0, w - 2 * r);
  const straightH = Math.max(0, h - 2 * r);
  const arcLen = (Math.PI / 2) * r;
  const total = 2 * straightW + 2 * straightH + 4 * arcLen;
  let d = ((s % total) + total) % total;

  if (d < straightW) {
    return { x: left + r + d, y: top, total };
  }
  d -= straightW;

  if (d < arcLen) {
    const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
    return { x: left + w - r + Math.cos(a) * r, y: top + r + Math.sin(a) * r, total };
  }
  d -= arcLen;

  if (d < straightH) {
    return { x: left + w, y: top + r + d, total };
  }
  d -= straightH;

  if (d < arcLen) {
    const a = (d / arcLen) * (Math.PI / 2);
    return { x: left + w - r + Math.cos(a) * r, y: top + h - r + Math.sin(a) * r, total };
  }
  d -= arcLen;

  if (d < straightW) {
    return { x: left + w - r - d, y: top + h, total };
  }
  d -= straightW;

  if (d < arcLen) {
    const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
    return { x: left + r + Math.cos(a) * r, y: top + h - r + Math.sin(a) * r, total };
  }
  d -= arcLen;

  if (d < straightH) {
    return { x: left, y: top + h - r - d, total };
  }
  d -= straightH;

  const a = Math.PI + (d / Math.max(1e-4, arcLen)) * (Math.PI / 2);
  return { x: left + r + Math.cos(a) * r, y: top + r + Math.sin(a) * r, total };
}

/**
 * Pro optical 1.5px perimeter Border Beam + pointer-proximity rim highlight
 * seated flush along the exact rounded-rectangle border of its parent card.
 */
export default function AsciiBorderOrbit({
  variant = 'emerald-gold',
  hovered = false,
  cornerRadius = 16,
  gap = 0,
  streamCount = 2,
}) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();
  const stateRef = useRef({
    isDark,
    hovered,
    variant,
    cornerRadius,
    gap,
    streamCount,
    pointerX: -9999,
    pointerY: -9999,
    pointerInside: false,
  });

  useEffect(() => {
    stateRef.current.isDark = isDark;
    stateRef.current.hovered = hovered;
    stateRef.current.variant = variant;
    stateRef.current.cornerRadius = cornerRadius;
    stateRef.current.gap = gap;
    stateRef.current.streamCount = streamCount;
  }, [isDark, hovered, variant, cornerRadius, gap, streamCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvasMargin = 14; // Room for subtle soft border bloom
    let boxW = 0;
    let boxH = 0;
    let dpr = 1;

    const syncSize = () => {
      const rect = parent.getBoundingClientRect();
      boxW = Math.round(rect.width);
      boxH = Math.round(rect.height);
      if (boxW <= 0 || boxH <= 0) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const totalW = boxW + canvasMargin * 2;
      const totalH = boxH + canvasMargin * 2;
      canvas.width = Math.floor(totalW * dpr);
      canvas.height = Math.floor(totalH * dpr);
      canvas.style.width = `${totalW}px`;
      canvas.style.height = `${totalH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const rect = parent.getBoundingClientRect();
      stateRef.current.pointerX = e.clientX - rect.left + canvasMargin;
      stateRef.current.pointerY = e.clientY - rect.top + canvasMargin;
      stateRef.current.pointerInside = true;
    };

    const onPointerLeave = () => {
      stateRef.current.pointerInside = false;
    };

    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerleave', onPointerLeave, { passive: true });

    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    if (ro) ro.observe(parent);

    let animId = 0;
    let lastTime = performance.now();
    let offset = 0;

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      if (boxW <= 0 || boxH <= 0) return;

      const {
        isDark: dark,
        hovered: isHov,
        variant: v,
        cornerRadius: cr,
        gap: g,
        streamCount: streams,
        pointerX,
        pointerY,
        pointerInside,
      } = stateRef.current;

      const palette = (PALETTES[v] || PALETTES['emerald-gold'])[dark ? 'dark' : 'light'];
      const [cPrimary, cAccent] = palette;

      // Smooth constant travel speed along border perimeter; accelerates gently on hover
      const speed = isHov ? 115 : 58;
      offset += speed * dt;

      const trackLeft = canvasMargin - g + 0.5;
      const trackTop = canvasMargin - g + 0.5;
      const trackW = boxW + g * 2 - 1;
      const trackH = boxH + g * 2 - 1;
      const r = Math.max(0, Math.min(cr + g, trackW / 2, trackH / 2));

      const totalW = boxW + canvasMargin * 2;
      const totalH = boxH + canvasMargin * 2;
      ctx.clearRect(0, 0, totalW, totalH);

      const sample0 = pointOnRoundedRect(0, trackLeft, trackTop, trackW, trackH, r);
      const P = sample0.total;

      // 1. Subtle pointer-proximity rim glow when cursor hovers the card (Linear/Fluent style)
      if (pointerInside && isHov) {
        const rimGrad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 170);
        rimGrad.addColorStop(0, `rgba(${cAccent[0]},${cAccent[1]},${cAccent[2]},${dark ? 0.45 : 0.42})`);
        rimGrad.addColorStop(0.55, `rgba(${cPrimary[0]},${cPrimary[1]},${cPrimary[2]},${dark ? 0.18 : 0.16})`);
        rimGrad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.save();
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(trackLeft, trackTop, trackW, trackH, r);
        } else {
          ctx.rect(trackLeft, trackTop, trackW, trackH);
        }
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Smooth feathered optical light beams gliding along the 1.5px border contour
      const beamLength = Math.min(180, P * 0.16);
      const segments = 24;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let sIdx = 0; sIdx < streams; sIdx++) {
        const head = offset + (sIdx * P) / streams;
        const mixColor = sIdx % 2 === 0 ? 0.22 : 0.78;
        const [baseR, baseG, baseB] = lerpRgb(cPrimary, cAccent, mixColor);

        for (let i = 0; i < segments; i++) {
          const t0 = i / segments;
          const t1 = (i + 1) / segments;
          const tMid = (t0 + t1) * 0.5;
          // Asymmetric comet envelope: gentle trailing fade, crisp luminous leading edge
          const envelope = Math.pow(tMid, 1.55) * Math.sin(tMid * Math.PI);
          if (envelope < 0.015) continue;

          const p0 = pointOnRoundedRect(head - (1 - t0) * beamLength, trackLeft, trackTop, trackW, trackH, r);
          const p1 = pointOnRoundedRect(head - (1 - t1) * beamLength, trackLeft, trackTop, trackW, trackH, r);

          const tipMix = tMid > 0.65 ? (tMid - 0.65) / 0.35 : 0;
          const [sr, sg, sb] = lerpRgb([baseR, baseG, baseB], cAccent, tipMix);

          const peakAlpha = dark ? (isHov ? 0.72 : 0.38) : (isHov ? 0.64 : 0.34);
          const alpha = envelope * peakAlpha;

          // Subtle wide bloom pass (avoids expensive per-segment shadowBlur)
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${sr},${sg},${sb},${(alpha * 0.24).toFixed(3)})`;
          ctx.lineWidth = isHov ? 5.0 : 3.8;
          ctx.stroke();

          // Crisp 1.5px optical filament core along border hairline
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${sr},${sg},${sb},${alpha.toFixed(3)})`;
          ctx.lineWidth = isHov ? 1.65 : 1.35;
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const tick = (now) => {
      if (!document.hidden) {
        draw(now);
      }
      animId = requestAnimationFrame(tick);
    };

    if (prefersReducedMotion) {
      draw(performance.now());
    } else {
      animId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(animId);
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
      if (ro) ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none select-none"
      style={{
        position: 'absolute',
        left: -14,
        top: -14,
        zIndex: 5,
      }}
    />
  );
}
