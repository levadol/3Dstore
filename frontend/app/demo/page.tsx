"use client";

import ProductCardEnhanced from "@/app/components/catalog/ProductCardEnhanced";
import Header from "@/app/components/Header";
import { motion } from "framer-motion";

// Mock data to showcase animations
const mockProducts = [
  {
    id: 1,
    title: "Dragon Sculpture",
    slug: "dragon-sculpture",
    description: "Highly detailed dragon model perfect for tabletop gaming. Features intricate scales and dynamic pose.",
    priceILS: 89.99,
    categoryId: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    category: {
      id: 1,
      name: "Fantasy",
      slug: "fantasy",
    },
    images: [
      {
        id: 1,
        url: "https://images.unsplash.com/photo-1578632292335-df3abbb0d586?w=800&h=800&fit=crop",
        productId: 1,
      },
    ],
  },
  {
    id: 2,
    title: "Geometric Vase",
    slug: "geometric-vase",
    description: "Modern low-poly vase design. Print-ready with optimized geometry for minimal support material.",
    priceILS: 45.50,
    categoryId: 2,
    createdAt: "2026-01-01T00:00:00.000Z",
    category: {
      id: 2,
      name: "Home Decor",
      slug: "home-decor",
    },
    images: [
      {
        id: 2,
        url: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&h=800&fit=crop",
        productId: 2,
      },
    ],
  },
  {
    id: 3,
    title: "Miniature Castle",
    slug: "miniature-castle",
    description: "Detailed castle terrain piece for tabletop RPGs. Modular design allows for various configurations.",
    priceILS: 129.99,
    categoryId: 3,
    createdAt: "2026-01-01T00:00:00.000Z",
    category: {
      id: 3,
      name: "Miniatures",
      slug: "miniatures",
    },
    images: [
      {
        id: 3,
        url: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&h=800&fit=crop",
        productId: 3,
      },
    ],
  },
  {
    id: 4,
    title: "Abstract Sculpture",
    slug: "abstract-sculpture",
    description: "Contemporary art piece with flowing organic forms. Looks stunning in any material.",
    priceILS: 67.00,
    categoryId: 4,
    createdAt: "2026-01-01T00:00:00.000Z",
    category: {
      id: 4,
      name: "Art",
      slug: "art",
    },
    images: [
      {
        id: 4,
        url: "https://images.unsplash.com/photo-1634128221889-82ed6efebfc3?w=800&h=800&fit=crop",
        productId: 4,
      },
    ],
  },
  {
    id: 5,
    title: "Phone Stand",
    slug: "phone-stand",
    description: "Ergonomic phone stand with cable management. Adjustable angle for optimal viewing.",
    priceILS: 29.99,
    categoryId: 5,
    createdAt: "2026-01-01T00:00:00.000Z",
    category: {
      id: 5,
      name: "Functional",
      slug: "functional",
    },
    images: [
      {
        id: 5,
        url: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=800&fit=crop",
        productId: 5,
      },
    ],
  },
  {
    id: 6,
    title: "Planters Set",
    slug: "planters-set",
    description: "Set of 3 modern planters in different sizes. Perfect for succulents and small plants.",
    priceILS: 54.90,
    categoryId: 2,
    createdAt: "2026-01-01T00:00:00.000Z",
    category: {
      id: 2,
      name: "Home Decor",
      slug: "home-decor",
    },
    images: [
      {
        id: 6,
        url: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&h=800&fit=crop",
        productId: 6,
      },
    ],
  },
];

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D3D5D4] via-[#E8E9E8] to-[#D3D5D4]">
      <Header />

      <main className="pt-32 pb-20 px-6">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-block px-6 py-2 bg-gradient-to-r from-[#A2C5AC]/20 to-[#7F6A93]/20 rounded-full mb-6 backdrop-blur-sm border border-white/40"
          >
            <span className="text-sm font-semibold bg-gradient-to-r from-[#7F6A93] to-[#A2C5AC] bg-clip-text text-transparent">
              ✨ Enhanced Animations Demo
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-6xl font-bold text-[#2F3A3A] mb-6">
            Experience the Magic
          </h1>
          <p className="text-xl text-[#878E99] max-w-3xl mx-auto mb-8">
            Hover over the cards to see <span className="text-[#7F6A93] font-semibold">3D tilt effects</span>,{" "}
            <span className="text-[#A2C5AC] font-semibold">smooth animations</span>, and{" "}
            <span className="text-[#7F6A93] font-semibold">interactive micro-interactions</span>
          </p>

          <div className="flex flex-wrap justify-center gap-4 text-sm text-[#6D757F]">
            <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full backdrop-blur">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Framer Motion
            </div>
            <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full backdrop-blur">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              3D Parallax Tilt
            </div>
            <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full backdrop-blur">
              <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
              Spring Physics
            </div>
          </div>
        </motion.div>

        {/* Product Grid */}
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockProducts.map((product, index) => (
              <ProductCardEnhanced
                key={product.id}
                product={product}
                index={index}
                onAddToCart={() => {
                  console.log(`Added ${product.title} to cart!`);
                }}
              />
            ))}
          </div>
        </div>

        {/* Features Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto mt-24"
        >
          <h2 className="text-3xl font-bold text-[#2F3A3A] text-center mb-12">
            Animation Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "3D Tilt Effect",
                desc: "Cards respond to mouse movement with realistic 3D perspective",
                icon: "🎭",
              },
              {
                title: "Smooth Springs",
                desc: "Natural, physics-based animations that feel alive",
                icon: "🌊",
              },
              {
                title: "Micro-interactions",
                desc: "Every hover, click, and scroll is beautifully animated",
                icon: "✨",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-lg border border-white/60"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-bold text-[#2F3A3A] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#6D757F]">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
