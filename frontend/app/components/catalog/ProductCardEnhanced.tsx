"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ShoppingCart, Heart, Box, Star } from "lucide-react";
import { Product } from "@/app/types";
import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCart } from "@/app/lib/cart";

const ModelViewerModal = dynamic(
  () => import("@/app/components/ModelViewerModal"),
  { ssr: false }
);

interface ProductCardProps {
  product: Product;
  index: number;
  onAddToCart?: () => void;
}

export default function ProductCardEnhanced({
  product,
  index,
  onAddToCart,
}: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const { addItem } = useCart();

  const handleAddToCart = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    addItem(product);
    setIsAdded(true);
    onAddToCart?.();
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <>
      <div
        className="group relative h-full hover:-translate-y-1.5 transition-transform duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative h-full bg-surface rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 border border-line">

          {/* Image */}
          <div className="relative aspect-square bg-gradient-to-br from-wash to-line overflow-hidden">
            <Link href={`/products/${product.slug}`} className="absolute inset-0 z-0" aria-label={product.title}>
              <Image
                src={product.images[0]?.url || "/placeholder.svg"}
                alt={product.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </Link>

            {/* Hover overlay */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent transition-opacity duration-300 ${isHovered ? "opacity-100" : "opacity-0"}`} />

            {/* Hover buttons */}
            <div className={`absolute inset-0 flex items-end justify-center pb-5 gap-3 transition-opacity duration-300 z-10 pointer-events-none ${isHovered ? "opacity-100" : "opacity-0"}`} style={{ pointerEvents: isHovered ? "auto" : "none" }}>
              {/* 3D View */}
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (product.modelUrl) setIsModelOpen(true); }}
                title={product.modelUrl ? "צפייה במודל תלת-ממד" : "אין מודל תלת-ממד"}
                aria-label={product.modelUrl ? "צפייה במודל תלת-ממד" : "אין מודל תלת-ממד"}
                className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110 ${
                  product.modelUrl
                    ? "bg-gradient-to-r from-brand to-brand-strong"
                    : "bg-white/90"
                }`}
              >
                <Box className={`w-5 h-5 ${product.modelUrl ? "text-white" : "text-brand"}`} />
              </button>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                aria-label="הוספה לסל"
                className="w-12 h-12 bg-gradient-to-r from-brand to-brand-strong rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110"
              >
                <AnimatePresence mode="wait">
                  {isAdded ? (
                    <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-white font-bold">✓</motion.span>
                  ) : (
                    <motion.span key="cart" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <ShoppingCart className="w-5 h-5 text-white" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            {/* Top badges */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
              <span className="bg-white/95 backdrop-blur text-brand text-xs font-bold px-3 py-1.5 rounded-full shadow">
                {product.category.name}
              </span>
              <button
                onClick={() => setIsLiked(!isLiked)}
                aria-label="הוספה למועדפים"
                className="w-9 h-9 bg-white/95 backdrop-blur rounded-full flex items-center justify-center shadow"
              >
                <Heart className={`w-4 h-4 transition-colors ${isLiked ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
              </button>
            </div>

            {/* Bottom badges */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div className="flex items-center gap-1 bg-white/95 backdrop-blur px-2.5 py-1.5 rounded-full shadow">
                <Star className="w-3.5 h-3.5 fill-[#FFD700] text-[#FFD700]" />
                <span className="text-xs font-bold text-ink">4.8</span>
              </div>
              {product.modelUrl && (
                <span className="bg-gradient-to-r from-brand to-brand-strong text-white text-xs font-bold px-2.5 py-1.5 rounded-full shadow">
                  3D
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-base font-bold text-ink mb-1 group-hover:text-brand transition-colors line-clamp-1">
                {product.title}
              </h3>
            </Link>
            <p className="text-sm text-muted mb-3 line-clamp-2">{product.description}</p>

            <div className="flex gap-2 mb-4">
              <span className="text-xs bg-sage-tint text-sage-ink font-medium px-2.5 py-1 rounded-full">✓ מוכן להדפסה</span>
              <span className="text-xs bg-brand-tint text-brand-strong font-medium px-2.5 py-1 rounded-full">✓ פירוט גבוה</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-line">
              <div>
                <div className="text-xs text-muted mb-0.5">מחיר</div>
                <span className="text-xl font-black text-ink">₪{product.priceILS.toFixed(2)}</span>
              </div>
              <button
                onClick={(e) => handleAddToCart(e)}
                className="bg-gradient-to-r from-brand to-brand-strong text-white font-bold px-5 py-2.5 rounded-xl shadow hover:shadow-lg transition-shadow"
              >
                {isAdded ? "✓ נוסף" : "הוספה"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {product.modelUrl && (
        <ModelViewerModal
          isOpen={isModelOpen}
          onClose={() => setIsModelOpen(false)}
          modelUrl={product.modelUrl}
          title={product.title}
        />
      )}
    </>
  );
}
