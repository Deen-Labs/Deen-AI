import React from 'react';
import AsciiAtmosphereCanvas from './AsciiAtmosphereCanvas';

/**
 * Layered Kelp Forest -> Melon scroll gradient + theme-adaptive ASCII field + 14px fluted glass ribs.
 * Layer stack:
 *  z: -3  Full-document Kelp Forest gradient (scrolls naturally from dark green to light melon)
 *  z: -2  Theme-aware generative ASCII canvas (Braille/wave in Dark Mode, topographic reed contours in Light Mode)
 *  z: -1  14px optical fluted-glass ribs + subtle film grain + calm center vignette
 */
export default function FlutedKelpBackground() {
  return (
    <>
      <div className="kelp-scroll-gradient" aria-hidden="true" />
      <AsciiAtmosphereCanvas />
      <div className="fluted-glass-overlay" aria-hidden="true" />
      <div className="fluted-vignette-overlay" aria-hidden="true" />
      <div className="ambient-grain-overlay" aria-hidden="true" />
    </>
  );
}
