import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { formatPrice, priceRange, type CatalogCategory, type CatalogProduct } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import { categoryPath } from "@/lib/slug";
import { shop, siteUrl } from "@/lib/config";
import ProductCard from "@/components/ProductCard";

type Props = { params: Promise<{ slug: string }> };

// Danh mục admin mới tạo chưa có trong lần dựng trước vẫn mở được (Next dựng khi có người vào).
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getCatalog()).categories.map((c) => ({ slug: c.slug }));
}

async function getCategory(slug: string) {
  const { products, categories } = await getCatalog();
  const cat = categories.find((c) => c.slug === slug);
  return { cat, items: cat ? products.filter((p) => p.category === cat.id) : [], categories };
}

// Khoảng giá của cả danh mục, bỏ sản phẩm giá 0 ("Liên hệ").
function catPrices(items: CatalogProduct[]) {
  const prices = items.flatMap((p) => priceRange(p)).filter((v) => v > 0);
  return prices.length ? [Math.min(...prices), Math.max(...prices)] : null;
}

const names = (items: CatalogProduct[], n: number) => items.slice(0, n).map((p) => p.shortName).join(", ");

// Mô tả và lời giới thiệu ghép từ dữ liệu thật (tên, số sản phẩm, giá), để danh mục admin tạo thêm cũng có sẵn.
function describe(cat: CatalogCategory, items: CatalogProduct[]) {
  const range = catPrices(items);
  const priceText = range ? (range[0] === range[1] ? `, giá ${formatPrice(range[0])}` : `, giá từ ${formatPrice(range[0])} đến ${formatPrice(range[1])}`) : "";
  return {
    meta: `${cat.label} giá kho tại ${shop.name}: ${items.length} sản phẩm như ${names(items, 3)}. Ship COD toàn quốc, kiểm tra hàng trước khi nhận.`,
    intro: [
      `Danh mục ${cat.label} của ${shop.name} hiện có ${items.length} sản phẩm${priceText}, gồm ${names(items, 4)}${items.length > 4 ? " và các mẫu khác" : ""}.`,
      "Giá bán ghi rõ trên từng sản phẩm, hỏi shop về bảo hành trước khi đặt. Shop ship COD toàn quốc, bạn được kiểm tra hàng trước khi nhận.",
      "Chưa biết chọn món nào, nhắn shop qua Messenger hoặc Zalo để được tư vấn.",
    ],
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { cat, items } = await getCategory(slug);
  if (!cat) return {};
  return {
    title: cat.label,
    description: describe(cat, items).meta,
    alternates: { canonical: categoryPath(cat) },
    openGraph: { url: categoryPath(cat), ...(items[0] && { images: [items[0].image] }) },
  };
}

const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { cat, items, categories } = await getCategory(slug);
  if (!cat) {
    // Link cũ /?cat=<mã> chuyển sang /danh-muc/<mã>; ở đây chuyển tiếp về slug chuẩn của danh mục.
    if (slug === "all") permanentRedirect("/");
    const byId = categories.find((c) => c.id === slug);
    if (byId) permanentRedirect(categoryPath(byId));
    notFound();
  }
  const { intro } = describe(cat, items);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
      { "@type": "ListItem", position: 2, name: cat.label, item: siteUrl + categoryPath(cat) },
    ],
  };

  return (
    <div className="container section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumb) }} />
      <nav className="crumbs">
        <Link href="/">Trang chủ</Link> / <span>{cat.label}</span>
      </nav>
      <div className="cat-intro">
        <h1>{cat.label}</h1>
        {intro.map((t) => <p key={t}>{t}</p>)}
      </div>
      <nav className="tabs" aria-label="Danh mục khác">
        <Link href="/#san-pham" className="tab">Tất cả</Link>
        {categories.map((c) => (
          <Link key={c.id} href={categoryPath(c)} className={c.id === cat.id ? "tab active" : "tab"} aria-current={c.id === cat.id ? "page" : undefined}>
            {c.label}
          </Link>
        ))}
      </nav>
      <div className="grid" id="san-pham">
        {items.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </div>
  );
}
