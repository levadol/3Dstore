"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Trash2, Pencil, Box, ImageIcon, Upload,
  LogOut, Package, Tags, X, AlertCircle, Check,
  ShoppingBag, Inbox, Download
} from "lucide-react";
import {
  verifyToken, clearToken,
  listProducts, createProductWithFiles, updateProduct, deleteProduct,
  uploadProductImage, deleteImage, uploadProductModel, deleteProductModel,
  listCategories, createCategory, deleteCategory,
  listOrders, updateOrderStatus, listCustomRequests, updateCustomRequestStatus,
  ApiProduct, ApiCategory, ApiOrder, OrderStatus,
  ApiCustomRequest, CustomRequestStatus,
} from "@/app/lib/admin-api";

type Tab = "products" | "categories" | "orders" | "requests";
type Toast = { type: "success" | "error"; message: string };

export default function AdminPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [requests, setRequests] = useState<ApiCustomRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<Toast | null>(null);
  const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);

  // Auth check
  useEffect(() => {
    verifyToken().then((valid) => {
      if (!valid) router.replace("/admin/login");
      else setAuthed(true);
    });
  }, [router]);

  const showToast = (t: Toast) => {
    setToast(t);
    setTimeout(() => setToast(null), 3500);
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c, o, r] = await Promise.all([
        listProducts(),
        listCategories(),
        listOrders(),
        listCustomRequests(),
      ]);
      setProducts(p.data);
      setCategories(c);
      setOrders(o);
      setRequests(r);
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Failed to load" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) refresh();
  }, [authed, refresh]);

  const handleLogout = () => {
    clearToken();
    router.replace("/admin/login");
  };

  const handleDeleteProduct = async (slug: string) => {
    if (!confirm(`Delete product "${slug}" and all its files? This is irreversible.`)) return;
    try {
      await deleteProduct(slug);
      showToast({ type: "success", message: `Product "${slug}" deleted` });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Delete failed" });
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await deleteCategory(id);
      showToast({ type: "success", message: `Category "${name}" deleted` });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Delete failed" });
    }
  };

  const handleUploadModel = async (slug: string, file: File) => {
    try {
      await uploadProductModel(slug, file);
      showToast({ type: "success", message: "Model uploaded" });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Upload failed" });
    }
  };

  const handleDeleteModel = async (slug: string) => {
    if (!confirm(`Remove 3D model from "${slug}"?`)) return;
    try {
      await deleteProductModel(slug);
      showToast({ type: "success", message: "Model deleted" });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Delete failed" });
    }
  };

  const handleUploadImage = async (slug: string, file: File) => {
    try {
      await uploadProductImage(slug, file);
      showToast({ type: "success", message: "Image uploaded" });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Upload failed" });
    }
  };

  const handleDeleteImage = async (id: number) => {
    if (!confirm("Delete this image?")) return;
    try {
      await deleteImage(id);
      showToast({ type: "success", message: "Image deleted" });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Delete failed" });
    }
  };

  const handleOrderStatus = async (id: number, status: OrderStatus) => {
    try {
      await updateOrderStatus(id, status);
      showToast({ type: "success", message: `Order #${id} → ${status}` });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Update failed" });
    }
  };

  const handleRequestStatus = async (id: number, status: CustomRequestStatus) => {
    try {
      await updateCustomRequestStatus(id, status);
      showToast({ type: "success", message: `Request #${id} → ${status}` });
      refresh();
    } catch (err) {
      showToast({ type: "error", message: err instanceof Error ? err.message : "Update failed" });
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-wash via-canvas to-canvas-deep">
        <div className="w-10 h-10 border-4 border-brand/30 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-wash via-canvas to-canvas-deep">
      {/* Header */}
      <header className="bg-surface border-b border-line shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center font-bold shadow-md">
              A
            </div>
            <div>
              <h1 className="text-xl font-bold text-ink">Admin Panel</h1>
              <p className="text-xs text-ink-soft">PrintWorks3D</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-sm font-medium text-ink-soft hover:text-ink transition-colors"
            >
              ← Back to site
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="flex gap-2 bg-surface p-1.5 rounded-xl shadow-sm border border-line w-fit">
          <TabButton active={tab === "products"} onClick={() => setTab("products")} icon={<Package className="w-4 h-4" />} label="Products" count={products.length} />
          <TabButton active={tab === "categories"} onClick={() => setTab("categories")} icon={<Tags className="w-4 h-4" />} label="Categories" count={categories.length} />
          <TabButton active={tab === "orders"} onClick={() => setTab("orders")} icon={<ShoppingBag className="w-4 h-4" />} label="Orders" count={orders.length} badge={orders.filter((o) => o.status === "NEW").length} />
          <TabButton active={tab === "requests"} onClick={() => setTab("requests")} icon={<Inbox className="w-4 h-4" />} label="Requests" count={requests.length} badge={requests.filter((r) => r.status === "NEW").length} />
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-brand/30 border-t-brand rounded-full animate-spin" />
          </div>
        ) : tab === "products" ? (
          <ProductsTab
            products={products}
            categories={categories}
            onAdd={() => setCreatingProduct(true)}
            onEdit={(p) => setEditingProduct(p)}
            onDelete={handleDeleteProduct}
            onUploadModel={handleUploadModel}
            onDeleteModel={handleDeleteModel}
            onUploadImage={handleUploadImage}
            onDeleteImage={handleDeleteImage}
          />
        ) : tab === "categories" ? (
          <CategoriesTab
            categories={categories}
            onAdd={() => setCreatingCategory(true)}
            onDelete={handleDeleteCategory}
          />
        ) : tab === "orders" ? (
          <OrdersTab orders={orders} onStatus={handleOrderStatus} />
        ) : (
          <RequestsTab requests={requests} onStatus={handleRequestStatus} />
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {(creatingProduct || editingProduct) && (
          <ProductFormModal
            categories={categories}
            product={editingProduct}
            onClose={() => { setCreatingProduct(false); setEditingProduct(null); }}
            onSaved={(msg) => {
              setCreatingProduct(false);
              setEditingProduct(null);
              showToast({ type: "success", message: msg });
              refresh();
            }}
            onError={(msg) => showToast({ type: "error", message: msg })}
          />
        )}
        {creatingCategory && (
          <CategoryFormModal
            onClose={() => setCreatingCategory(false)}
            onSaved={(msg) => {
              setCreatingCategory(false);
              showToast({ type: "success", message: msg });
              refresh();
            }}
            onError={(msg) => showToast({ type: "error", message: msg })}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className={`fixed bottom-6 right-6 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl text-white font-semibold ${
              toast.type === "success" ? "bg-sage-ink" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Components ────────────────────────────────────────────────

function TabButton({ active, onClick, icon, label, count, badge }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; count: number; badge?: number; }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
        active
          ? "bg-brand text-white shadow-sm"
          : "text-ink-soft hover:bg-wash"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
      <span className={`text-xs px-1.5 py-0.5 rounded ${active ? "bg-white/20" : "bg-line"}`}>{count}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[1.1rem] h-[1.1rem] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );
}

const ORDER_STATUSES: OrderStatus[] = ["NEW", "PROCESSING", "COMPLETED", "CANCELLED"];
const REQUEST_STATUSES: CustomRequestStatus[] = ["NEW", "QUOTED", "COMPLETED", "CANCELLED"];

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-amber-100 text-amber-700",
  QUOTED: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-line text-gray-600",
};

function OrdersTab({ orders, onStatus }: { orders: ApiOrder[]; onStatus: (id: number, s: OrderStatus) => void; }) {
  if (orders.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-line p-12 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-muted mb-3" />
        <h3 className="font-bold text-ink mb-1">No orders yet</h3>
        <p className="text-sm text-ink-soft">Orders placed by customers will appear here.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-ink">Orders</h2>
      {orders.map((o) => (
        <div key={o.id} className="bg-surface rounded-2xl border border-line ring-1 ring-black/5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">Order #{o.id}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_STYLES[o.status]}`}>{o.status}</span>
              </div>
              <p className="text-sm text-ink-soft mt-1">
                {o.customerName} · {o.email}{o.phone ? ` · ${o.phone}` : ""}
              </p>
              <p className="text-xs text-muted mt-0.5">{new Date(o.createdAt).toLocaleString()}</p>
              {o.note && <p className="text-sm text-ink-soft mt-2 italic">“{o.note}”</p>}
            </div>
            <div className="text-right">
              <p className="text-xl font-black text-ink">₪{o.totalILS.toFixed(2)}</p>
              <select
                value={o.status}
                onChange={(e) => onStatus(o.id, e.target.value as OrderStatus)}
                className="mt-2 text-sm border-2 border-line rounded-lg px-2 py-1 bg-surface font-medium text-ink focus:border-brand focus:outline-none"
              >
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="border-t border-line pt-3 space-y-1">
            {o.items.map((it) => (
              <div key={it.id} className="flex justify-between text-sm text-ink-soft">
                <span>{it.titleAtBuy} × {it.quantity}</span>
                <span className="font-medium">₪{(it.priceAtBuy * it.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RequestsTab({ requests, onStatus }: { requests: ApiCustomRequest[]; onStatus: (id: number, s: CustomRequestStatus) => void; }) {
  if (requests.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-line p-12 text-center">
        <Inbox className="w-12 h-12 mx-auto text-muted mb-3" />
        <h3 className="font-bold text-ink mb-1">No custom requests</h3>
        <p className="text-sm text-ink-soft">“Send us your model” submissions will appear here.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-ink">Custom Requests</h2>
      {requests.map((r) => (
        <div key={r.id} className="bg-surface rounded-2xl border border-line ring-1 ring-black/5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">Request #{r.id}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_STYLES[r.status]}`}>{r.status}</span>
              </div>
              <p className="text-sm text-ink-soft mt-1">
                {r.customerName} · {r.email}{r.phone ? ` · ${r.phone}` : ""}
              </p>
              <p className="text-xs text-muted mt-0.5">{new Date(r.createdAt).toLocaleString()}</p>
              <p className="text-sm text-ink-soft mt-2 whitespace-pre-wrap">{r.description}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <select
                value={r.status}
                onChange={(e) => onStatus(r.id, e.target.value as CustomRequestStatus)}
                className="text-sm border-2 border-line rounded-lg px-2 py-1 bg-surface font-medium text-ink focus:border-brand focus:outline-none"
              >
                {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {r.fileUrl && (
                <a
                  href={r.fileUrl}
                  download
                  className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong"
                >
                  <Download className="w-4 h-4" /> File
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsTab({
  products, categories, onAdd, onEdit, onDelete,
  onUploadModel, onDeleteModel, onUploadImage, onDeleteImage
}: {
  products: ApiProduct[];
  categories: ApiCategory[];
  onAdd: () => void;
  onEdit: (p: ApiProduct) => void;
  onDelete: (slug: string) => void;
  onUploadModel: (slug: string, file: File) => void;
  onDeleteModel: (slug: string) => void;
  onUploadImage: (slug: string, file: File) => void;
  onDeleteImage: (id: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-ink">Products</h2>
        <button
          onClick={onAdd}
          disabled={categories.length === 0}
          title={categories.length === 0 ? "Create at least one category first" : ""}
          className="flex items-center gap-2 bg-brand hover:bg-brand-strong disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line p-12 text-center">
          <Package className="w-12 h-12 mx-auto text-muted mb-3" />
          <h3 className="font-bold text-ink mb-1">No products yet</h3>
          <p className="text-sm text-ink-soft">Click "Add Product" to create your first one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {products.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              onEdit={() => onEdit(p)}
              onDelete={() => onDelete(p.slug)}
              onUploadModel={(file) => onUploadModel(p.slug, file)}
              onDeleteModel={() => onDeleteModel(p.slug)}
              onUploadImage={(file) => onUploadImage(p.slug, file)}
              onDeleteImage={onDeleteImage}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductRow({
  product, onEdit, onDelete,
  onUploadModel, onDeleteModel, onUploadImage, onDeleteImage,
}: {
  product: ApiProduct;
  onEdit: () => void;
  onDelete: () => void;
  onUploadModel: (file: File) => void;
  onDeleteModel: () => void;
  onUploadImage: (file: File) => void;
  onDeleteImage: (id: number) => void;
}) {
  return (
    <div className="bg-surface rounded-2xl border border-line p-5 shadow-sm ring-1 ring-black/5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-ink truncate">{product.title}</h3>
          <p className="text-xs text-muted font-mono mt-0.5">slug: {product.slug}</p>
          <p className="text-sm text-ink-soft mt-1 line-clamp-2">{product.description}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs font-bold text-brand-strong bg-brand/10 px-2 py-0.5 rounded">{product.category.name}</span>
            <span className="text-sm font-black text-ink">₪{product.priceILS.toFixed(2)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <button onClick={onEdit} className="p-2 rounded-lg hover:bg-wash text-ink-soft hover:text-ink transition-colors" title="Edit">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={onDelete} className="p-2 rounded-lg hover:bg-red-50 text-ink-soft hover:text-red-600 transition-colors" title="Delete">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Model section */}
      <div className="border-t border-line pt-3 mt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-soft">
            <Box className="w-3.5 h-3.5" /> 3D Model
          </div>
          {product.modelUrl ? (
            <button onClick={onDeleteModel} className="text-xs font-semibold text-red-600 hover:text-red-700">
              Remove
            </button>
          ) : null}
        </div>
        {product.modelUrl ? (
          <p className="text-xs font-mono text-brand bg-brand/5 px-3 py-2 rounded-lg truncate">{product.modelUrl}</p>
        ) : (
          <FileUploadButton accept=".glb,.gltf" onFile={onUploadModel} label="Upload .glb" />
        )}
      </div>

      {/* Images section */}
      <div className="border-t border-line pt-3 mt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-soft">
            <ImageIcon className="w-3.5 h-3.5" /> Images ({product.images.length})
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.images.map((img) => (
            <div key={img.id} className="relative group">
              <img src={img.url} alt="" className="w-16 h-16 object-cover rounded-lg border border-line" />
              <button
                onClick={() => onDeleteImage(img.id)}
                className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <FileUploadButton accept="image/*" onFile={onUploadImage} label="+ Image" compact />
        </div>
      </div>
    </div>
  );
}

function FileUploadButton({ accept, onFile, label, compact }: { accept: string; onFile: (file: File) => void; label: string; compact?: boolean; }) {
  return (
    <label className={`inline-flex items-center justify-center gap-1.5 cursor-pointer rounded-lg border-2 border-dashed border-brand/40 text-brand hover:bg-brand/5 hover:border-brand font-semibold transition ${
      compact ? "w-16 h-16 text-xs" : "w-full px-3 py-2 text-sm"
    }`}>
      {!compact && <Upload className="w-4 h-4" />}
      <span>{label}</span>
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function CategoriesTab({ categories, onAdd, onDelete }: {
  categories: ApiCategory[];
  onAdd: () => void;
  onDelete: (id: number, name: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-ink">Categories</h2>
        <button onClick={onAdd} className="flex items-center gap-2 bg-brand hover:bg-brand-strong text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>
      {categories.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line p-12 text-center">
          <Tags className="w-12 h-12 mx-auto text-muted mb-3" />
          <h3 className="font-bold text-ink mb-1">No categories</h3>
          <p className="text-sm text-ink-soft">Create at least one to start adding products.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((c) => (
            <div key={c.id} className="bg-surface rounded-xl border border-line p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="font-bold text-ink">{c.name}</p>
                <p className="text-xs text-muted font-mono">{c.slug}</p>
                {c._count && <p className="text-xs text-ink-soft mt-1">{c._count.products} product(s)</p>}
              </div>
              <button onClick={() => onDelete(c.id, c.name)} disabled={(c._count?.products ?? 0) > 0} title={(c._count?.products ?? 0) > 0 ? "Has products" : ""} className="p-2 rounded-lg hover:bg-red-50 text-ink-soft hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductFormModal({ product, categories, onClose, onSaved, onError }: {
  product: ApiProduct | null;
  categories: ApiCategory[];
  onClose: () => void;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const isEdit = !!product;
  const [form, setForm] = useState({
    title: product?.title ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    priceILS: product?.priceILS?.toString() ?? "",
    categoryId: product?.categoryId?.toString() ?? (categories[0]?.id.toString() ?? ""),
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        title: form.title,
        description: form.description,
        priceILS: parseFloat(form.priceILS),
        categoryId: parseInt(form.categoryId, 10),
      };
      if (isEdit) {
        setStep("Updating product...");
        await updateProduct(product!.slug, data);
        onSaved("Product updated");
      } else {
        // Atomic create: single multipart request.
        // If any step fails on the server, nothing is persisted.
        const stepMsg =
          imageFile && modelFile
            ? "Creating product, uploading image and model..."
            : imageFile
              ? "Creating product and uploading image..."
              : modelFile
                ? "Creating product and uploading model..."
                : "Creating product...";
        setStep(stepMsg);
        await createProductWithFiles({ ...data, slug: form.slug }, imageFile, modelFile);

        const parts = ["Product created"];
        if (imageFile) parts.push("image uploaded");
        if (modelFile) parts.push("model uploaded");
        onSaved(parts.join(", "));
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
      setStep("");
    }
  };

  return (
    <ModalShell onClose={onClose} title={isEdit ? `Edit: ${product!.title}` : "Add Product"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
        {!isEdit && (
          <Field label="Slug (URL identifier, lowercase, hyphens)" value={form.slug} onChange={(v) => setForm({ ...form, slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} required />
        )}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-2">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border-2 border-line focus:border-brand focus:outline-none text-ink resize-none"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price (ILS)" type="number" value={form.priceILS} onChange={(v) => setForm({ ...form, priceILS: v })} required step="0.01" />
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-2">Category</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-line focus:border-brand focus:outline-none text-ink font-medium bg-surface"
            >
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {/* Cover image + Model — only on create */}
        {!isEdit && (
          <div className="pt-2 border-t border-line space-y-3">
            <FilePickerField
              label="Cover Image (optional)"
              accept="image/*"
              file={imageFile}
              onPick={setImageFile}
              icon="image"
              hint="JPG, PNG, WEBP — up to 20MB"
            />
            <FilePickerField
              label="3D Model (optional)"
              accept=".glb,.gltf"
              file={modelFile}
              onPick={setModelFile}
              icon="box"
              hint=".glb or .gltf — up to 100MB"
            />
          </div>
        )}

        {step && (
          <div className="flex items-center gap-2 text-sm text-brand font-medium bg-brand/5 px-3 py-2 rounded-lg">
            <div className="w-4 h-4 border-2 border-brand/30 border-t-brand rounded-full animate-spin" />
            {step}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} disabled={saving} className="px-5 py-2.5 rounded-xl text-ink-soft font-semibold hover:bg-wash disabled:opacity-50 transition">Cancel</button>
          <button type="submit" disabled={saving} className="bg-brand hover:bg-brand-strong disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl shadow-sm transition">{saving ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

function FilePickerField({ label, accept, file, onPick, icon, hint }: {
  label: string;
  accept: string;
  file: File | null;
  onPick: (file: File | null) => void;
  icon: "image" | "box";
  hint: string;
}) {
  const Icon = icon === "image" ? ImageIcon : Box;
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-2">{label}</label>
      {file ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-brand/5 border-2 border-brand/30 rounded-xl">
          <div className="flex items-center gap-2 min-w-0">
            <Icon className="w-4 h-4 text-brand shrink-0" />
            <span className="text-sm font-medium text-ink truncate">{file.name}</span>
            <span className="text-xs text-muted shrink-0">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
          </div>
          <button type="button" onClick={() => onPick(null)} className="text-muted hover:text-red-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label className="flex items-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-brand/40 text-brand hover:bg-brand/5 hover:border-brand font-semibold px-4 py-3 transition">
          <Upload className="w-4 h-4" />
          <span className="text-sm">Choose file</span>
          <span className="text-xs text-muted font-normal ml-auto">{hint}</span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onPick(f);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </div>
  );
}

function CategoryFormModal({ onClose, onSaved, onError }: {
  onClose: () => void;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [form, setForm] = useState({ name: "", slug: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createCategory(form);
      onSaved("Category created");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell onClose={onClose} title="Add Category">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
        <Field label="Slug" value={form.slug} onChange={(v) => setForm({ ...form, slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} required />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-ink-soft font-semibold hover:bg-wash transition">Cancel</button>
          <button type="submit" disabled={saving} className="bg-brand hover:bg-brand-strong disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl shadow-sm transition">{saving ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

function ModalShell({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string; }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="font-bold text-ink text-lg">{title}</h3>
          <button onClick={onClose} className="text-muted hover:text-ink p-1 rounded-lg hover:bg-wash">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Field({ label, value, onChange, type = "text", required, step }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  step?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-brand mb-2">{label}</label>
      <input
        type={type}
        value={value}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl border-2 border-line focus:border-brand focus:outline-none text-ink font-medium"
        required={required}
      />
    </div>
  );
}
