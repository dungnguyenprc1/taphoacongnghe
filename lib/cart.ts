"use client";

import { useSyncExternalStore } from "react";

// Giỏ hàng lưu trong trình duyệt: chỉ nhớ sản phẩm nào, phân loại nào, mấy cái.
// Tên, giá, còn hàng luôn hỏi backend (POST /orders/quote) nên không bao giờ hiện giá cũ.
export type CartItem = { slug: string; options: Record<string, string>; quantity: number };

export const MAX_QUANTITY = 99;
const KEY = "dtgk_cart";
const EMPTY: CartItem[] = [];

let items: CartItem[] | null = null; // null = chưa đọc localStorage
const listeners = new Set<() => void>();

function parse(raw: string | null): CartItem[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return EMPTY;
    return data.filter((i) => typeof i?.slug === "string" && i.options && typeof i.options === "object" && Number.isInteger(i.quantity) && i.quantity > 0);
  } catch {
    return EMPTY;
  }
}

function read() {
  if (!items) {
    try {
      items = parse(localStorage.getItem(KEY));
    } catch {
      items = EMPTY; // trình duyệt chặn localStorage: giỏ chỉ còn tới khi tải lại trang
    }
  }
  return items;
}

function write(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

// Giỏ đổi ở tab khác thì tab này đổi theo
function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  items = null;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const cartKey = (i: Pick<CartItem, "slug" | "options">) => JSON.stringify([i.slug, Object.entries(i.options).sort()]);

export function addToCart(item: CartItem) {
  const key = cartKey(item);
  const cart = read();
  const old = cart.find((i) => cartKey(i) === key);
  write(
    old
      ? cart.map((i) => (i === old ? { ...i, quantity: Math.min(MAX_QUANTITY, i.quantity + item.quantity) } : i))
      : [...cart, item],
  );
}

export const setQuantity = (key: string, quantity: number) =>
  write(read().map((i) => (cartKey(i) === key ? { ...i, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) } : i)));
export const removeFromCart = (key: string) => write(read().filter((i) => cartKey(i) !== key));
export const clearCart = () => write(EMPTY);
