import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts, getPost, formatDate } from "@/lib/posts";
import { getCatalog } from "@/lib/catalog";
import { shop, siteUrl } from "@/lib/config";
import type { CatalogProduct } from "@/data/products";
import Markdown from "@/components/Markdown";
import ProductCard from "@/components/ProductCard";

type Props = { params: Promise<{ slug: string }> };

// Chỉ các bài trong content/bai-viet (bài nháp chỉ có khi chạy dev); đường dẫn khác ra 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/bai-viet/${p.slug}` },
    openGraph: { type: "article", url: `/bai-viet/${p.slug}` },
    ...(p.draft && { robots: { index: false, follow: false } }),
  };
}

const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();
  const { products } = await getCatalog();
  const related = p.products.map((s) => products.find((x) => x.slug === s)).filter((x): x is CatalogProduct => !!x);
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    url: `${siteUrl}/bai-viet/${p.slug}`,
    author: { "@type": "Organization", name: shop.name },
    publisher: { "@type": "Organization", name: shop.name },
  };

  return (
    <div className="container section">
      {!p.draft && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(article) }} />}
      <nav className="crumbs">
        <Link href="/">Trang chủ</Link> / <Link href="/bai-viet">Bài viết</Link> / <span>{p.title}</span>
      </nav>
      <article className="policy post">
        <h1>{p.title}</h1>
        <p className="policy-updated">
          {p.draft && <span className="post-draft">Nháp – chưa công khai</span>}
          {formatDate(p.date)}
        </p>
        <Markdown source={p.body} />
      </article>
      {related.length > 0 && (
        <section className="related">
          <h2>Sản phẩm nhắc tới trong bài</h2>
          <div className="grid grid-5">
            {related.map((r) => <ProductCard key={r.slug} product={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
