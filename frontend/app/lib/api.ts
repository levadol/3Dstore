// Public storefront API (no auth) — product detail, orders, custom requests.

import { Product } from "@/app/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "/api";

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      message = data.message || message;
    } catch {
      /* non-json error */
    }
    throw new Error(Array.isArray(message) ? message.join(", ") : message);
  }
  return res.json();
}

export async function getProduct(slug: string): Promise<Product> {
  const res = await fetch(`${API}/products/${slug}`, { cache: "no-store" });
  return parse<Product>(res);
}

export interface PlaceOrderPayload {
  customerName: string;
  email: string;
  phone?: string;
  note?: string;
  items: { productId: number; quantity: number }[];
}

export async function placeOrder(payload: PlaceOrderPayload) {
  const res = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parse<{ id: number; totalILS: number }>(res);
}

export async function submitCustomRequest(data: {
  customerName: string;
  email: string;
  phone?: string;
  description: string;
  file?: File | null;
}) {
  const fd = new FormData();
  fd.append("customerName", data.customerName);
  fd.append("email", data.email);
  if (data.phone) fd.append("phone", data.phone);
  fd.append("description", data.description);
  if (data.file) fd.append("file", data.file);
  const res = await fetch(`${API}/custom-requests`, {
    method: "POST",
    body: fd,
  });
  return parse<{ id: number }>(res);
}
