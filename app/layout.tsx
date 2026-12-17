import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { shop, zaloUrl, siteUrl, telUrl, analytics } from "@/lib/config";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { apiEnabled } from "@/lib/catalog";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title: { default: `${shop.name} – ${shop.tagline}`, template: `%s | ${shop.name}` },
  description: "Phụ kiện công nghệ giá kho: pin dự phòng, củ sạc nhanh, cáp sạc, mic không dây. Ship COD toàn quốc.",
};

// Thông tin cửa hàng cho Google (tên, web, số điện thoại, Facebook).
const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: shop.name,
  url: siteUrl,
  image: `${siteUrl}/icon.svg`,
  ...(telUrl && { telephone: shop.phone }),
  sameAs: [shop.facebook],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={inter.className}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }} />
        <AuthProvider enabled={apiEnabled}>
          <Header />
          <main>{children}</main>
          <Footer />
          {/* Trợ lý tư vấn bằng AI, cần backend (API_URL) */}
          {apiEnabled && <ChatWidget />}
        </AuthProvider>
        {/* Thanh liên hệ cố định ở đáy màn hình điện thoại */}
        <div className="mobile-bar">
          {zaloUrl && <a className="btn btn-zalo" href={zaloUrl} target="_blank" rel="noopener noreferrer">Chat Zalo</a>}
          <a className="btn btn-primary" href={shop.messenger} target="_blank" rel="noopener noreferrer">Messenger</a>
        </div>
        {/* Microsoft Clarity. Chỉ tải trên web thật (không đếm localhost, bản xem trước của Vercel)
            và không tải trên máy chủ shop (đã chạy localStorage.setItem('owner','1')). */}
        {analytics.clarityId && (
          <Script id="ms-clarity" strategy="afterInteractive">
            {`var isOwner=false;try{isOwner=localStorage.getItem('owner')==='1'}catch(e){}
var isLive=[${JSON.stringify(shop.domain)},${JSON.stringify("www." + shop.domain)}].indexOf(location.hostname)>=0;
if(isLive&&!isOwner){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(analytics.clarityId)});}`}
          </Script>
        )}
      </body>
      {analytics.gaId && <GoogleAnalytics gaId={analytics.gaId} />}
    </html>
  );
}
