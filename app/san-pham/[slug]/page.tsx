import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { conditionLabel, formatPrice, priceRange, type CatalogProduct } from "@/data/products";
import { categoryPath } from "@/lib/slug";
import { getCatalog } from "@/lib/catalog";
import { shop, siteUrl, absUrl } from "@/lib/config";
import { extrasFor } from "@/data/mua-kem";
import ShareButtons from "@/components/ShareButtons";
import BuyBox from "@/components/BuyBox";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";
import { Check } from "@/components/Icons";

type Props = { params: Promise<{ slug: string }> };

const getProduct = async (slug: string) => (await getCatalog()).products.find((p) => p.slug === slug);

export async function generateStaticParams() {
  return (await getCatalog()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  return {
    title: p.shortName,
    description: `${p.name}${p.price > 0 ? ` – ${formatPrice(p.price)}` : ""}. ${p.features.join(". ")}.`,
    alternates: { canonical: `/san-pham/${p.slug}` },
    openGraph: { images: [p.image] },
  };
}

// Dữ liệu cho Google: tên, ảnh, giá, còn hàng. Giúp kết quả tìm kiếm hiện giá và "Còn hàng".
// Chỉ dùng giá và tình trạng thật; không có đánh giá/review. Giá 0 ("Liên hệ") thì không khai báo offers.
function productJsonLd(p: CatalogProduct, images: string[], categoryUrl: string) {
  const url = `${siteUrl}/san-pham/${p.slug}`;
  const [low, high] = priceRange(p);
  // Số lựa chọn đang bán có giá riêng (dùng cho AggregateOffer).
  const pricedOptions = (p.variants ?? []).flatMap((g) => g.options).filter((o) => o.price && !o.soldOut).length;
  const availability = !p.inStock
    ? "https://schema.org/OutOfStock"
    : p.preorder
      ? "https://schema.org/PreOrder"
      : "https://schema.org/InStock";
  const offer = {
    priceCurrency: "VND",
    availability,
    url,
    seller: { "@type": "Organization", name: shop.name },
  };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      image: images.map(absUrl),
      description: p.features.join(". "),
      sku: p.slug,
      category: p.categoryLabel,
      ...(p.brand && { brand: { "@type": "Brand", name: p.brand } }),
      ...(p.model && { model: p.model }),
      ...(p.origin && { countryOfOrigin: p.origin }),
      ...(p.condition && { itemCondition: `https://schema.org/${p.condition === "new" ? "NewCondition" : "UsedCondition"}` }),
      ...(low > 0 && {
        offers:
          low === high
            ? { "@type": "Offer", price: low, ...offer }
            : { "@type": "AggregateOffer", lowPrice: low, highPrice: high, offerCount: pricedOptions, ...offer },
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
        { "@type": "ListItem", position: 2, name: p.categoryLabel, item: siteUrl + categoryUrl },
        { "@type": "ListItem", position: 3, name: p.shortName, item: url },
      ],
    },
  ];
}

// Tên sản phẩm do admin nhập: đổi "<" để chữ "</script>" không thoát ra khỏi thẻ script.
const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const { products, categories } = await getCatalog();
  const cat = categories.find((c) => c.id === p.category);
  const catHref = cat ? categoryPath(cat) : "/";
  const related = products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 5);
  // Ảnh chính + ảnh của từng phân loại (không trùng).
  // Ảnh chính + ảnh thêm + ảnh của từng phân loại (không trùng).
  const gallery = [...new Set([p.image, ...(p.images ?? []), ...(p.variants ?? []).flatMap((g) => g.options.map((o) => o.image)).filter((x): x is string => !!x)])];
  const status = p.preorder ? "Hàng order" : p.inStock ? "Còn hàng" : "Hết hàng";
  const specs = Object.entries(p.specs ?? {});
  const description = p.description?.trim().split("\n").map((l) => l.trim()).filter(Boolean) ?? [
    "Đặc điểm nổi bật:",
    ...p.features,
    ...(p.note ? ["Lưu ý:", p.note] : []),
    "Thông số tóm tắt:",
    `Danh mục: ${p.categoryLabel}`,
    `Bảo hành: ${p.warranty}`,
    `Tình trạng: ${p.preorder ?? status}`,
  ];

  return (
    <div className="container section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(productJsonLd(p, gallery, catHref)) }} />
      <nav className="crumbs">
        <Link href="/">Trang chủ</Link> / <Link href={catHref}>{p.categoryLabel}</Link> / <span>{p.shortName}</span>
      </nav>
      <div className="detail">
        <ProductGallery images={gallery} alt={p.name} />
        <div className="detail-info">
          <h1>{p.name}</h1>
          {p.coGiayTo && <p><span className="pill pill-on">Chính hãng</span></p>}
          <BuyBox product={p} status={status} extras={extrasFor(p.slug, products)}>
            {p.preorder && <p className="notice">⏳ {p.preorder} — nhận cọc giữ hàng</p>}
          </BuyBox>
          <ShareButtons path={`/san-pham/${p.slug}`} title={p.name} />
          <div className="info-box">
            <h2>Thông tin sản phẩm</h2>
            <dl className="info-grid">
              {p.brand && <div><dt>Hãng:</dt><dd>{p.brand}</dd></div>}
              {p.model && <div><dt>Model:</dt><dd>{p.model}</dd></div>}
              {p.origin && <div><dt>Xuất xứ:</dt><dd>{p.origin}</dd></div>}
              {p.condition && <div><dt>Tình trạng hàng:</dt><dd>{conditionLabel[p.condition]}</dd></div>}
              {p.responsibleParty && <div><dt>Đơn vị chịu trách nhiệm:</dt><dd>{p.responsibleParty}</dd></div>}
              <div><dt>Bảo hành:</dt><dd>{p.warranty}</dd></div>
              <div><dt>Danh mục:</dt><dd><Link href={catHref} className="info-link">{p.categoryLabel}</Link></dd></div>
              <div><dt>Giao hàng:</dt><dd>COD toàn quốc</dd></div>
              <div><dt>Đổi trả:</dt><dd>Kiểm tra trước khi nhận</dd></div>
            </dl>
            <ul className="features">
              {p.features.map((f) => (
                <li key={f}><span className="feat-check"><Check size={12} /></span>{f}</li>
              ))}
            </ul>
            {p.note && <p className="note">Lưu ý: {p.note}</p>}
          </div>
        </div>
      </div>
      <section className="desc-box">
        <h2>Chi tiết sản phẩm</h2>
        {description.map((line, i) =>
          line.endsWith(":") ? <h3 key={i}>{line}</h3> : <p key={i}>{line}</p>,
        )}
        {specs.length > 0 && <h3>Thông số:</h3>}
        {specs.map(([k, v]) => <p key={k}>{k}: {v}</p>)}
      </section>
      {related.length > 0 && (
        <section className="related">
          <h2>Sản phẩm cùng loại</h2>
          <div className="grid grid-5">
            {related.map((r) => <ProductCard key={r.slug} product={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
