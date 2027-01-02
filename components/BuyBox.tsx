"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { type CatalogProduct, formatPrice, priceRange, skipOptimize } from "@/data/products";
import type { Extra } from "@/data/mua-kem";
import { shop, zaloUrl, telUrl, orderMessage } from "@/lib/config";
import CopyOrderLink from "./CopyOrderLink";
import { GALLERY_EVENT } from "./ProductGallery";
import { CartPlus } from "./Icons";
import AddToCart from "./cart/AddToCart";

// Giá + chọn phân loại + nút đặt hàng. children = phần mô tả nằm giữa giá và nút.
export default function BuyBox({ product, status, extras = [], children }: { product: CatalogProduct; status: string; extras?: Extra[]; children?: React.ReactNode }) {
  const groups = product.variants ?? [];
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState<string[]>([]);

  const [added, setAdded] = useState<string[]>([]); // slug các món mua kèm khách đã tick
  const variantsRef = useRef<HTMLDivElement>(null);

  const chosen = groups.map((g) => g.options.find((o) => o.label === picked[g.name]));
  const optionPrice = chosen.find((o) => o?.price)?.price;
  const [min, max] = priceRange(product);
  const priceText =
    optionPrice ? formatPrice(optionPrice) : min !== max ? `${formatPrice(min)} – ${formatPrice(max)}` : formatPrice(product.price);

  const variantText = groups.map((g) => picked[g.name] && `${g.name}: ${picked[g.name]}`).filter(Boolean).join(", ");
  const price = optionPrice ?? (min !== max ? min : product.price);
  const addedExtras = extras.filter((e) => added.includes(e.slug));
  const total = addedExtras.reduce((sum, e) => sum + e.price, price);
  const message = orderMessage({ ...product, price }, variantText, addedExtras);

  const canOrder = () => {
    const miss = groups.filter((g) => !picked[g.name]).map((g) => g.name);
    setMissing(miss);
    return miss.length === 0;
  };

  // Bấm từ thanh đáy khi chưa chọn phân loại: cuộn tới chỗ chọn để khách thấy lời nhắc.
  const canOrderFromBar = () => {
    const ok = canOrder();
    if (!ok) variantsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    return ok;
  };

  const pick = (group: string, label: string) => {
    const turningOn = picked[group] !== label;
    setPicked((p) => ({ ...p, [group]: turningOn ? label : "" }));
    setMissing((m) => m.filter((x) => x !== group));
    const img = groups.find((g) => g.name === group)?.options.find((o) => o.label === label)?.image;
    if (turningOn && img) window.dispatchEvent(new CustomEvent(GALLERY_EVENT, { detail: img }));
  };

  return (
    <>
      <div className="price-box">
        <p className="price big">{priceText}</p>
        <p className={`stock ${status === "Hết hàng" ? "stock-out" : ""}`}>Tình trạng: <b>{status}</b></p>
      </div>
      {children}
      {groups.length > 0 && (
        <div className="variants" ref={variantsRef}>
          {groups.map((g) => (
            <div key={g.name} className={`variant-group ${missing.includes(g.name) ? "variant-missing" : ""}`}>
              <p className="variant-name">{g.name}</p>
              <div className="variant-options">
                {g.options.map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    className={`variant-opt ${picked[g.name] === o.label ? "active" : ""}`}
                    disabled={o.soldOut}
                    aria-pressed={picked[g.name] === o.label}
                    onClick={() => pick(g.name, o.label)}
                  >
                    {o.label}
                    {o.soldOut && <small> (hết)</small>}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {missing.length > 0 && <p className="variant-error">Vui lòng chọn {missing.join(", ").toLowerCase()} trước khi đặt hàng.</p>}
        </div>
      )}
      {/* Mua kèm: món đã tick được ghi vào tin nhắn đặt hàng. Giỏ hàng chạy thử chưa tính phần này */}
      {product.inStock && extras.length > 0 && (
        <fieldset className="extras">
          <legend>Mua kèm</legend>
          {extras.map((e) => (
            <div key={e.slug} className="extra">
              <label>
                <input
                  type="checkbox"
                  checked={added.includes(e.slug)}
                  onChange={(ev) => setAdded((a) => (ev.target.checked ? [...a, e.slug] : a.filter((s) => s !== e.slug)))}
                />
                <Image src={e.image} alt="" width={48} height={48} unoptimized={skipOptimize(e.image)} />
                <span>{e.name}<b>+{formatPrice(e.price)}</b></span>
              </label>
              <Link href={`/san-pham/${e.slug}`} className="text-link">Xem</Link>
            </div>
          ))}
          {addedExtras.length > 0 && <p className="extras-total">Tổng: <b>{!optionPrice && min !== max && "từ "}{formatPrice(total)}</b></p>}
        </fieldset>
      )}
      <AddToCart slug={product.slug} options={picked} soldOut={!product.inStock} ready={canOrder} />
      <div className="order-buttons">
        <div className="order-row">
          {zaloUrl && (
            <CopyOrderLink className="btn btn-soft btn-lg" href={zaloUrl} message={message} canOrder={canOrder}>
              Chat Zalo
            </CopyOrderLink>
          )}
          <CopyOrderLink className="btn btn-primary btn-lg" href={shop.messenger} message={message} canOrder={canOrder}>
            <CartPlus size={20} /> Liên hệ
          </CopyOrderLink>
          {telUrl && <a className="btn btn-soft btn-lg" href={telUrl}>Gọi điện</a>}
        </div>
        <p className="order-hint">
          Bấm <b>Liên hệ</b> là thông tin sản phẩm (kèm hình{groups.length ? " và phân loại bạn chọn" : ""}) được copy sẵn và mở Messenger — chỉ cần <b>Dán</b> rồi <b>Gửi</b>.
        </p>
      </div>
      {/* Thanh đáy trên điện thoại: giá + nút copy sẵn thông tin sản phẩm, thay cho thanh chung ở layout */}
      <div className="mobile-bar mobile-bar-buy">
        <p className="mobile-bar-price">
          {(addedExtras.length > 0 || (!optionPrice && min !== max)) && (
            <small>{[addedExtras.length > 0 && "Tổng", !optionPrice && min !== max && "từ"].filter(Boolean).join(" ")}</small>
          )}
          {formatPrice(total)}
        </p>
        {zaloUrl && (
          <CopyOrderLink className="btn btn-zalo" href={zaloUrl} message={message} canOrder={canOrderFromBar}>Zalo</CopyOrderLink>
        )}
        <CopyOrderLink className="btn btn-primary" href={shop.messenger} message={message} canOrder={canOrderFromBar}>Messenger</CopyOrderLink>
      </div>
    </>
  );
}
