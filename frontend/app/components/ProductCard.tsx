"use client";

import { Product } from "../types";
import Image from "next/image";
import { ShoppingCart, Heart, Star } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="group relative h-full">
      {/* Soft gradient glow on hover */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#7F6A93]/30 via-[#A2C5AC]/30 to-[#7F6A93]/30 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-all duration-700" />

      <div className="relative h-full bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500">

        {/* Image Container */}
        <div className="relative aspect-square bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] overflow-hidden">
          <Image
            src={product.images[0]?.url || "/placeholder.svg"}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />

          {/* Favorite button top right */}
          <button className="absolute top-4 right-4 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110">
            <Heart className="w-5 h-5 text-[#7F6A93]" />
          </button>

          {/* Category badge */}
          <div className="absolute top-4 left-4 z-10">
            <span className="inline-block bg-white/95 backdrop-blur text-[#7F6A93] text-xs font-bold px-4 py-2 rounded-full shadow-lg">
              {product.category.name}
            </span>
          </div>

          {/* Rating badge */}
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-lg">
            <Star className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
            <span className="text-sm font-bold text-[#2F3A3A]">4.8</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <h3 className="text-lg font-bold text-[#2F3A3A] mb-2 group-hover:text-[#7F6A93] transition-colors">
            {product.title}
          </h3>

          <p className="text-sm text-[#6c757d] mb-4 line-clamp-2">
            {product.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs bg-gradient-to-r from-[#e3f2e8] to-[#d4e9dd] text-[#2d6a4f] font-medium px-3 py-1 rounded-full">
              ✓ Print Ready
            </span>
            <span className="text-xs bg-gradient-to-r from-[#e8dff5] to-[#d8c9ea] text-[#6a4c93] font-medium px-3 py-1 rounded-full">
              ✓ High Detail
            </span>
          </div>

          {/* Price and CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div>
              <div className="text-xs text-[#6c757d] mb-1">Price</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-[#2F3A3A]">₪{Math.floor(product.priceILS)}</span>
                <span className="text-sm font-semibold text-[#6c757d]">.{String(product.priceILS.toFixed(2)).split('.')[1]}</span>
              </div>
            </div>

            <button className="bg-gradient-to-r from-[#A2C5AC] to-[#8fb89f] hover:from-[#7F6A93] hover:to-[#6b5880] text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
