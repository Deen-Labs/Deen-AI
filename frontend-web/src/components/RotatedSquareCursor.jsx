import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useCursor } from '../context/CursorContext';

export default function RotatedSquareCursor() {
  const [isTouch, setIsTouch] = useState(false);
  const { cursorState } = useCursor();
  
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth lag physics - extremely snappy and hardware accelerated
  const springConfig = { damping: 28, stiffness: 400, mass: 0.2 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Detect touch devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsTouch(true);
      return;
    }

    document.body.classList.add('custom-cursor');

    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.body.classList.remove('custom-cursor');
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (isTouch) return null;

  // High-resolution variants: base size is native 64px (w-16 h-16) to prevent low-res texture upscaling
  // Scaled down for compact states (supersampled anti-aliasing) and native 1:1 scale for circular card state
  const variants = {
    default: {
      scale: 0.5,
      rotate: 45,
      borderRadius: '0%',
      border: '2px solid rgba(30, 143, 130, 0.7)',
      boxShadow: '0 0 1px rgba(30, 143, 130, 0.4)',
      backgroundColor: 'transparent'
    },
    magnetic: {
      scale: 0.75,
      rotate: 45,
      borderRadius: '0%',
      border: '2.5px solid rgba(226, 162, 59, 0.9)',
      boxShadow: '0 0 2px rgba(226, 162, 59, 0.4)',
      backgroundColor: 'rgba(226, 162, 59, 0.12)'
    },
    card: {
      scale: 1,
      rotate: 0,
      borderRadius: '50%',
      border: '1.5px solid rgba(30, 143, 130, 0.9)',
      boxShadow: '0 0 1px rgba(30, 143, 130, 0.5)',
      backgroundColor: 'rgba(30, 143, 130, 0.08)'
    }
  };

  return (
    <>
      {/* Outer lagging diamond container (handles tracking) */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-exclusion"
        style={{ x: smoothX, y: smoothY, willChange: 'transform' }}
      >
        {/* Inner animated diamond/circle (native 64px container for razor-sharp vector curves) */}
        <motion.div
          className="absolute -left-8 -top-8 w-16 h-16 pointer-events-none"
          variants={variants}
          animate={cursorState}
          transition={{ type: 'spring', ...springConfig }}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'translateZ(0)',
          }}
        />
      </motion.div>

      {/* Inner sharp 0ms coordinate dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 bg-white rounded-full pointer-events-none z-[10000] mix-blend-difference"
        style={{ x: mouseX, y: mouseY, marginLeft: '-4px', marginTop: '-4px' }}
      />
    </>
  );
}

