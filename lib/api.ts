// Gọi backend từ trình duyệt. Token đăng nhập nằm trong cookie httpOnly do server đặt:
// trình duyệt tự gửi kèm, code ở đây không đọc cũng không lưu token.

export class ApiError extends Error {
  code?: string;
  private details: { field: string; message: string }[];

  constructor(public status: number, body: { message?: string; code?: string; details?: { field: string; message: string }[] }) {
    super(body.message || "Có lỗi xảy ra, vui lòng thử lại");
    this.code = body.code;
    this.details = body.details ?? [];
  }

  // { email: "...", images: "..." } để hiện lỗi dưới từng ô. Lỗi của phần tử "images.0" tính cho ô "images".
  // group: tên nhóm bọc ngoài, vd. "shippingAddress" thì "shippingAddress.phone" tính cho ô "phone".
  fieldErrors(group = "") {
    const out: Record<string, string> = {};
    for (const d of this.details) {
      const path = group && d.field.startsWith(`${group}.`) ? d.field.slice(group.length + 1) : d.field;
      out[path.split(".")[0]] ??= d.message;
    }
    return out;
  }
}

export async function api<T = unknown>(path: string, { method = "GET", body }: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { message: "Không kết nối được máy chủ" });
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new ApiError(res.status, json.message ? json : { message: "Máy chủ đang bận, vui lòng thử lại sau" });
  }
  return json.data as T;
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Có lỗi xảy ra, vui lòng thử lại");
