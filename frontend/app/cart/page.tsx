"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, ShoppingBag, Check, ArrowRight } from "lucide-react";
import Header from "@/app/components/Header";
import { useCart } from "@/app/lib/cart";
import { placeOrder } from "@/app/lib/api";

export default function CartPage() {
  const { items, total, count, setQuantity, removeItem, clear } = useCart();
  const [form, setForm] = useState({ customerName: "", email: "", phone: "", note: "" });
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await placeOrder({
        customerName: form.customerName,
        email: form.email,
        phone: form.phone || undefined,
        note: form.note || undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      setOrderId(res.id);
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ההזמנה נכשלה, נסו שוב");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12 sm:pb-20">
        <h1 className="text-3xl md:text-4xl font-bold text-ink mb-8">סל הקניות</h1>

        {/* Order confirmation */}
        {orderId !== null ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface rounded-3xl border border-line ring-1 ring-black/5 p-12 text-center"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-sage-ink text-white flex items-center justify-center mb-5">
              <Check className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-ink mb-2">ההזמנה התקבלה!</h2>
            <p className="text-ink-soft mb-1">הזמנה מספר <span className="font-bold">#{orderId}</span> התקבלה בהצלחה.</p>
            <p className="text-ink-soft mb-8">ניצור איתכם קשר בקרוב בכתובת <span dir="ltr" className="font-medium">{form.email}</span>.</p>
            <Link href="/catalog" className="inline-flex items-center gap-2 bg-brand text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-strong transition">
              להמשך קנייה
            </Link>
          </motion.div>
        ) : count === 0 ? (
          <div className="bg-surface rounded-3xl border border-line ring-1 ring-black/5 p-16 text-center">
            <ShoppingBag className="w-14 h-14 mx-auto text-muted mb-4" />
            <h2 className="text-xl font-bold text-ink mb-2">הסל שלכם ריק</h2>
            <p className="text-ink-soft mb-6">עיינו במודלים שלנו והוסיפו משהו שאהבתם.</p>
            <Link href="/catalog" className="inline-flex items-center gap-2 bg-brand text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-strong transition">
              <ArrowRight className="w-4 h-4" /> לקטלוג
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex gap-3 sm:gap-4 bg-surface rounded-2xl border border-line ring-1 ring-black/5 p-3 sm:p-4"
                  >
                    <Link href={`/products/${item.slug}`} className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-wash shrink-0">
                      <Image src={item.imageUrl || "/placeholder.svg"} alt={item.title} fill className="object-cover" sizes="(max-width: 640px) 80px, 96px" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.slug}`} className="font-bold text-ink hover:text-brand transition-colors line-clamp-1">
                        {item.title}
                      </Link>
                      <p className="text-sm text-ink-soft mt-0.5">₪{item.priceILS.toFixed(2)} ליחידה</p>
                      <div className="flex items-center gap-3 mt-3">
                        <div dir="ltr" className="flex items-center border-2 border-line rounded-lg overflow-hidden">
                          <button onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="הפחתת כמות" className="px-2.5 py-1 text-ink-soft hover:bg-wash font-bold">−</button>
                          <span className="px-3 py-1 font-bold text-ink min-w-[2rem] text-center text-sm">{item.quantity}</span>
                          <button onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="הגדלת כמות" className="px-2.5 py-1 text-ink-soft hover:bg-wash font-bold">+</button>
                        </div>
                        <button onClick={() => removeItem(item.productId)} aria-label="הסרה מהסל" className="text-muted hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <p className="font-black text-ink">₪{(item.priceILS * item.quantity).toFixed(2)}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Checkout */}
            <div className="lg:col-span-1">
              <form onSubmit={handleSubmit} className="bg-surface rounded-2xl border border-line ring-1 ring-black/5 p-6 sticky top-24 space-y-4">
                <div className="flex items-center justify-between text-lg">
                  <span className="font-medium text-ink-soft">סה״כ</span>
                  <span className="font-black text-ink text-2xl">₪{total.toFixed(2)}</span>
                </div>
                <div className="border-t border-line pt-4 space-y-3">
                  <Field label="שם" value={form.customerName} onChange={(v) => setForm({ ...form, customerName: v })} required />
                  <Field label="אימייל" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
                  <Field label="טלפון (לא חובה)" type="tel" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-1.5">הערה (לא חובה)</label>
                    <textarea
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 rounded-lg border-2 border-line focus:border-brand focus:outline-none text-ink text-sm resize-none"
                    />
                  </div>
                </div>
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-3 py-2 rounded-lg">{error}</div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-brand hover:bg-brand-strong disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition"
                >
                  {submitting ? "שולחים את ההזמנה..." : "ביצוע הזמנה"}
                </button>
                <p className="text-xs text-muted text-center">הזמנה כאורח – אין צורך בחשבון</p>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        dir={type === "email" || type === "tel" ? "ltr" : undefined}
        className="w-full px-3 py-2 text-right rounded-lg border-2 border-line focus:border-brand focus:outline-none text-ink text-sm font-medium"
      />
    </div>
  );
}
