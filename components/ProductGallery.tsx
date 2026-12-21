"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { skipOptimize } from "@/data/products";

// Sự kiện để BuyBox đổi ảnh chính khi khách chọn phân loại có ảnh riêng.
export const GALLERY_EVENT = "product-gallery-show";

export default function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const current = images[index] ?? images[0];
  const many = images.length > 1;

  useEffect(() => {
    const onShow = (e: Event) => {
      const i = images.indexOf((e as CustomEvent<string>).detail);
      if (i >= 0) setIndex(i);
    };
    window.addEventListener(GALLERY_EVENT, onShow);
    return () => window.removeEventListener(GALLERY_EVENT, onShow);
  }, [images]);

  // Giữ ảnh nhỏ đang chọn luôn nằm trong dải ảnh.
  useEffect(() => {
    const el = strip.current?.children[index] as HTMLElement | undefined;
    if (el && strip.current) {
      const s = strip.current;
      const left = el.offsetLeft - (s.clientWidth - el.clientWidth) / 2;
      s.scrollTo({ left, behavior: "smooth" });
    }
  }, [index]);

  const go = (d: number) => setIndex((i) => (i + d + images.length) % images.length);

  return (
    <div className="detail-media">
      <div className="detail-img">
        <Image
          key={current}
          src={current}
          alt={index === 0 ? alt : `${alt} ảnh ${index + 1}`}
          fill
          priority
          unoptimized={skipOptimize(current)}
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        {many && (
          <>
            <button type="button" className="gal-nav gal-prev" onClick={() => go(-1)} aria-label="Ảnh trước">‹</button>
            <button type="button" className="gal-nav gal-next" onClick={() => go(1)} aria-label="Ảnh sau">›</button>
            <span className="gal-count">{index + 1}/{images.length}</span>
          </>
        )}
      </div>
      {many && (
        <div className="thumbs" ref={strip}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              className={`thumb ${i === index ? "active" : ""}`}
              onClick={() => setIndex(i)}
              aria-label={`Xem ảnh ${i + 1}`}
            >
              <Image src={src} alt="" fill sizes="96px" unoptimized={skipOptimize(src)} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
