"use client";

import { Search, Sparkles } from "lucide-react";

interface HeroProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function Hero({ searchQuery, onSearchChange }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-strong via-brand to-brand-strong pt-24 pb-12 sm:pt-32 sm:pb-20 px-4 sm:px-6">
      <div className="relative max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur border border-white/30 text-white px-4 sm:px-6 py-2 rounded-full mb-5 sm:mb-8 shadow-xl">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs sm:text-sm font-bold">קולקציית תלת-ממד פרימיום</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white mb-4 sm:mb-6 drop-shadow-lg leading-tight">
          גלו מודלים מדהימים
          <br />
          בתלת-ממד
        </h1>

        <p className="text-white/90 text-base sm:text-lg md:text-xl mb-8 sm:mb-12">
          קובצי STL איכותיים, מוכנים למדפסת התלת-ממד שלכם
        </p>

        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center bg-surface rounded-2xl shadow-2xl overflow-hidden">
            <div className="ps-6 pe-4">
              <Search className="w-6 h-6 text-brand" />
            </div>
            <input
              type="text"
              placeholder="חיפוש מודלים בתלת-ממד..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="flex-1 px-4 py-5 text-lg text-ink placeholder:text-muted-soft focus:outline-none bg-transparent font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                aria-label="ניקוי החיפוש"
                className="me-4 w-8 h-8 flex items-center justify-center rounded-full bg-wash hover:bg-line text-muted transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
