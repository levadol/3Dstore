"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Box, Camera, Maximize2, ShoppingCart, Check, ChevronLeft, ArrowRight, Star } from "lucide-react";
import dynamic from "next/dynamic";
import Header from "@/app/components/Header";
import { getProduct } from "@/app/lib/api";
import { useCart } from "@/app/lib/cart";
import { Product } from "@/app/types";

const ModelViewerModal = dynamic(
  () => import("@/app/components/ModelViewerModal"),
  { ssr: false }
);

const ARModelViewer = dynamic(
  () => import("@/app/components/ARModelViewer"),
  { ssr: false }
);

type GalleryTab = "photo" | "3d";

// Common 3D-printing filament colors. Shown as swatches on the product page;
// selecting one recolors the GLB in the fullscreen 3D viewer.
const FILAMENT_COLORS: { name: string; hex: string }[] = [
  { name: "לבן טבעי", hex: "#F2F2F2" },
  { name: "שחור", hex: "#1A1A1A" },
  { name: "גרפיט", hex: "#4A4A4A" },
  { name: "אדום", hex: "#C8342F" },
  { name: "כתום", hex: "#E57B2F" },
  { name: "צהוב חמנייה", hex: "#F2C53F" },
  { name: "ירוק יער", hex: "#3C7A4E" },
  { name: "כחול אוקיינוס", hex: "#2E6FDA" },
  { name: "סגול", hex: "#7F6A93" },
  { name: "מנטה", hex: "#A2C5AC" },
];

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [tab, setTab] = useState<GalleryTab>("photo");
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    getProduct(slug)
      .then((p) => setProduct(p))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAdd = () => {
    if (!product) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <Shell>
        <div className="flex justify-center py-32">
          <div className="w-10 h-10 border-4 border-brand/30 border-t-brand rounded-full animate-spin" />
        </div>
      </Shell>
    );
  }

  if (error || !product) {
    return (
      <Shell>
        <div className="text-center py-32">
          <p className="text-2xl font-bold text-ink mb-2">המוצר לא נמצא</p>
          <p className="text-ink-soft mb-6">המוצר הזה לא קיים או שאינו זמין כרגע</p>
          <Link href="/catalog" className="inline-flex items-center gap-2 bg-brand text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-strong transition">
            <ArrowRight className="w-4 h-4" /> חזרה לקטלוג
          </Link>
        </div>
      </Shell>
    );
  }

  const images = product.images.length > 0 ? product.images : null;

  return (
    <Shell>
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-sm text-ink-soft mb-6 flex-wrap">
        <Link href="/" className="hover:text-ink transition-colors">בית</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href="/catalog" className="hover:text-ink transition-colors">קטלוג</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-ink font-medium">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
        {/* Gallery */}
        <div>
          {product.modelUrl && (
            <div role="tablist" aria-label="מדיה של המוצר" className="inline-flex gap-1 p-1 mb-3 rounded-xl bg-surface border border-line">
              {([
                ["photo", "תמונה", Camera],
                ["3d", "תלת-ממד / AR", Box],
              ] as const).map(([key, label, Icon]) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    tab === key ? "bg-brand text-white" : "text-ink-soft hover:bg-wash"
                  }`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          )}

          <div className="relative aspect-square rounded-3xl overflow-hidden bg-surface border border-line shadow-sm ring-1 ring-black/5">
            {tab === "3d" && product.modelUrl ? (
              <>
                <ARModelViewer
                  src={product.modelUrl}
                  title={product.title}
                  poster={images?.[0]?.url}
                  color={color}
                />
                <button
                  onClick={() => setIsModelOpen(true)}
                  aria-label="פתיחת מציג התלת-ממד במסך מלא"
                  className="absolute top-4 end-4 p-2.5 rounded-xl bg-white/90 text-ink shadow hover:bg-surface transition"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Image
                src={images ? images[activeImage].url : "/placeholder.svg"}
                alt={product.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            )}
          </div>

          {images && images.length > 1 && (
            <div className="flex gap-3 mt-4 flex-wrap">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => { setActiveImage(i); setTab("photo"); }}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    i === activeImage ? "border-brand" : "border-line hover:border-sage"
                  }`}
                >
                  <Image src={img.url} alt={`${product.title} – תמונה ${i + 1}`} fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-brand-strong bg-brand/10 px-3 py-1.5 rounded-full mb-4">
            {product.category.name}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-ink mb-3">{product.title}</h1>

          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
              ))}
            </div>
            <span className="text-sm text-ink-soft">4.8 · נבדק בהדפסה</span>
          </div>

          <p className="text-ink-soft leading-relaxed mb-6">{product.description}</p>

          <div className="flex gap-2 mb-6">
            <span className="text-xs bg-sage-tint text-sage-ink font-medium px-3 py-1.5 rounded-full">✓ מוכן להדפסה</span>
            <span className="text-xs bg-brand-tint text-brand-strong font-medium px-3 py-1.5 rounded-full">✓ פירוט גבוה</span>
            {product.modelUrl && (
              <span className="text-xs bg-brand/10 text-brand-strong font-medium px-3 py-1.5 rounded-full">✓ תצוגת תלת-ממד</span>
            )}
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 ring-1 ring-black/5">
            <div className="flex items-baseline gap-2 mb-5">
              <span className="text-sm text-ink-soft">מחיר</span>
              <span className="text-3xl font-black text-ink">₪{product.priceILS.toFixed(2)}</span>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-medium text-ink-soft">כמות</span>
              <div dir="ltr" className="flex items-center border-2 border-line rounded-xl overflow-hidden">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="הפחתת כמות" className="px-3 py-2 text-ink-soft hover:bg-wash font-bold">−</button>
                <span className="px-4 py-2 font-bold text-ink min-w-[2.5rem] text-center">{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} aria-label="הגדלת כמות" className="px-3 py-2 text-ink-soft hover:bg-wash font-bold">+</button>
              </div>
            </div>

            {product.modelUrl && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium text-ink-soft">צבע הפילמנט</span>
                    <span className="text-xs text-muted">
                      {color
                        ? FILAMENT_COLORS.find((c) => c.hex === color)?.name ?? ""
                        : "ברירת מחדל"}
                    </span>
                  </div>
                  {color && (
                    <button
                      type="button"
                      onClick={() => setColor(null)}
                      className="text-xs font-medium text-muted hover:text-ink transition-colors"
                    >
                      איפוס
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {FILAMENT_COLORS.map((c) => {
                    const selected = color === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setColor(c.hex)}
                        aria-label={c.name}
                        aria-pressed={selected}
                        title={c.name}
                        className={`relative w-8 h-8 rounded-full transition-transform hover:scale-110 border ${
                          selected
                            ? "border-ink ring-2 ring-brand ring-offset-2"
                            : "border-line shadow-sm"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={handleAdd}
              className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-strong text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg transition"
            >
              {added ? (
                <><Check className="w-5 h-5" /> נוסף לסל</>
              ) : (
                <><ShoppingCart className="w-5 h-5" /> הוספה לסל</>
              )}
            </button>
            <Link href="/cart" className="block text-center text-sm font-semibold text-brand hover:text-brand-strong mt-3">
              מעבר לסל ←
            </Link>
          </div>
        </div>
      </div>

      {product.modelUrl && (
        <ModelViewerModal
          isOpen={isModelOpen}
          onClose={() => setIsModelOpen(false)}
          modelUrl={product.modelUrl}
          title={product.title}
          color={color}
        />
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Header />
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12 sm:pb-20"
      >
        {children}
      </motion.main>
    </div>
  );
}
