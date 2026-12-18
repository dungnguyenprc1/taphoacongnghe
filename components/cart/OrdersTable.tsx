import Link from "next/link";
import { formatPrice } from "@/data/products";
import { formatDate, paidLabel, STATUS_LABEL, type OrderPage } from "./order";

// Bảng đơn hàng, dùng cho cả khách (/don-hang) và admin (/admin/don-hang).
export default function OrdersTable({ data, base, onPage, showCustomer = false }: {
  data: OrderPage; base: string; onPage: (page: number) => void; showCustomer?: boolean;
}) {
  const { page, total, totalPages } = data.pagination;
  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Mã đơn</th><th>Ngày đặt</th>{showCustomer && <th>Khách</th>}<th>Sản phẩm</th><th>Tổng</th><th>Trạng thái</th><th>Thanh toán</th>{showCustomer && <th>DropBuy</th>}</tr></thead>
          <tbody>
            {data.items.map((o) => (
              <tr key={o.id}>
                <td><Link href={`${base}/${o.id}`} className="text-link nowrap">{o.code}</Link></td>
                <td className="nowrap">{formatDate(o.createdAt)}</td>
                {showCustomer && <td>{o.shippingAddress.fullName}<br /><small className="nowrap">{o.shippingAddress.phone}</small></td>}
                <td className="cell-name">{o.items[0]?.name}{o.items.length > 1 && ` và ${o.items.length - 1} món khác`}</td>
                <td className="nowrap">{formatPrice(o.total)}</td>
                <td><span className={`pill ${o.status === "delivered" ? "pill-on" : ""}`}>{STATUS_LABEL[o.status]}</span></td>
                <td><span className={`pill ${o.isPaid ? "pill-on" : ""}`}>{paidLabel(o)}</span></td>
                {showCustomer && <td>{o.supplierOrdered ? <span className="pill pill-on">Đã đặt</span> : o.status === "pending" ? <span className="pill">Chưa đặt</span> : "—"}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <span>{total} đơn</span>
        {totalPages > 1 && (
          <span>
            <button type="button" className="text-link" disabled={page <= 1} onClick={() => onPage(page - 1)}>‹ Trước</button>
            {" "}Trang {page}/{totalPages}{" "}
            <button type="button" className="text-link" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Sau ›</button>
          </span>
        )}
      </div>
    </>
  );
}
