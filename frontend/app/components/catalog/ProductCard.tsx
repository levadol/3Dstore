"use client";

import { motion, AnimatePresence, type Variants } from "framer-motion";
import Image from "next/image";
import { ShoppingCart, Heart, Eye, Star } from "lucide-react";
import { Product } from "@/app/types";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
  index: number;
  onAddToCart?: () => void;
}

export default function ProductCard({
  product,
  index,
  onAddToCart,
}: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const handleAddToCart = () => {
    setIsAdded(true);
    onAddToCart?.();
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  // Staggered animation
  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        delay: index * 0.1,
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ y: -8 }}
      className="group relative h-full"
    >
      {/* Soft glow on hover */}
      <motion.div
        className="absolute -inset-1 bg-gradient-to-r from-[#7F6A93]/30 via-[#A2C5AC]/30 to-[#7F6A93]/30 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-all duration-700"
      />

      <div className="relative h-full bg-white rounded-3xl overflow-hidden shadow-md group-hover:shadow-2xl transition-all duration-500 border border-gray-100">
        {/* Image Container */}
        <div className="relative aspect-square bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] overflow-hidden">
          <motion.div
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.4 }}
          >
            <Image
              src={product.images[0]?.url || "/placeholder.svg"}
              alt={product.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          </motion.div>

          {/* Overlay with quick actions */}
          <motion.div
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 flex items-end justify-center pb-6 gap-3"
          >
            {/* Quick View */}
            <motion.button
              initial={{ y: 20, opacity: 0 }}
              whileHover={{ scale: 1.1, y: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="w-12 h-12 bg-white/95 backdrop-blur rounded-full flex items-center justify-center shadow-xl hover:bg-white transition-colors"
            >
              <Eye className="w-5 h-5 text-[#7F6A93]" />
            </motion.button>

            {/* Add to Cart */}
            <motion.button
              initial={{ y: 20, opacity: 0 }}
              whileHover={{ scale: 1.1, y: 0, opacity: 1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.2, delay: 0.05 }}
              onClick={handleAddToCart}
              className="w-12 h-12 bg-gradient-to-r from-[#A2C5AC] to-[#7F6A93] rounded-full flex items-center justify-center shadow-xl relative overflow-hidden"
            >
              <AnimatePresence mode="wait">
                {isAdded ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    className="text-white text-xl"
                  >
                    ✓
                  </motion.div>
                ) : (
                  <motion.div
                    key="cart"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <ShoppingCart className="w-5 h-5 text-white" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Ripple effect */}
              {isAdded && (
                <motion.div
                  initial={{ scale: 0, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  className="absolute inset-0 bg-white rounded-full"
                />
              )}
            </motion.button>
          </motion.div>

          {/* Badges */}
          <div className="absolute top-4 left-4 right-4 flex items-start justify-between z-10">
            {/* Category Badge */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white/95 backdrop-blur text-[#7F6A93] text-xs font-bold px-3 py-1.5 rounded-full shadow-lg"
            >
              {product.category.name}
            </motion.div>

            {/* Like Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleLike}
              className="w-10 h-10 bg-white/95 backdrop-blur rounded-full flex items-center justify-center shadow-lg"
            >
              <motion.div
                animate={isLiked ? { scale: [1, 1.3, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <Heart
                  className={[
                    "w-5 h-5 transition-colors",
                    isLiked
                      ? "fill-red-500 text-red-500"
                      : "text-[#6c757d]",
                  ].join(" ")}
                />
              </motion.div>
            </motion.button>
          </div>

          {/* Sale Badge */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="absolute bottom-4 right-4 bg-gradient-to-r from-[#7F6A93] to-[#A2C5AC] text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg"
          >
            NEW
          </motion.div>

          {/* Rating */}
          <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-lg">
            <Star className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
            <span className="text-sm font-bold text-[#2F3A3A]">4.8</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Title */}
          <motion.h3
            whileHover={{ x: 4 }}
            className="text-lg font-bold text-[#2F3A3A] mb-2 group-hover:text-[#7F6A93] transition-colors cursor-pointer"
          >
            {product.title}
          </motion.h3>

          {/* Description */}
          <p className="text-sm text-[#6c757d] mb-4 line-clamp-2">
            {product.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            <motion.span
              whileHover={{ scale: 1.05 }}
              className="text-xs bg-gradient-to-r from-[#e3f2e8] to-[#d4e9dd] text-[#2d6a4f] font-medium px-3 py-1 rounded-full"
            >
              ✓ Print Ready
            </motion.span>
            <motion.span
              whileHover={{ scale: 1.05 }}
              className="text-xs bg-gradient-to-r from-[#e8dff5] to-[#d8c9ea] text-[#6a4c93] font-medium px-3 py-1 rounded-full"
            >
              ✓ High Detail
            </motion.span>
          </div>

          {/* Price and CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div>
              <div className="text-xs text-[#6c757d] mb-1">Price</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-[#2F3A3A]">
                  ₪{Math.floor(product.priceILS)}
                </span>
                <span className="text-sm font-semibold text-[#6c757d]">
                  .{String(product.priceILS.toFixed(2)).split(".")[1]}
                </span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className="relative overflow-hidden bg-gradient-to-r from-[#A2C5AC] to-[#7F6A93] text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
            >
              <motion.span
                animate={isAdded ? { y: -30, opacity: 0 } : { y: 0, opacity: 1 }}
                className="block"
              >
                Add
              </motion.span>
              <motion.span
                initial={{ y: 30, opacity: 0 }}
                animate={isAdded ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                ✓
              </motion.span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
