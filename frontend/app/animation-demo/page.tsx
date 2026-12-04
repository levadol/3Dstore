"use client";

import HeroPrintingTitle from "@/app/components/HeroPrintingTitle";
import HeroPrintingTitleEnhanced from "@/app/components/HeroPrintingTitleEnhanced";
import Header from "@/app/components/Header";
import { motion } from "framer-motion";
import { useState } from "react";

export default function AnimationDemoPage() {
  const [showOld, setShowOld] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D3D5D4] via-[#E8E9E8] to-[#D3D5D4]">
      <Header />

      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-[#2F3A3A] mb-4">
              PrintWorks3D Animation Comparison
            </h1>
            <p className="text-xl text-[#878E99] mb-8">
              See the difference between the original and enhanced animations
            </p>

            {/* Toggle */}
            <div className="flex items-center justify-center gap-4">
              <span className={showOld ? "text-[#878E99]" : "text-[#7F6A93] font-semibold"}>
                Enhanced
              </span>
              <button
                onClick={() => setShowOld(!showOld)}
                className="relative w-16 h-8 bg-[#7F6A93] rounded-full transition-colors"
              >
                <motion.div
                  animate={{ x: showOld ? 32 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md"
                />
              </button>
              <span className={showOld ? "text-[#7F6A93] font-semibold" : "text-[#878E99]"}>
                Original
              </span>
            </div>
          </motion.div>

          {/* Animation Display */}
          <div className="flex items-center justify-center min-h-[400px] bg-white/60 backdrop-blur rounded-3xl p-12 mb-16 border border-white/80 shadow-xl">
            <div key={showOld ? "old" : "new"}>
              {showOld ? <HeroPrintingTitle /> : <HeroPrintingTitleEnhanced />}
            </div>
          </div>

          {/* Feature Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {/* Original */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/80 backdrop-blur rounded-2xl p-6 border border-gray-200"
            >
              <h3 className="text-2xl font-bold text-[#2F3A3A] mb-4">
                Original Animation
              </h3>
              <ul className="space-y-3 text-[#6D757F]">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Layer-by-layer reveal (CSS clip-path)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>FDM printing simulation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Print head animation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Layer line texture</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Heated nozzle glow</span>
                </li>
              </ul>
            </motion.div>

            {/* Enhanced */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-[#A2C5AC]/20 to-[#7F6A93]/20 backdrop-blur rounded-2xl p-6 border-2 border-[#7F6A93]/30 shadow-lg"
            >
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#7F6A93] to-[#A2C5AC] bg-clip-text text-transparent mb-4">
                ✨ Enhanced Animation
              </h3>
              <ul className="space-y-3 text-[#2F3A3A]">
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>3D Perspective</strong> - Letters rotate in 3D space</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Particle System</strong> - Filament extrusion simulation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Spring Physics</strong> - Natural, bouncy movements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Metallic Gradients</strong> - Glossy, professional finish</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Heat Wave Effects</strong> - Pulsing nozzle glow</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>3D "3d" Text</strong> - Multi-layer depth effect</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Hover Interactions</strong> - Each letter responds to mouse</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Shimmer Effect</strong> - Light sweeps across text</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Ambient Particles</strong> - Floating after completion</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A2C5AC] mt-1">✨</span>
                  <span><strong>Dynamic Shadows</strong> - 3D depth perception</span>
                </li>
              </ul>
            </motion.div>
          </div>

          {/* Technical Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-[#2F3A3A] text-white rounded-2xl p-8"
          >
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span>⚙️</span> Technical Improvements
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold text-[#A2C5AC] mb-2">Animation Engine</h4>
                <p className="text-sm text-gray-300">
                  Upgraded from CSS animations to <strong>Framer Motion</strong> for smoother, more controllable animations with spring physics
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-[#A2C5AC] mb-2">Performance</h4>
                <p className="text-sm text-gray-300">
                  GPU-accelerated transforms, optimized re-renders, and efficient particle system management
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-[#A2C5AC] mb-2">Interactivity</h4>
                <p className="text-sm text-gray-300">
                  Added hover effects on individual letters with 3D rotation and scaling
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
