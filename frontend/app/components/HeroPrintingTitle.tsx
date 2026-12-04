"use client";

import { useEffect, useState } from "react";

/**
 * HeroPrintingTitle - Realistic FDM 3D Printing Animation
 *
 * Simulates a real FDM (Fused Deposition Modeling) 3D printer printing text.
 * The animation shows filament being deposited layer-by-layer from bottom to top,
 * with each layer being "printed" from left to right.
 *
 * Animation Features:
 * ==================
 * 1. Layer-by-layer reveal (bottom → top)
 * 2. Each layer fills horizontally (left → right)
 * 3. Print head follows a scanning pattern across layers
 * 4. Heated nozzle glow effect under print head
 * 5. Fresh filament glossy shine during printing
 * 6. Visible horizontal layer lines (like real FDM prints)
 * 7. Purple accent color on "3d" suffix
 *
 * Technical Implementation:
 * ========================
 * - Uses CSS clip-path for vertical reveal (bottom to top)
 * - CSS mask with repeating gradients creates layer texture
 * - Print head animated in scanning pattern (raster-like)
 * - Pseudo-elements for layer lines and gloss effects
 * - No JavaScript during animation (pure CSS)
 * - Total duration: 4 seconds
 *
 * @component
 */
export default function HeroPrintingTitle() {
  const [isPrinting, setIsPrinting] = useState(true);

  useEffect(() => {
    // Match animation duration from CSS (4s + small buffer)
    const timer = setTimeout(() => {
      setIsPrinting(false);
    }, 4100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="printing-container">
      {/* Print Head (Nozzle) - Only visible during printing */}
      {isPrinting && (
        <div
          className="printing-head"
          aria-hidden="true"
          role="presentation"
        />
      )}

      {/* Main Text with FDM Printing Animation */}
      <div className="printing-text text-[40px] sm:text-[60px] md:text-[96px] lg:text-[120px] font-extrabold tracking-wider leading-none">
        <div className="printing-mask whitespace-nowrap">
          <span className="text-[#2F3A3A]">printworks</span>
          <span className="text-[#7F6A93]">3d</span>
        </div>
      </div>
    </div>
  );
}
