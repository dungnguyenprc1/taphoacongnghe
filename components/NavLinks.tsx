"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CatalogCategory } from "@/data/products";
import { categoryPath } from "@/lib/slug";

// Thanh menu chỉ đủ chỗ cho chừng này danh mục; phần còn lại có ở tab sản phẩm và cuối trang.
const MAX_LINKS = 7;

const buildLinks = (categories: CatalogCategory[]) => [
  { key: "home", href: "/", label: "Trang chủ" },
  ...categories.slice(0, MAX_LINKS).map((c) => ({ key: c.id, href: categoryPath(c), label: c.short })),
  { key: "contact", href: "#lien-he", label: "Liên hệ" },
];

type Props = { categories: CatalogCategory[] };

function Links({ active, categories }: Props & { active: string }) {
  return (
    <>
      {buildLinks(categories).map((l) => (
        <Link key={l.key} href={l.href} className={l.key === active ? "nav-link active" : "nav-link"}>
          {l.label}
        </Link>
      ))}
    </>
  );
}

function ActiveLinks({ categories }: Props) {
  const path = usePathname();
  const active = path === "/" ? "home" : categories.find((c) => path === categoryPath(c))?.id ?? "";
  return <Links active={active} categories={categories} />;
}

// Menu chính trên máy tính: chữ in hoa, mục đang xem tô xanh và gạch chân.
export default function NavLinks({ categories }: Props) {
  return (
    <nav className="main-nav" aria-label="Danh mục">
      <Suspense fallback={<Links active="" categories={categories} />}>
        <ActiveLinks categories={categories} />
      </Suspense>
    </nav>
  );
}
