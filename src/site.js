'use strict';

/**
 * Thông tin công ty. Sửa ở đây là đổi trên toàn website.
 */
const site = {
  name: 'Đồng phục Bắc Kạn',
  tagline: 'May đồng phục theo yêu cầu',
  url: (process.env.SITE_URL || 'https://dongphuc-backan.onrender.com').replace(/\/+$/, ''),
  domain: new URL(process.env.SITE_URL || 'https://dongphuc-backan.onrender.com').host,
  // Mã xác minh Google Search Console (phần content của thẻ meta google-site-verification).
  // Đặt trong render.yaml, biến GOOGLE_SITE_VERIFICATION.
  googleVerification: process.env.GOOGLE_SITE_VERIFICATION || '',
  hotline: { display: '0968 947 251', tel: '0968947251' },
  zalo: { display: '0968 947 251', link: 'https://zalo.me/0968947251' },
  cskh: { display: '0208 2483 666', tel: '02082483666' },
  email: 'Sales@dongphuchongha.com',
  hours: '7:30 – 17:30',
  hoursSchema: 'Mo-Sa 07:30-17:30',
  stores: [
    {
      city: 'Hà Nội',
      address: '21-23 Nguyễn Công Hoan, Ba Đình, Hà Nội',
      region: 'Hà Nội',
    },
    {
      city: 'TP. Hồ Chí Minh',
      address: '163 Hai Bà Trưng, Phường 6, Quận 3, TP. Hồ Chí Minh',
      region: 'TP. Hồ Chí Minh',
    },
    {
      city: 'Thái Nguyên',
      address: 'Tổ 8, phường Quyết Thắng, Thái Nguyên',
      region: 'Thái Nguyên',
    },
  ],
};

site.stores.forEach((s) => {
  s.mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address);
});

/** Ảnh Unsplash dùng tạm. Thay bằng ảnh thật trong public/img rồi đổi đường dẫn. */
function img(id, w, h) {
  if (!id) return '';
  if (id.startsWith('/')) return id; // ảnh của bạn trong thư mục public
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=75`;
}

const quoteOptions = {
  loai: [
    'Công sở và doanh nghiệp',
    'Học sinh và mầm non',
    'Bảo hộ lao động',
    'Nhà hàng, khách sạn, y tế',
    'Khác',
  ],
  soluong: ['Dưới 50 bộ', '50 – 200 bộ', '200 – 500 bộ', 'Trên 500 bộ'],
};

/** Lựa chọn nhanh trong khung chat tư vấn (góc dưới bên phải mọi trang). */
const chatOptions = {
  loai: ['Áo polo', 'Áo phông', 'Sơ mi', 'Áo khoác', 'Áo lớp, học sinh', 'Bảo hộ lao động', 'Nhà hàng, khách sạn', 'Spa, y tế', 'Loại khác'],
  soluong: [...quoteOptions.soluong, 'Chưa biết'],
};

module.exports = { site, img, quoteOptions, chatOptions };
