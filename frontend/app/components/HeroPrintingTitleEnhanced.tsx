"use client";

import { motion, useAnimationControls, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Enhanced HeroPrintingTitle with Framer Motion
 *
 * Features:
 * - 3D transforms with perspective
 * - Particle system simulating filament extrusion
 * - Glowing print head with trail effect
 * - Letter-by-letter reveal with spring physics
 * - Metallic gradient finish
 * - Layer line effects
 * - Interactive hover effects
 * - Sound wave emanation
 */
export default function HeroPrintingTitleEnhanced() {
  const [isPrinting, setIsPrinting] = useState(true);
  const [currentLayer, setCurrentLayer] = useState(0);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const text = "printworks";
  const suffix = "3d";
  const totalLayers = 8;

  useEffect(() => {
    // Layer progression
    const layerInterval = setInterval(() => {
      setCurrentLayer((prev) => {
        if (prev >= totalLayers) {
          clearInterval(layerInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 300);

    // Particle generation during printing
    const particleInterval = setInterval(() => {
      if (currentLayer < totalLayers) {
        setParticles((prev) => [
          ...prev,
          {
            id: Date.now() + Math.random(),
            x: Math.random() * 100,
            y: Math.random() * 30,
          },
        ]);
      }
    }, 100);

    // Stop printing after animation
    const printingTimer = setTimeout(() => {
      setIsPrinting(false);
      clearInterval(particleInterval);
    }, 3000);

    return () => {
      clearInterval(layerInterval);
      clearInterval(particleInterval);
      clearTimeout(printingTimer);
    };
  }, [currentLayer]);

  // Clean up old particles
  useEffect(() => {
    const cleanup = setInterval(() => {
      setParticles((prev) => prev.slice(-20)); // Keep only last 20
    }, 1000);
    return () => clearInterval(cleanup);
  }, []);

  return (
    <div className="relative inline-block perspective-[2000px]">
      {/* Particles (filament simulation) */}
      <AnimatePresence>
        {isPrinting &&
          particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{ opacity: 1, scale: 1, x: particle.x, y: particle.y }}
              animate={{
                opacity: 0,
                scale: 0,
                y: particle.y + 50,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute w-1 h-1 bg-[#A2C5AC] rounded-full blur-[1px]"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
              }}
            />
          ))}
      </AnimatePresence>

      {/* Animated print head */}
      <AnimatePresence>
        {isPrinting && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0, 1, 1, 0],
              x: [0, 200, 400, 600, 800],
              y: Array(totalLayers)
                .fill(0)
                .map((_, i) => -50 + i * 15),
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{
              duration: 3,
              times: [0, 0.1, 0.9, 1],
              ease: "linear",
            }}
            className="absolute -top-12 left-0 z-30 pointer-events-none"
          >
            {/* Nozzle glow */}
            <div className="relative">
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(162, 197, 172, 0.8)",
                    "0 0 30px rgba(127, 106, 147, 0.8)",
                    "0 0 20px rgba(162, 197, 172, 0.8)",
                  ],
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="w-4 h-4 bg-gradient-to-b from-[#A2C5AC] to-[#7F6A93] rounded-full"
              />
              {/* Nozzle tip */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-2 h-3 bg-gradient-to-b from-[#7F6A93] to-transparent opacity-60" />
            </div>

            {/* Heat waves */}
            <motion.div
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.4, 0, 0.4],
              }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border-2 border-[#A2C5AC] rounded-full"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main title with 3D effect */}
      <motion.div
        initial={{ rotateX: 15, z: -100 }}
        animate={{ rotateX: 0, z: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="relative"
        style={{
          transformStyle: "preserve-3d",
        }}
      >
        {/* Background glow layers */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isPrinting ? 1 : 0 }}
          className="absolute inset-0 blur-3xl"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#A2C5AC]/30 via-[#7F6A93]/30 to-[#A2C5AC]/30" />
        </motion.div>

        {/* Text container */}
        <div className="relative text-[72px] md:text-[96px] lg:text-[120px] font-extrabold tracking-wider leading-none">
          {/* "printworks" - letter by letter reveal */}
          <span className="inline-flex">
            {text.split("").map((letter, index) => (
              <motion.span
                key={`${letter}-${index}`}
                initial={{ opacity: 0, y: 50, rotateX: -90, scale: 0.5 }}
                animate={{
                  opacity: currentLayer > index / 2 ? 1 : 0,
                  y: currentLayer > index / 2 ? 0 : 50,
                  rotateX: currentLayer > index / 2 ? 0 : -90,
                  scale: currentLayer > index / 2 ? 1 : 0.5,
                }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.08,
                  type: "spring",
                  stiffness: 200,
                  damping: 20,
                }}
                className="inline-block relative"
                style={{
                  transformStyle: "preserve-3d",
                }}
                whileHover={{
                  scale: 1.1,
                  rotateY: 10,
                  z: 50,
                  transition: { duration: 0.2 },
                }}
              >
                {/* Main letter with gradient */}
                <span
                  className="relative z-10 bg-gradient-to-b from-[#2F3A3A] via-[#2F3A3A] to-[#1a2020] bg-clip-text text-transparent"
                  style={{
                    filter: currentLayer > index / 2 ? "drop-shadow(0 4px 8px rgba(47, 58, 58, 0.3))" : "none",
                  }}
                >
                  {letter}
                </span>

                {/* Layer lines effect */}
                {currentLayer > index / 2 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.15 }}
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundImage: `repeating-linear-gradient(
                        to bottom,
                        transparent 0px,
                        transparent 3px,
                        rgba(47, 58, 58, 0.3) 3px,
                        rgba(47, 58, 58, 0.3) 4px
                      )`,
                    }}
                  />
                )}

                {/* Metallic shine */}
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{
                    x: currentLayer > index / 2 ? "100%" : "-100%",
                  }}
                  transition={{
                    duration: 1,
                    delay: index * 0.08 + 0.3,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none"
                  style={{ transform: "skewX(-20deg)" }}
                />
              </motion.span>
            ))}
          </span>

          {/* "3d" - special effect */}
          <motion.span
            initial={{ opacity: 0, scale: 0, rotateY: -180 }}
            animate={{
              opacity: currentLayer >= totalLayers - 1 ? 1 : 0,
              scale: currentLayer >= totalLayers - 1 ? 1 : 0,
              rotateY: currentLayer >= totalLayers - 1 ? 0 : -180,
            }}
            transition={{
              duration: 0.8,
              delay: text.length * 0.08 + 0.2,
              type: "spring",
              stiffness: 150,
            }}
            className="inline-flex ml-2"
            style={{ transformStyle: "preserve-3d" }}
          >
            {suffix.split("").map((letter, index) => (
              <motion.span
                key={`suffix-${letter}-${index}`}
                className="inline-block"
                whileHover={{
                  scale: 1.2,
                  rotateZ: 5,
                  z: 80,
                  transition: { duration: 0.2 },
                }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* 3D effect with multiple layers */}
                <span className="relative inline-block">
                  {/* Back layers for depth */}
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="absolute inset-0 bg-gradient-to-b from-[#9d87b3] to-[#6a4c93] bg-clip-text text-transparent"
                      style={{
                        transform: `translateZ(-${(i + 1) * 2}px)`,
                        opacity: 0.3 - i * 0.05,
                      }}
                    >
                      {letter}
                    </span>
                  ))}

                  {/* Front layer */}
                  <span
                    className="relative z-10 bg-gradient-to-b from-[#9d87b3] via-[#7F6A93] to-[#6a4c93] bg-clip-text text-transparent"
                    style={{
                      filter: "drop-shadow(0 4px 12px rgba(127, 106, 147, 0.4))",
                    }}
                  >
                    {letter}
                  </span>

                  {/* Glossy highlight */}
                  <motion.div
                    animate={{
                      opacity: [0, 0.6, 0],
                      x: ["-50%", "50%"],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatDelay: 3,
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-40 pointer-events-none"
                    style={{ transform: "skewX(-15deg)" }}
                  />
                </span>
              </motion.span>
            ))}
          </motion.span>
        </div>

        {/* Bottom shadow */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{
            opacity: currentLayer >= totalLayers ? 0.3 : 0,
            scaleX: currentLayer >= totalLayers ? 1 : 0,
          }}
          transition={{ duration: 0.8, delay: 2.5 }}
          className="absolute -bottom-4 left-0 right-0 h-8 bg-gradient-to-b from-[#2F3A3A]/20 to-transparent blur-xl"
          style={{ transform: "translateZ(-50px)" }}
        />

        {/* Ambient particles */}
        {!isPrinting && (
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-[#7F6A93]/30 rounded-full"
                style={{
                  left: `${10 + i * 15}%`,
                  top: `${20 + i * 10}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  opacity: [0.3, 0.6, 0.3],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: 3 + i * 0.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
