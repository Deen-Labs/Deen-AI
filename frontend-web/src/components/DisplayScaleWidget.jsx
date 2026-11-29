import { useEffect } from "react";
import { applyDisplayScale, startRefreshRateMonitor } from "../utils/displayScale";

/**
 * Headless Automatic Display Scaling & High-Refresh-Rate Engine
 * Automatically scales root typography for 1440p, 4K UHD, and Ultrawide displays
 * and activates GPU compositing optimization on 110Hz+ panels.
 */
export default function DisplayScaleWidget() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => applyDisplayScale();
    handleResize();
    startRefreshRateMonitor();

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return null;
}
