"use client";

import { motion } from "framer-motion";

export default function ProductSkeleton({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.05 }}
      className="bg-surface rounded-3xl overflow-hidden shadow-lg border border-line"
    >
      {/* Image skeleton with shimmer */}
      <div className="relative aspect-square bg-gradient-to-br from-line to-gray-100 overflow-hidden">
        <motion.div
          animate={{
            x: ["-100%", "100%"],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
        />
      </div>

      {/* Content skeleton */}
      <div className="p-6 space-y-3">
        {/* Title */}
        <div className="h-6 bg-line rounded-lg w-3/4 relative overflow-hidden">
          <motion.div
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear",
              delay: 0.2,
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="h-4 bg-wash rounded w-full relative overflow-hidden">
            <motion.div
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "linear",
                delay: 0.3,
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
            />
          </div>
          <div className="h-4 bg-wash rounded w-2/3 relative overflow-hidden">
            <motion.div
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "linear",
                delay: 0.4,
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
            />
          </div>
        </div>

        {/* Tags */}
        <div className="flex gap-2 pt-2">
          <div className="h-6 bg-wash rounded-full w-20" />
          <div className="h-6 bg-wash rounded-full w-24" />
        </div>

        {/* Price and button */}
        <div className="flex items-center justify-between pt-4 border-t border-line">
          <div className="h-8 bg-line rounded w-20" />
          <div className="h-10 bg-line rounded-xl w-24" />
        </div>
      </div>
    </motion.div>
  );
}
