"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  useEffect(() => {
    const handleScroll = () => {};
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { href: "/", label: "בית" },
    { href: "/catalog", label: "קטלוג" },
  ];

  return (
    <motion.header
      style={{ backgroundColor: headerBg, boxShadow: headerShadow }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-white/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        {/* 3-column layout: logo | nav (center) | cta */}
        <div className="grid grid-cols-[auto_1fr_auto] md:grid-cols-3 items-center gap-4">

          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2 group justify-self-start">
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
          <nav className="hidden md:flex items-center gap-8 justify-self-center">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <motion.div
                  className="relative text-sm font-medium"
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <span className={
                    isActive(link.href)
                      ? "text-ink"
                      : "text-muted hover:text-ink transition-colors"
                  }>
                    {link.label}
                  </span>
                  {isActive(link.href) && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-brand to-brand-strong"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.div>
              </Link>
            ))}
            <motion.a
              href="#how-it-works"
              className="text-sm font-medium text-muted hover:text-ink transition-colors whitespace-nowrap"
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              איך זה עובד
            </motion.a>
          </nav>

          {/* Right: Browse Models (desktop) + Burger (mobile) */}
          <div className="flex items-center gap-3 justify-self-end">
            {/* Desktop CTA */}
            <Link href="/catalog" className="hidden md:block">
              <motion.div
                whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(90, 109, 78, 0.35)" }}
                whileTap={{ scale: 0.98 }}
                className="relative overflow-hidden bg-sage-strong text-white font-semibold px-6 py-2 rounded-lg shadow-sm whitespace-nowrap"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.5 }}
                />
                <span className="relative z-10">לקטלוג המודלים</span>
              </motion.div>
            </Link>

            {/* Mobile CTA */}
            <Link href="/catalog" className="md:hidden">
              <motion.div
                whileTap={{ scale: 0.97 }}
                className="bg-sage-strong text-white font-semibold px-4 py-2 rounded-lg text-sm whitespace-nowrap"
              >
                לקטלוג
              </motion.div>
            </Link>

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
                href="#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-3 rounded-lg text-sm font-medium text-muted hover:text-ink hover:bg-white/30 transition-colors"
              >
                איך זה עובד
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
