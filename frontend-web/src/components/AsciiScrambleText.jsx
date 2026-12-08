import React, { useCallback, useEffect, useRef, useState } from 'react';

// Unified dots & stars shimmer glyphs (zero slashes or dashes) across both themes
const GLYPHS = '·:∘•*✦✧';

/**
 * Restrained character-shift sweep animation for pills, section kickers, and buttons.
 * - Requires deliberate hover dwell (default 200ms) so accidental cursor sweeps never trigger it.
 * - Enforces a cooldown (1800ms) to prevent rapid re-trigger flicker.
 * - Uses a narrow 3-character moving shimmer wave so the label stays readable throughout.
 */
export default function AsciiScrambleText({
  text,
  className = '',
  as: Component = 'span',
  triggerOnMount = true,
  triggerOnHover = true,
  hoverDelayMs = 200,
  cooldownMs = 1800,
  durationMs = 420,
}) {
  const [display, setDisplay] = useState(text);
  const elRef = useRef(null);
  const rafRef = useRef(0);
  const dwellTimerRef = useRef(0);
  const lastRunRef = useRef(0);
  const hasPlayedRef = useRef(false);

  const startScramble = useCallback(
    (force = false) => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        setDisplay(text);
        return;
      }

      const nowTs = performance.now();
      if (!force && nowTs - lastRunRef.current < cooldownMs) {
        return;
      }
      lastRunRef.current = nowTs;

      cancelAnimationFrame(rafRef.current);
      const glyphs = GLYPHS;
      const start = nowTs;
      const len = text.length;
      const waveWidth = 3;

      const step = (now) => {
        const progress = Math.min(1, (now - start) / durationMs);
        // Move a narrow 3-char shimmer wave from left to right; keep rest of text 100% readable
        const waveHead = progress * (len + waveWidth);
        let next = '';

        for (let i = 0; i < len; i++) {
          const ch = text[i];
          if (ch === ' ' || ch === '&' || ch === '—' || ch === ':' || ch === '→' || ch === '.') {
            next += ch;
          } else if (i >= waveHead - waveWidth && i <= waveHead) {
            next += glyphs[(i * 5 + Math.floor(now / 42)) % glyphs.length];
          } else {
            next += ch;
          }
        }

        setDisplay(next);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          setDisplay(text);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [cooldownMs, durationMs, text]
  );

  useEffect(() => {
    setDisplay(text);
    const node = elRef.current;
    if (!node) return;

    let observer = null;
    if (triggerOnMount && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !hasPlayedRef.current) {
              hasPlayedRef.current = true;
              startScramble(true);
              observer.disconnect();
            }
          }
        },
        { threshold: 0.25 }
      );
      observer.observe(node);
    }

    const interactiveParent = triggerOnHover ? node.closest('a, button') || node : null;

    const handleEnter = () => {
      clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = window.setTimeout(() => {
        startScramble(false);
      }, hoverDelayMs);
    };

    const handleLeave = () => {
      clearTimeout(dwellTimerRef.current);
    };

    if (interactiveParent) {
      interactiveParent.addEventListener('mouseenter', handleEnter);
      interactiveParent.addEventListener('mouseleave', handleLeave);
    }

    return () => {
      clearTimeout(dwellTimerRef.current);
      if (observer) observer.disconnect();
      if (interactiveParent) {
        interactiveParent.removeEventListener('mouseenter', handleEnter);
        interactiveParent.removeEventListener('mouseleave', handleLeave);
      }
      cancelAnimationFrame(rafRef.current);
    };
  }, [hoverDelayMs, startScramble, text, triggerOnHover, triggerOnMount]);

  return (
    <Component ref={elRef} className={className}>
      {display}
    </Component>
  );
}
