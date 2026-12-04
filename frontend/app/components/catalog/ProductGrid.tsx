"use client";

import { motion } from "framer-motion";
import ProductCard from "./ProductCardEnhanced";
import { Product } from "@/app/types";

interface ProductGridProps {
  products: Product[];
  onAddToCart?: () => void;
}

export default function ProductGrid({
  products,
  onAddToCart,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="col-span-full text-center py-20 bg-surface rounded-3xl shadow-xl"
      >
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="text-8xl mb-6"
        >
          🔍
        </motion.div>
        <h3 className="text-3xl font-black text-ink mb-3">
          לא נמצאו מודלים
        </h3>
        <p className="text-muted text-lg">
          נסו לשנות את הסינון או את מילות החיפוש
        </p>
      </motion.div>
    );
  }

  return (
    <>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          onAddToCart={onAddToCart}
        />
      ))}
    </>
  );
}
