import { analytics, shop } from "./config";

// Không theo dõi chủ shop: trình duyệt nào từng đăng nhập admin thì Google Analytics và Clarity không ghi nhận,
// kể cả sau khi đăng xuất. Bật tay cho máy khác: localStorage.setItem('owner','1'). Bỏ: localStorage.removeItem('owner').
const OWNER = "owner";
const GA_OFF = `ga-disable-${analytics.gaId}`; // cờ tắt do Google Analytics quy định

// Chạy đầu trang, trước khi hai công cụ tải. Cũng không đếm localhost và bản xem trước của Vercel.
export const trackingGuard = `(function(){var owner=false;try{owner=localStorage.getItem(${JSON.stringify(OWNER)})==='1'}catch(e){}
var live=${JSON.stringify([shop.domain, `www.${shop.domain}`])}.indexOf(location.hostname)>=0;
window.noTracking=owner||!live;if(window.noTracking)window[${JSON.stringify(GA_OFF)}]=true;})();`;

// Gọi khi biết người dùng là admin: nhớ trên trình duyệt này và dừng ngay phiên đang ghi.
export function stopTrackingOwner() {
  try {
    localStorage.setItem(OWNER, "1");
  } catch {} // trình duyệt chặn localStorage: vẫn dừng được phiên này
  const w = window as unknown as Record<string, unknown>;
  w.noTracking = true;
  w[GA_OFF] = true;
  if (typeof w.clarity === "function") w.clarity("stop");
}
