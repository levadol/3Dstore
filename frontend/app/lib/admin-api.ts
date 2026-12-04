"use client";

// API helper for the admin panel.
// Stores JWT in localStorage and adds Bearer header to all admin requests.

const TOKEN_KEY = "pw3d_admin_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

const API = process.env.NEXT_PUBLIC_API_URL ?? "/api";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API}${path}`, { ...init, headers, cache: "no-store" });
  if (res.status === 401) {
    clearToken();
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      message = data.message || message;
    } catch {}
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ─── Auth ───────────────────────────────────────────────────────

export async function login(password: string) {
  const data = await request<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  setToken(data.access_token);
  return data;
}

export async function verifyToken(): Promise<boolean> {
  if (!getToken()) return false;
  try {
    await request("/auth/verify");
    return true;
  } catch {
    return false;
  }
}

// ─── Products ───────────────────────────────────────────────────

export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  _count?: { products: number };
}

export interface ApiImage {
  id: number;
  url: string;
  productId: number;
}

export interface ApiProduct {
  id: number;
  title: string;
  slug: string;
  description: string;
  priceILS: number;
  categoryId: number;
  modelUrl: string | null;
  createdAt: string;
  category: ApiCategory;
  images: ApiImage[];
}

export async function listProducts(): Promise<{ data: ApiProduct[]; meta: any }> {
  return request("/products?limit=100");
}

export async function createProduct(data: {
  title: string;
  slug: string;
  description: string;
  priceILS: number;
  categoryId: number;
}) {
  return request<ApiProduct>("/products", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Atomic create with optional cover image and 3D model.
 * If any step fails on the server, nothing is persisted (DB rolled back,
 * files removed). Single multipart request.
 */
export async function createProductWithFiles(
  data: {
    title: string;
    slug: string;
    description: string;
    priceILS: number;
    categoryId: number;
  },
  imageFile?: File | null,
  modelFile?: File | null,
) {
  const fd = new FormData();
  fd.append("title", data.title);
  fd.append("slug", data.slug);
  fd.append("description", data.description);
  fd.append("priceILS", String(data.priceILS));
  fd.append("categoryId", String(data.categoryId));
  if (imageFile) fd.append("image", imageFile);
  if (modelFile) fd.append("model", modelFile);
  return request<ApiProduct>("/products/with-files", { method: "POST", body: fd });
}

export async function updateProduct(slug: string, data: Partial<{
  title: string;
  description: string;
  priceILS: number;
  categoryId: number;
}>) {
  return request<ApiProduct>(`/products/${slug}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteProduct(slug: string) {
  return request<{ deleted: boolean }>(`/products/${slug}`, { method: "DELETE" });
}

export async function uploadProductImage(slug: string, file: File) {
  const fd = new FormData();
  fd.append("image", file);
  return request<ApiImage>(`/products/${slug}/image`, { method: "POST", body: fd });
}

export async function deleteImage(id: number) {
  return request<ApiImage>(`/products/images/${id}`, { method: "DELETE" });
}

export async function uploadProductModel(slug: string, file: File) {
  const fd = new FormData();
  fd.append("model", file);
  return request<ApiProduct>(`/products/${slug}/model`, { method: "POST", body: fd });
}

export async function deleteProductModel(slug: string) {
  return request<ApiProduct>(`/products/${slug}/model`, { method: "DELETE" });
}

// ─── Categories ─────────────────────────────────────────────────

export async function listCategories(): Promise<ApiCategory[]> {
  return request("/categories");
}

export async function createCategory(data: { name: string; slug: string }) {
  return request<ApiCategory>("/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteCategory(id: number) {
  return request<ApiCategory>(`/categories/${id}`, { method: "DELETE" });
}

// ─── Orders ─────────────────────────────────────────────────────

export type OrderStatus = "NEW" | "PROCESSING" | "COMPLETED" | "CANCELLED";

export interface ApiOrderItem {
  id: number;
  productId: number;
  titleAtBuy: string;
  priceAtBuy: number;
  quantity: number;
}

export interface ApiOrder {
  id: number;
  customerName: string;
  email: string;
  phone: string | null;
  note: string | null;
  totalILS: number;
  status: OrderStatus;
  items: ApiOrderItem[];
  createdAt: string;
}

export async function listOrders(): Promise<ApiOrder[]> {
  return request("/orders");
}

export async function updateOrderStatus(id: number, status: OrderStatus) {
  return request<ApiOrder>(`/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// ─── Custom Requests ────────────────────────────────────────────

export type CustomRequestStatus = "NEW" | "QUOTED" | "COMPLETED" | "CANCELLED";

export interface ApiCustomRequest {
  id: number;
  customerName: string;
  email: string;
  phone: string | null;
  description: string;
  fileUrl: string | null;
  status: CustomRequestStatus;
  createdAt: string;
}

export async function listCustomRequests(): Promise<ApiCustomRequest[]> {
  return request("/custom-requests");
}

export async function updateCustomRequestStatus(id: number, status: CustomRequestStatus) {
  return request<ApiCustomRequest>(`/custom-requests/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
