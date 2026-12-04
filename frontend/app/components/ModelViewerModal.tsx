"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, RotateCcw, ZoomIn, ZoomOut, Move3d } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

const ModelViewer = dynamic(() => import("./ModelViewer"), { ssr: false });

interface ModelViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  modelUrl: string;
  title: string;
  color?: string | null;
}

export default function ModelViewerModal({
  isOpen,
  onClose,
  modelUrl,
  title,
  color = null,
}: ModelViewerModalProps) {
  const [autoRotate, setAutoRotate] = useState(true);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed inset-2 sm:inset-4 md:inset-8 lg:inset-16 z-50 flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0d0d0d] border border-white/10 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 border-b border-white/10 gap-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-brand to-brand-strong rounded-lg flex items-center justify-center">
                  <Move3d className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">{title}</h2>
                  <p className="text-white/40 text-xs hidden sm:block">גררו כדי לסובב • גללו כדי להתקרב</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Auto-rotate toggle */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setAutoRotate(!autoRotate)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    autoRotate
                      ? "bg-gradient-to-r from-brand to-brand-strong text-white"
                      : "bg-white/10 text-white/60 hover:bg-white/15"
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden sm:inline">סיבוב אוטומטי</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  aria-label="סגירה"
                  className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* 3D Viewer */}
            <div className="flex-1 relative">
              <ModelViewer url={modelUrl} autoRotate={autoRotate} color={color} />

              {/* Corner hints */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-black/40 backdrop-blur px-4 py-2 rounded-full pointer-events-none">
                <span className="text-white/50 text-xs flex items-center gap-1.5">
                  <ZoomIn className="w-3 h-3" /> גלגלת – זום
                </span>
                <span className="text-white/20">·</span>
                <span className="text-white/50 text-xs flex items-center gap-1.5">
                  <RotateCcw className="w-3 h-3" /> גרירה – סיבוב
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
