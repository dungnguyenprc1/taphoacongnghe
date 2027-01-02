import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { needs, needPath, type Need } from "@/data/nhu-cau";
import { priceRange, type CatalogProduct } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import { getPost, type Post } from "@/lib/posts";
import { siteUrl } from "@/lib/config";
import ProductCard from "@/components/ProductCard";
import ShareButtons from "@/components/ShareButtons";

type Props = { params: Promise<{ slug: string }> };

// Chỉ các trang trong data/nhu-cau.ts; đường dẫn khác ra 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return needs.map((n) => ({ slug: n.slug }));
}

async function getGroups(n: Need) {
  const { products } = await getCatalog();
  const ok = (p?: CatalogProduct): p is CatalogProduct =>
    !!p && p.inStock && !p.preorder && (!n.maxPrice || (p.price > 0 && priceRange(p)[1] <= n.maxPrice));
  return n.groups
    .map((g) => ({ ...g, items: g.slugs.map((s) => products.find((p) => p.slug === s)).filter(ok) }))
    .filter((g) => g.items.length);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const n = needs.find((x) => x.slug === slug);
  if (!n) return {};
  const image = (await getGroups(n))[0]?.items[0]?.image;
  return {
    title: n.title,
    description: n.description,
    alternates: { canonical: needPath(n) },
    openGraph: { url: needPath(n), ...(image && { images: [image] }) },
  };
}

const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function NeedPage({ params }: Props) {
  const { slug } = await params;
  const n = needs.find((x) => x.slug === slug);
  if (!n) notFound();
  const groups = await getGroups(n);
  const posts = n.posts.map(getPost).filter((p): p is Post => !!p);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
      { "@type": "ListItem", position: 2, name: n.short, item: siteUrl + needPath(n) },
    ],
  };

  return (
    <div className="container section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumb) }} />
      <nav className="crumbs">
        <Link href="/">Trang chủ</Link> / <span>{n.short}</span>
      </nav>
      <div className="cat-intro">
        <h1>{n.title}</h1>
        <p>{n.intro}</p>
        <ShareButtons path={needPath(n)} title={n.title} />
      </div>
      {groups.map((g) => (
        <section key={g.title} className="need-group">
          <h2>{g.title}</h2>
          <p>{g.text}</p>
          <div className="grid">
            {g.items.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      ))}
      <section className="desc-box">
        <h2>Cần biết trước khi mua</h2>
        {n.tips.map((t) => (
          <div key={t.q}>
            <h3>{t.q}</h3>
            <p>{t.a}</p>
          </div>
        ))}
        {posts.length > 0 && (
          <>
            <h3>Đọc thêm</h3>
            {posts.map((p) => <p key={p.slug}><Link href={`/bai-viet/${p.slug}`} className="text-link">{p.title}</Link></p>)}
          </>
        )}
      </section>
      <nav className="tabs" aria-label="Nhu cầu khác">
        {needs.filter((x) => x.slug !== n.slug).map((x) => <Link key={x.slug} href={needPath(x)} className="tab">{x.short}</Link>)}
      </nav>
    </div>
  );
}
