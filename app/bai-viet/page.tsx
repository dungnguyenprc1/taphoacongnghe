import type { Metadata } from "next";
import Link from "next/link";
import { getPosts, formatDate } from "@/lib/posts";
import { shop } from "@/lib/config";

export function generateMetadata(): Metadata {
  return {
    title: "Bài viết",
    description: `Bài viết hướng dẫn chọn củ sạc, cáp, pin dự phòng của ${shop.name}.`,
    alternates: { canonical: "/bai-viet" },
    // Chưa có bài công khai thì không cho Google lập chỉ mục trang trống.
    ...(!getPosts().some((p) => !p.draft) && { robots: { index: false } }),
  };
}

export default function PostsPage() {
  const posts = getPosts();
  return (
    <div className="container section">
      <nav className="crumbs">
        <Link href="/">Trang chủ</Link> / <span>Bài viết</span>
      </nav>
      <div className="cat-intro">
        <h1>Bài viết</h1>
        <p>Kinh nghiệm chọn củ sạc, cáp và pin dự phòng, viết ngắn gọn dễ hiểu.</p>
      </div>
      {posts.length ? (
        <div className="post-list">
          {posts.map((p) => (
            <article key={p.slug} className="post-item">
              <p className="post-meta">
                {p.draft && <span className="post-draft">Nháp</span>}
                {formatDate(p.date)}
              </p>
              <h2><Link href={`/bai-viet/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.description}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty">Sắp có bài viết. Bạn cần tư vấn, nhắn shop qua Messenger hoặc Zalo nhé!</p>
      )}
    </div>
  );
}
