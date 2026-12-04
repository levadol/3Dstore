"use client";

import PrintingAnimation from "@/app/components/PrintingAnimation";
import HeroPrintingTitle from "@/app/components/HeroPrintingTitle";
import HeroPrintingTitleEnhanced from "@/app/components/HeroPrintingTitleEnhanced";
import Header from "@/app/components/Header";
import { motion } from "framer-motion";
import { useState } from "react";

export default function PrintingStylesPage() {
  const [activeVersion, setActiveVersion] = useState<"refined" | "original" | "enhanced">("refined");

  const versions = [
    {
      id: "refined" as const,
      name: "Refined Realistic",
      description: "Premium, subtle layer-by-layer printing",
      component: PrintingAnimation,
      features: [
        "Smooth 100-layer deposition",
        "Visible horizontal layer lines",
        "Subtle lighting & shadows",
        "Realistic extrusion effects",
        "Fresh filament glow",
        "Minimal print head indicator",
        "Clean, premium aesthetic",
        "Ambient occlusion depth",
      ],
    },
    {
      id: "original" as const,
      name: "Original CSS",
      description: "Classic FDM printing simulation",
      component: HeroPrintingTitle,
      features: [
        "CSS-based animation",
        "Layer mask effect",
        "Print head movement",
        "Heated nozzle glow",
        "Layer line texture",
        "4-second duration",
      ],
    },
    {
      id: "enhanced" as const,
      name: "3D Enhanced",
      description: "Spectacular effects & particles",
      component: HeroPrintingTitleEnhanced,
      features: [
        "3D perspective transforms",
        "Particle system",
        "Spring physics",
        "Interactive hover",
        "Multi-layer depth on '3d'",
        "Metallic gradients",
        "Ambient particles",
        "Heat wave effects",
      ],
    },
  ];

  const ActiveComponent = versions.find((v) => v.id === activeVersion)!.component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f9fa] via-[#e9ecef] to-[#dee2e6]">
      <Header />

      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-[#2F3A3A] mb-4">
              3D Printing Animation Styles
            </h1>
            <p className="text-xl text-[#6c757d] max-w-2xl mx-auto">
              Three different approaches to animating the printworks3d logo
            </p>
          </motion.div>

          {/* Version Selector */}
          <div className="flex justify-center gap-4 mb-12 flex-wrap">
            {versions.map((version) => (
              <button
                key={version.id}
                onClick={() => setActiveVersion(version.id)}
                className={[
                  "px-6 py-3 rounded-xl font-semibold transition-all duration-300",
                  activeVersion === version.id
                    ? "bg-gradient-to-r from-[#A2C5AC] to-[#7F6A93] text-white shadow-lg scale-105"
                    : "bg-white text-[#6c757d] hover:bg-gray-50 shadow",
                ].join(" ")}
              >
                {version.name}
              </button>
            ))}
          </div>

          {/* Animation Display */}
          <div className="bg-white rounded-3xl p-12 md:p-20 mb-12 shadow-2xl border border-gray-200 min-h-[400px] flex items-center justify-center">
            <div key={activeVersion}>
              <ActiveComponent />
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {versions.map((version) => (
              <motion.div
                key={version.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * versions.indexOf(version) }}
                className={[
                  "rounded-2xl p-6 transition-all duration-300",
                  activeVersion === version.id
                    ? "bg-gradient-to-br from-[#A2C5AC]/10 to-[#7F6A93]/10 border-2 border-[#7F6A93] shadow-lg scale-105"
                    : "bg-white border border-gray-200 shadow hover:shadow-lg",
                ].join(" ")}
              >
                <h3 className="text-xl font-bold text-[#2F3A3A] mb-2">
                  {version.name}
                </h3>
                <p className="text-sm text-[#6c757d] mb-4">
                  {version.description}
                </p>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#7F6A93] uppercase tracking-wide mb-2">
                    Features:
                  </p>
                  {version.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-start gap-2 text-sm text-[#495057]"
                    >
                      <span className="text-[#A2C5AC] mt-0.5">•</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Technical Comparison */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16 bg-[#2F3A3A] text-white rounded-2xl p-8"
          >
            <h3 className="text-2xl font-bold mb-6">Technical Comparison</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-600">
                    <th className="text-left py-3 px-4">Feature</th>
                    <th className="text-center py-3 px-4">Refined</th>
                    <th className="text-center py-3 px-4">Original</th>
                    <th className="text-center py-3 px-4">Enhanced</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr className="border-b border-gray-700">
                    <td className="py-3 px-4">Animation Engine</td>
                    <td className="text-center">Framer Motion</td>
                    <td className="text-center">CSS</td>
                    <td className="text-center">Framer Motion</td>
                  </tr>
                  <tr className="border-b border-gray-700">
                    <td className="py-3 px-4">Layer Precision</td>
                    <td className="text-center text-green-400">100 layers</td>
                    <td className="text-center">Continuous</td>
                    <td className="text-center">8 layers</td>
                  </tr>
                  <tr className="border-b border-gray-700">
                    <td className="py-3 px-4">Realism</td>
                    <td className="text-center text-green-400">High</td>
                    <td className="text-center">Medium</td>
                    <td className="text-center">Low (Stylized)</td>
                  </tr>
                  <tr className="border-b border-gray-700">
                    <td className="py-3 px-4">Interactivity</td>
                    <td className="text-center">None</td>
                    <td className="text-center">None</td>
                    <td className="text-center text-green-400">High</td>
                  </tr>
                  <tr className="border-b border-gray-700">
                    <td className="py-3 px-4">Visual Style</td>
                    <td className="text-center text-green-400">Minimal</td>
                    <td className="text-center">Clean</td>
                    <td className="text-center">Spectacular</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4">Best For</td>
                    <td className="text-center text-green-400">Premium branding</td>
                    <td className="text-center">Performance</td>
                    <td className="text-center">Wow factor</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Recommendation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 bg-gradient-to-r from-[#A2C5AC] to-[#7F6A93] rounded-2xl p-8 text-white text-center"
          >
            <h3 className="text-2xl font-bold mb-4">✨ Current Homepage Uses</h3>
            <p className="text-lg mb-2">
              <strong>Refined Realistic</strong> Animation
            </p>
            <p className="text-sm opacity-90">
              Perfect balance of realism, smoothness, and premium aesthetic
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
