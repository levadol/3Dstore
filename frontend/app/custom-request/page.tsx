"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Upload, Check, X, FileBox } from "lucide-react";
import Header from "@/app/components/Header";
import { submitCustomRequest } from "@/app/lib/api";

export default function CustomRequestPage() {
  const [form, setForm] = useState({ customerName: "", email: "", phone: "", description: "" });
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitCustomRequest({
        customerName: form.customerName,
        email: form.email,
        phone: form.phone || undefined,
        description: form.description,
        file,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "השליחה נכשלה, נסו שוב");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12 sm:pb-20">
        <div className="text-center mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-brand font-bold">העיצוב שלכם</p>
          <h1 className="mt-3 text-3xl md:text-4xl font-bold text-ink">שלחו לנו את המודל שלכם</h1>
          <p className="mt-3 text-ink-soft">
            שלחו את קובץ התלת-ממד שלכם ונדפיס אותו בציוד מקצועי. הצעת מחיר תוך 24 שעות.
          </p>
        </div>

        {done ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface rounded-3xl border border-line ring-1 ring-black/5 p-12 text-center"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-sage-ink text-white flex items-center justify-center mb-5">
              <Check className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-ink mb-2">הבקשה נשלחה!</h2>
            <p className="text-ink-soft mb-8">
              קיבלנו את הבקשה שלכם ונשלח הצעת מחיר לכתובת <span dir="ltr" className="font-medium">{form.email}</span> תוך 24 שעות.
            </p>
            <Link href="/" className="inline-flex items-center gap-2 bg-brand text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-strong transition">
              חזרה לדף הבית
            </Link>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-surface rounded-3xl border border-line ring-1 ring-black/5 p-5 sm:p-8 space-y-5">
            <Field label="שם" value={form.customerName} onChange={(v) => setForm({ ...form, customerName: v })} required />
            <Field label="אימייל" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
            <Field label="טלפון (לא חובה)" type="tel" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-1.5">
                תארו את הפרויקט
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                required
                placeholder="חומר, גודל, כמות, גימור, לוח זמנים..."
                className="w-full px-4 py-3 rounded-xl border-2 border-line focus:border-brand focus:outline-none text-ink resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-1.5">
                קובץ תלת-ממד (לא חובה)
              </label>
              {file ? (
                <div className="flex items-center justify-between gap-3 px-4 py-3 bg-brand/5 border-2 border-brand/30 rounded-xl">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileBox className="w-4 h-4 text-brand shrink-0" />
                    <span className="text-sm font-medium text-ink truncate">{file.name}</span>
                    <span className="text-xs text-muted shrink-0">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                  <button type="button" onClick={() => setFile(null)} aria-label="הסרת הקובץ" className="text-muted hover:text-red-600 p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-brand/40 text-brand hover:bg-brand/5 hover:border-brand font-semibold px-4 py-3 transition">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm">בחירת קובץ</span>
                  <span className="text-xs text-muted font-normal ms-auto">glb, stl, obj, 3mf, step, zip – עד 100MB</span>
                  <input
                    type="file"
                    accept=".glb,.gltf,.stl,.obj,.3mf,.step,.stp,.zip"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setFile(f);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl">{error}</div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand hover:bg-brand-strong disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg transition"
            >
              {submitting ? "שולחים..." : "שליחת בקשה"}
            </button>
          </form>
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
        className="w-full px-4 py-3 text-right rounded-xl border-2 border-line focus:border-brand focus:outline-none text-ink font-medium"
      />
    </div>
  );
}
