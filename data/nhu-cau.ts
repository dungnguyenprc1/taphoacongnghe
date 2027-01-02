// Trang theo nhu cầu: mỗi mục thành một trang /nhu-cau/<slug>, tự vào sitemap, trang chủ, menu và footer.
// Món hết hàng, hàng order, đã gỡ hoặc vượt maxPrice thì tự ẩn; nhóm không còn món nào cũng tự ẩn.
// Chỉ viết điều chắc chắn đúng với thông tin sản phẩm.
export type NeedGroup = { title: string; text: string; slugs: string[] };
export type Need = {
  slug: string;
  title: string; // H1 và tiêu đề trên Google
  short: string; // tên ngắn ở trang chủ, menu, footer
  hint: string; // dòng phụ dưới tên ngắn ở trang chủ
  description: string; // mô tả cho Google
  intro: string;
  maxPrice?: number; // chỉ hiện món có mọi phân loại không quá giá này
  groups: NeedGroup[];
  tips: { q: string; a: string }[];
  posts: string[]; // bài trong content/bai-viet nên đọc thêm; bài còn nháp thì tự ẩn trên web thật
};

export const needs: Need[] = [
  {
    slug: "sac-cho-iphone",
    title: "Sạc cho iPhone: chọn củ, cáp và pin nào?",
    short: "Sạc cho iPhone",
    posts: ["sac-gan-la-gi", "cach-chon-sac-du-phong"],
    hint: "Củ, cáp, pin hít lưng",
    description: "Chọn củ sạc nhanh, cáp và pin dự phòng hợp với iPhone của bạn: iPhone cổng USB-C hay Lightning, cần bao nhiêu W. Ship COD toàn quốc.",
    intro: "iPhone 15 trở lên dùng cổng USB-C, iPhone 14 trở về trước dùng cổng Lightning. Xem cổng sạc trước để chọn đúng cáp, còn củ sạc USB-C thì dùng được cho cả hai.",
    groups: [
      {
        title: "Củ sạc nhanh",
        text: "Củ USB-C PD từ 20W là sạc nhanh được iPhone. Chọn loại 2 cổng nếu bạn hay sạc thêm tai nghe hoặc máy khác.",
        slugs: ["cu-sac-anker-20w-zolo", "cu-sac-ugreen-20w-cd137", "cu-sac-voltme-revo-30-mini-chan-tron", "cu-sac-voltme-revo-35-duo", "cu-sac-anker-40w-a2918"],
      },
      {
        title: "Cáp sạc",
        text: "iPhone 15 trở lên: dùng cáp USB-C to USB-C. iPhone 14 trở về trước: cần cáp có đầu Lightning, như cáp DRAPOW 3 đầu.",
        slugs: ["cap-anker-a8753-60w-c-c", "cap-ugreen-60w-c-c-1m", "cap-c-to-c-kiem-gia-do-60w", "cap-sac-3-dau-drapow-cz33"],
      },
      {
        title: "Pin dự phòng",
        text: "Pin hít nam châm tiện nhất với iPhone có MagSafe. Máy không có MagSafe thì chọn loại liền cáp.",
        slugs: ["pin-magsafe-anker-a1618", "pin-magsafe-nohon-10000mah", "pin-veger-x5-5000mah-find-my", "pin-mipow-power-tube-pro-10000mah", "pin-du-phong-10000mah-2-cap-30w"],
      },
    ],
    tips: [
      { q: "Dùng củ sạc công suất cao hơn có hại iPhone không?", a: "Không. Điện thoại và củ sạc tự thoả thuận công suất, iPhone chỉ nhận đúng mức nó cần." },
      { q: "Mua củ sạc có kèm cáp không?", a: "Phần lớn củ sạc ở shop không kèm cáp. Xem dòng Lưu ý trong từng sản phẩm, hoặc chọn thêm cáp ở mục Mua kèm." },
    ],
  },
  {
    slug: "sac-cho-laptop",
    title: "Sạc cho laptop cổng USB-C, MacBook",
    short: "Sạc cho laptop",
    posts: ["cu-sac-67w-sac-duoc-laptop-nao", "sac-gan-la-gi"],
    hint: "Củ 45W đến 100W, cáp",
    description: "Củ sạc 45W, 67W, 100W và cáp USB-C cho laptop, MacBook. Cách biết laptop có sạc được qua USB-C và cần bao nhiêu W. Ship COD toàn quốc.",
    intro: "Laptop phải nhận sạc qua cổng USB-C mới dùng được các củ sạc này. Xem số W in trên củ sạc theo máy, rồi chọn củ bằng hoặc cao hơn mức đó.",
    groups: [
      {
        title: "Củ sạc",
        text: "Laptop mỏng nhẹ thường cần khoảng 45W đến 67W. Máy lớn hơn nên xem củ 100W.",
        slugs: ["cu-sac-anker-nano-100w-a2679", "cu-sac-baseus-picogo-ae11-67w", "bo-sac-toocki-67w-kem-o-ac", "cu-sac-ugreen-45w-x338"],
      },
      {
        title: "Cáp USB-C",
        text: "Cáp cũng giới hạn công suất. Cáp 60W chỉ tải được tối đa 60W, nên đi với củ 67W hoặc 100W thì chọn cáp 240W.",
        slugs: ["cap-anker-zolo-240w-1m8", "cap-ugreen-60w-c-c-1m", "cap-anker-a8753-60w-c-c"],
      },
    ],
    tips: [
      { q: "Làm sao biết laptop sạc được qua USB-C?", a: "Tìm biểu tượng sạc hoặc chữ PD cạnh cổng USB-C, hoặc tra thông số máy ở mục Power Delivery. Không chắc thì gửi tên máy cho shop xem giúp." },
      { q: "Củ sạc yếu hơn củ theo máy thì sao?", a: "Máy có thể sạc chậm, tụt pin khi làm việc nặng, hoặc không nhận sạc. Nên chọn công suất bằng hoặc cao hơn củ theo máy." },
      { q: "Laptop gaming có dùng được không?", a: "Đa số laptop gaming cần nhiều hơn 100W, nên các củ này không thay được củ theo máy." },
    ],
  },
  {
    slug: "pin-du-phong-di-may-bay",
    title: "Pin dự phòng mang lên máy bay: chọn loại nào?",
    short: "Pin đi máy bay",
    posts: ["cach-chon-sac-du-phong"],
    hint: "Dưới 100Wh, để xách tay",
    description: "Pin dự phòng dưới 100Wh để mang lên máy bay: cách đổi mAh sang Wh, số lượng được mang và lưu ý khi bay. Ship COD toàn quốc.",
    intro: "Hàng không tính pin theo Wh, không theo mAh. Mức an toàn để chọn là không quá 100Wh. Pin 10.000mAh khoảng 37Wh và 20.000mAh khoảng 74Wh, đều dưới mức này.",
    groups: [
      {
        title: "Gọn nhẹ 5.000mAh",
        text: "Khoảng 18,5Wh. Hít lưng điện thoại có MagSafe, hợp chuyến đi trong ngày.",
        slugs: ["pin-magsafe-anker-a1618", "pin-veger-x5-5000mah-find-my", "pin-magsafe-sieu-mong-5000mah-20w"],
      },
      {
        title: "Vừa đủ 10.000mAh",
        text: "Khoảng 37Wh. Cân bằng giữa dung lượng và cân nặng, hợp chuyến 1 đến 2 ngày.",
        slugs: ["pin-anker-523-slim-10000mah", "pin-ugreen-10000mah-22w5", "pin-magsafe-nohon-10000mah", "pin-du-phong-10000mah-2-cap-30w", "pin-qi2-10000mah-m02b-25w"],
      },
      {
        title: "Dùng lâu 20.000mAh",
        text: "Khoảng 74Wh. Hợp chuyến dài ngày hoặc dùng chung nhiều máy.",
        slugs: ["pin-du-phong-momax-ip78-20000mah", "pin-du-phong-20000mah-kem-2-cap"],
      },
    ],
    tips: [
      { q: "Cần nhớ gì khi mang pin lên máy bay?", a: "Mỗi khách mang tối đa 2 cục. Để trong hành lý xách tay, không ký gửi. Khi bay, giữ pin bên người hoặc ở túi ghế, không để trên ngăn hành lý phía trên. Không dùng hay sạc pin trong chuyến bay." },
      { q: "Cách đổi mAh sang Wh?", a: "Wh = mAh × 3,7 ÷ 1000. Nếu thân pin có in sẵn số Wh thì lấy số đó làm chuẩn." },
      { q: "Hãng nào cũng giống nhau không?", a: "Không. Có hãng chặt hơn và quy định hay thay đổi, nên xem trang web của hãng trước ngày bay. Thông tin ở đây cập nhật ngày 02/01/2027." },
    ],
  },
  {
    slug: "qua-duoi-200k",
    title: "Quà tặng công nghệ dưới 200k",
    short: "Quà dưới 200k",
    posts: ["sac-gan-la-gi"],
    hint: "Nhỏ gọn, dùng hằng ngày",
    description: "Gợi ý quà tặng công nghệ dưới 200.000đ: củ sạc mini, combo củ sạc, cáp kiêm giá đỡ. Ship COD toàn quốc, kiểm tra trước khi nhận.",
    intro: "Quà nhỏ mà người nhận dùng được hằng ngày. Tất cả món dưới đây có giá từ 200.000đ trở xuống.",
    maxPrice: 200000,
    groups: [
      {
        title: "Củ sạc nhỏ gọn",
        text: "Dễ tặng vì hầu như ai cũng cần. Người nhận dùng iPhone hay Android đều được.",
        slugs: ["cu-sac-anker-20w-zolo", "cu-sac-voltme-revo-30-mini2", "cu-sac-voltme-revo-35-duo", "combo-2-cu-sac-voltme-revo-20-duo-lite"],
      },
      {
        title: "Cáp và phụ kiện",
        text: "Hợp làm quà kèm, hoặc ghép với một củ sạc thành bộ.",
        slugs: ["cap-c-to-c-kiem-gia-do-60w", "cap-ugreen-60w-c-c-1m", "cap-sac-3-dau-drapow-cz33", "day-am-thanh-ugreen-av112"],
      },
    ],
    tips: [
      { q: "Shop có gói quà không?", a: "Bạn nhắn shop trước khi đặt để hỏi về gói quà và tình trạng hộp của từng món." },
      { q: "Không biết người nhận dùng máy gì?", a: "Chọn củ sạc USB-C, hoặc cáp DRAPOW 3 đầu dùng được cho cả Lightning, Type-C và Micro USB." },
    ],
  },
];

export const needPath = (n: { slug: string }) => `/nhu-cau/${n.slug}`;
