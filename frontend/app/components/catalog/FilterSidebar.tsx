"use client";

import { X, SlidersHorizontal, ChevronDown } from "lucide-react";
import { Category } from "@/app/types";
import { useState } from "react";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (slug: string) => void;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  maxPrice: number;
}

export default function FilterSidebar({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  maxPrice,
}: FilterSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(["categories", "price"]);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const handleClearAll = () => {
    onCategoryChange("all");
    onPriceRangeChange([0, maxPrice]);
  };

  const activeFiltersCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < maxPrice ? 1 : 0);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 right-0 h-screen lg:h-auto w-80 lg:w-64 bg-surface rounded-none lg:rounded-3xl shadow-2xl lg:shadow-xl border-l lg:border border-line z-50 lg:z-0 overflow-y-auto transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-5 h-5 text-brand" />
              <h2 className="text-xl font-black text-ink">סינון</h2>
              {activeFiltersCount > 0 && (
                <span className="w-6 h-6 bg-gradient-to-r from-brand to-brand-strong text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </div>
            <button onClick={onClose} aria-label="סגירה" className="lg:hidden p-2 hover:bg-wash rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Clear All */}
          {activeFiltersCount > 0 && (
            <button
              onClick={handleClearAll}
              className="w-full mb-6 py-2 px-4 bg-gradient-to-r from-brand to-brand-strong text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
            >
              ניקוי כל הסינונים
            </button>
          )}

          {/* Categories */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("categories")}
              className="w-full flex items-center justify-between mb-3"
            >
              <span className="text-sm font-bold text-ink">קטגוריות</span>
              <ChevronDown
                className={`w-4 h-4 text-muted transition-transform duration-300 ${
                  expandedSections.includes("categories") ? "rotate-180" : ""
                }`}
              />
            </button>

            {expandedSections.includes("categories") && (
              <div className="space-y-1">
                <button
                  onClick={() => onCategoryChange("all")}
                  className={`w-full text-start px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    selectedCategory === "all"
                      ? "bg-brand/10 text-brand-strong"
                      : "text-muted hover:bg-wash"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>כל הקטגוריות</span>
                    <span className="text-xs">{categories.reduce((sum, c) => sum + (c._count?.products || 0), 0)}</span>
                  </div>
                </button>

                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => onCategoryChange(category.slug)}
                    className={`w-full text-start px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      selectedCategory === category.slug
                        ? "bg-brand/10 text-brand-strong"
                        : "text-muted hover:bg-wash"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{category.name}</span>
                      <span className="text-xs">{category._count?.products || 0}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("price")}
              className="w-full flex items-center justify-between mb-3"
            >
              <span className="text-sm font-bold text-ink">טווח מחירים</span>
              <ChevronDown
                className={`w-4 h-4 text-muted transition-transform duration-300 ${
                  expandedSections.includes("price") ? "rotate-180" : ""
                }`}
              />
            </button>

            {expandedSections.includes("price") && (
              <div className="px-4 py-3 bg-wash rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-brand">₪{priceRange[0]}</span>
                  <span className="text-xs text-muted">עד</span>
                  <span className="text-sm font-bold text-brand">₪{priceRange[1]}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={maxPrice}
                  value={priceRange[0]}
                  onChange={(e) => onPriceRangeChange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                  className="w-full accent-brand"
                />
                <input
                  type="range"
                  min="0"
                  max={maxPrice}
                  value={priceRange[1]}
                  onChange={(e) => onPriceRangeChange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                  className="w-full accent-sage mt-2"
                />
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
