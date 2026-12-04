"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

const TEXT = "printworks";
const SUFFIX = "3d";

export default function PrintingAnimation() {
  const [shimmerReady, setShimmerReady] = useState(false);

  const lastCharDelay = (TEXT.length + SUFFIX.length) * 0.055 + 0.7;

  useEffect(() => {
    const t = setTimeout(
      () => setShimmerReady(true),
      (lastCharDelay + 0.3) * 1000
    );
    return () => clearTimeout(t);
  }, [lastCharDelay]);

  return (
    <div dir="ltr" className="relative inline-flex items-baseline select-none">
      {/* Ambient glow */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          inset: "-30% -8%",
          background:
            "radial-gradient(ellipse 80% 55% at 50% 75%, rgba(181,73,42,0.14) 0%, transparent 70%)",
          filter: "blur(32px)",
        }}
        animate={{ opacity: [0.5, 0.85, 0.5] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* "printworks" */}
      <span className="text-[38px] sm:text-[72px] md:text-[96px] lg:text-[120px] font-extrabold tracking-normal sm:tracking-wider leading-none whitespace-nowrap">
        {TEXT.split("").map((char, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 28, scale: 0.86, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{
              delay: i * 0.055,
              duration: 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              background:
                "linear-gradient(165deg, #4A4038 0%, #2B2622 50%, #3B332C 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {char}
          </motion.span>
        ))}
      </span>

      {/* "3d" suffix */}
      <span className="text-[38px] sm:text-[72px] md:text-[96px] lg:text-[120px] font-extrabold tracking-normal sm:tracking-wider leading-none ml-1 sm:ml-2 whitespace-nowrap">
        {SUFFIX.split("").map((char, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 28, scale: 0.86, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{
              delay: (TEXT.length + i) * 0.055 + 0.08,
              duration: 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              background:
                "linear-gradient(165deg, #CF6A4B 0%, #B5492A 50%, #C25A3A 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {char}
          </motion.span>
        ))}
      </span>

      {/* Shimmer sweep — starts after entrance, then loops every ~6s */}
      {shimmerReady && (
        <motion.div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            className="absolute inset-y-0 w-20"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.13) 50%, transparent 100%)",
              filter: "blur(8px)",
            }}
            animate={{ left: ["-18%", "118%"] }}
            transition={{
              duration: 1.5,
              ease: "easeInOut",
              repeat: Infinity,
              repeatDelay: 5.5,
            }}
          />
        </motion.div>
      )}
    </div>
  );
}
