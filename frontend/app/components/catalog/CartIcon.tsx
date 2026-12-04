"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/app/lib/cart";

export default function CartIcon() {
  const [isHovered, setIsHovered] = useState(false);
  const { count, total } = useCart();

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href="/cart" aria-label="סל הקניות">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-3 rounded-xl bg-surface shadow-lg hover:shadow-xl transition-shadow"
        >
          <motion.div
            animate={isHovered ? { rotate: [0, -10, 10, -10, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            <ShoppingCart className="w-6 h-6 text-brand" />
          </motion.div>

          <AnimatePresence>
            {count > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-2 -end-2 w-6 h-6 bg-gradient-to-r from-brand to-brand-strong rounded-full flex items-center justify-center shadow-lg"
              >
                <motion.span
                  key={count}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-xs font-bold text-white"
                >
                  {count}
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </Link>

      {/* Hover preview */}
      <AnimatePresence>
        {isHovered && count > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full end-0 mt-2 w-64 bg-surface rounded-2xl shadow-2xl p-4 border border-line z-50"
          >
            <div className="text-sm font-bold text-ink mb-1">סל הקניות</div>
            <div className="text-xs text-muted mb-3">
              {count === 1 ? "פריט אחד" : `${count} פריטים`} · ₪{total.toFixed(2)}
            </div>
            <Link href="/cart">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full text-center bg-gradient-to-r from-brand to-brand-strong text-white font-bold py-2 rounded-lg"
              >
                לצפייה בסל
              </motion.div>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
