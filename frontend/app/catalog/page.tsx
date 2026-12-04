"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { SlidersHorizontal, Grid3x3, LayoutList, ArrowUpDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Hero from "../components/catalog/Hero";
import FilterSidebar from "../components/catalog/FilterSidebar";
import ProductGrid from "../components/catalog/ProductGrid";
import ProductSkeleton from "../components/catalog/ProductSkeleton";
import BackToTop from "../components/catalog/BackToTop";
import CartIcon from "../components/catalog/CartIcon";
import { Product, Category, SortOption } from "../types";

export default function CatalogPage() {
  // Data state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);
  // Tracks whether the user manually touched the price slider —
  // if not, we keep auto-syncing the range to the real max price.
  const [priceTouched, setPriceTouched] = useState(false);

  // Highest product price, rounded up to a nice round number for the slider.
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 100;
    const highest = Math.max(...products.map((p) => p.priceILS));
    return Math.max(100, Math.ceil(highest / 50) * 50);
  }, [products]);

  // Keep the upper bound at maxPrice until the user changes it manually.
  useEffect(() => {
    if (!priceTouched) {
      setPriceRange([0, maxPrice]);
    }
  }, [maxPrice, priceTouched]);

  const handlePriceRangeChange = (range: [number, number]) => {
    setPriceTouched(true);
    setPriceRange(range);
  };

  // UI state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const pathname = usePathname();
  const { scrollY } = useScroll();
  const headerBg = useTransform(
    scrollY,
    [0, 100],
    ["rgba(244, 238, 230, 0.92)", "rgba(240, 232, 222, 0.97)"]
  );
  const headerShadow = useTransform(
    scrollY,
    [0, 100],
    ["0px 0px 0px rgba(0,0,0,0)", "0px 10px 30px rgba(43, 38, 34, 0.1)"]
  );

  const navLinks = [
    { href: "/", label: "בית" },
    { href: "/catalog", label: "קטלוג" },
  ];
  const isActive = (path: string) => pathname === path;

  // Fetch data
  useEffect(() => {
    async function fetchData() {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
            cache: "no-store",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, {
            cache: "no-store",
          }),
        ]);

        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();

        // Simulate loading for better UX
        setTimeout(() => {
          setProducts(productsData.data ?? productsData);
          setCategories(categoriesData);
          setLoading(false);
        }, 800);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category.slug === selectedCategory);
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Filter by price range
    result = result.filter(
      (p) => p.priceILS >= priceRange[0] && p.priceILS <= priceRange[1]
    );

    // Sort
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.priceILS - b.priceILS);
        break;
      case "price-high":
        result.sort((a, b) => b.priceILS - a.priceILS);
        break;
      case "name":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "newest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy, priceRange]);

  // Cart state is managed globally by CartProvider; the card adds to it directly.
  const handleAddToCart = () => {};

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "newest", label: "החדשים ביותר" },
    { value: "price-low", label: "מחיר: מהנמוך לגבוה" },
    { value: "price-high", label: "מחיר: מהגבוה לנמוך" },
    { value: "name", label: "שם (א-ת)" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-wash via-surface to-canvas">
      {/* Header — same style as main Header.tsx */}
      <motion.header
        style={{ backgroundColor: headerBg, boxShadow: headerShadow }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-white/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">

            {/* Left: Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <motion.div
                dir="ltr"
                whileHover={{ scale: 1.05, rotateY: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="text-xl sm:text-2xl font-extrabold tracking-tight whitespace-nowrap"
                style={{ transformStyle: "preserve-3d" }}
              >
                <motion.span
                  className="text-ink group-hover:text-brand transition-colors inline-block"
                  whileHover={{ rotateX: 5 }}
                >
                  printworks
                </motion.span>
                <motion.span
                  className="text-brand inline-block"
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  3d
                </motion.span>
              </motion.div>
            </Link>

            {/* Center: Desktop nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <motion.div
                    className="relative text-sm font-medium"
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <span className={isActive(link.href)
                      ? "text-ink"
                      : "text-muted hover:text-ink transition-colors"
                    }>
                      {link.label}
                    </span>
                    {isActive(link.href) && (
                      <motion.div
                        layoutId="activeNavCatalog"
                        className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-brand to-brand-strong"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </motion.div>
                </Link>
              ))}
              <motion.a
                href="/#how-it-works"
                className="text-sm font-medium text-muted hover:text-ink transition-colors whitespace-nowrap"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                איך זה עובד
              </motion.a>
            </nav>

            {/* Right: catalog controls + cart (desktop) */}
            <div className="flex items-center gap-3">
              {/* Filter toggle — desktop lg */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden hidden sm:flex p-2 rounded-lg text-muted hover:text-ink hover:bg-black/5 transition-colors"
                title="סינון"
              >
                <SlidersHorizontal className="w-5 h-5" />
              </motion.button>

              {/* Grid / List toggle */}
              <div className="hidden sm:flex items-center gap-1 bg-black/5 rounded-xl p-1">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode("grid")}
                  className={[
                    "p-2 rounded-lg transition-all",
                    viewMode === "grid"
                      ? "bg-surface shadow-sm text-brand"
                      : "text-muted hover:text-ink",
                  ].join(" ")}
                >
                  <Grid3x3 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode("list")}
                  className={[
                    "p-2 rounded-lg transition-all",
                    viewMode === "list"
                      ? "bg-surface shadow-sm text-brand"
                      : "text-muted hover:text-ink",
                  ].join(" ")}
                >
                  <LayoutList className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Cart */}
              <CartIcon />

              {/* Mobile burger */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsMobileMenuOpen((v) => !v)}
                className="md:hidden p-2 rounded-lg text-ink hover:bg-black/5 transition-colors"
                aria-label="פתיחת תפריט"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t border-white/30"
              style={{ backgroundColor: "rgba(240, 232, 222, 0.98)" }}
            >
              <nav className="flex flex-col px-4 py-3 gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={[
                      "px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                      isActive(link.href)
                        ? "text-ink bg-white/50"
                        : "text-muted hover:text-ink hover:bg-white/30",
                    ].join(" ")}
                  >
                    {link.label}
                  </Link>
                ))}
                <a
                  href="/#how-it-works"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-3 rounded-lg text-sm font-medium text-muted hover:text-ink hover:bg-white/30 transition-colors"
                >
                  איך זה עובד
                </a>
                <button
                  onClick={() => { setIsSidebarOpen(true); setIsMobileMenuOpen(false); }}
                  className="text-start px-3 py-3 rounded-lg text-sm font-medium text-muted hover:text-ink hover:bg-white/30 transition-colors flex items-center gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4" /> סינון
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Hero Section */}
      <Hero searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Mobile Sidebar — rendered outside the main flex row so its empty
          wrapper doesn't add gap-space that pushes the products column right. */}
      <div className="lg:hidden">
        <FilterSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          priceRange={priceRange}
          onPriceRangeChange={handlePriceRangeChange}
          maxPrice={maxPrice}
        />
      </div>

      {/* Main Content */}
      <main className="max-w-[1920px] mx-auto px-4 sm:px-6 py-6 sm:py-12">
        <div className="flex gap-6 lg:gap-8">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-24">
              <FilterSidebar
                isOpen={true}
                onClose={() => {}}
                categories={categories}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                priceRange={priceRange}
                onPriceRangeChange={handlePriceRangeChange}
                maxPrice={maxPrice}
              />
            </div>
          </div>

          {/* Products */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between mb-5 sm:mb-8 bg-surface rounded-2xl p-3 sm:p-4 shadow-md"
            >
              <div className="text-sm text-muted">
                {filteredProducts.length === 1 ? (
                  "נמצא מודל אחד"
                ) : (
                  <>
                    נמצאו{" "}
                    <span className="font-bold text-ink">{filteredProducts.length}</span>{" "}
                    מודלים
                  </>
                )}
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowSortMenu(!showSortMenu)}
                  className="flex items-center gap-2 px-4 py-2 bg-wash rounded-xl font-medium text-ink hover:bg-line transition-colors"
                >
                  <ArrowUpDown className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {sortOptions.find((opt) => opt.value === sortBy)?.label}
                  </span>
                </motion.button>

                <AnimatePresence>
                  {showSortMenu && (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowSortMenu(false)}
                        className="fixed inset-0 z-10"
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className="absolute end-0 top-full mt-2 w-56 bg-surface rounded-2xl shadow-2xl border border-line p-2 z-20"
                      >
                        {sortOptions.map((option) => (
                          <motion.button
                            key={option.value}
                            whileHover={{ x: -4 }}
                            onClick={() => {
                              setSortBy(option.value);
                              setShowSortMenu(false);
                            }}
                            className={[
                              "w-full text-start px-4 py-3 rounded-xl font-medium transition-all",
                              sortBy === option.value
                                ? "bg-gradient-to-r from-brand/10 to-brand/20 text-brand"
                                : "text-muted hover:bg-wash",
                            ].join(" ")}
                          >
                            {option.label}
                          </motion.button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Products Grid */}
            <div
              className={[
                "grid gap-4 sm:gap-6 lg:gap-8",
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1",
              ].join(" ")}
            >
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <ProductSkeleton key={i} index={i} />
                ))
              ) : (
                <ProductGrid
                  products={filteredProducts}
                  onAddToCart={handleAddToCart}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Back to Top */}
      <BackToTop />
    </div>
  );
}
