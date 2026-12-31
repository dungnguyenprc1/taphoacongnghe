// Xuất danh sách sản phẩm đang bán còn thiếu thông tin ra file CSV (mở bằng Excel).
// Chạy: npm run san-pham-thieu -- <file.csv> [địa chỉ API]. Mặc định lấy dữ liệu của web thật.
import { writeFile } from "node:fs/promises";

const [file, api = "https://dientugiakho-api.onrender.com"] = process.argv.slice(2);
if (!file) throw new Error("Thiếu tên file, vd: npm run san-pham-thieu -- ../san-pham-thieu-thong-tin.csv");

const fields = [
  ["Hãng", (p) => p.brand],
  ["Model", (p) => p.model],
  ["Xuất xứ", (p) => p.origin],
  ["Thông số", (p) => Object.keys(p.specs ?? {}).length],
  ["Tình trạng (mới/đã dùng)", (p) => p.condition],
  // "Liên hệ shop" là chữ tạm, chưa phải thời hạn bảo hành
  ["Thời hạn bảo hành", (p) => p.warranty && p.warranty !== "Liên hệ shop"],
  ["Đơn vị chịu trách nhiệm", (p) => p.responsibleParty],
];

const products = [];
for (let page = 1, pages = 1; page <= pages; page++) {
  const res = await fetch(`${api}/api/v1/products?limit=100&page=${page}`);
  if (!res.ok) throw new Error(`API trả lỗi ${res.status}. API có thể đang ngủ, chờ khoảng 1 phút rồi chạy lại.`);
  const { data } = await res.json();
  products.push(...data.items);
  pages = data.pagination.totalPages;
}

const cell = (v) => `"${String(v).replaceAll('"', '""')}"`;
const rows = products
  .map((p) => ({ p, missing: fields.filter(([, has]) => !has(p)).map(([name]) => name) }))
  .filter((r) => r.missing.length);
const csv = [
  ["Sản phẩm", "Đường dẫn", "Số mục thiếu", ...fields.map(([name]) => name), "Giấy tờ chính hãng"],
  ...rows.map(({ p, missing }) => [
    p.name, `/san-pham/${p.slug}`, missing.length,
    ...fields.map(([name]) => (missing.includes(name) ? "THIẾU" : "có")),
    p.coGiayTo ? "có" : "chưa",
  ]),
].map((r) => r.map(cell).join(",")).join("\r\n");
await writeFile(file, "\ufeff" + csv); // BOM để Excel đọc đúng tiếng Việt

console.log(`${rows.length}/${products.length} sản phẩm còn thiếu thông tin -> ${file}`);
for (const [name] of fields) console.log(`- ${name}: thiếu ở ${rows.filter((r) => r.missing.includes(name)).length} sản phẩm`);
