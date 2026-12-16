'use strict';
/**
 * Bộ sưu tập mẫu đồng phục, dựng tự động từ kho ảnh tự chụp (content/kho-anh.json).
 *
 * - Mỗi "mẫu" là một nhóm ảnh cùng thiết kế: /img/kho/<ngành>/<tên-mẫu>-1.jpg, -2.jpg ...
 * - Mỗi mẫu được xếp vào MỘT danh mục theo từ khoá trong tên (mo_ta). Thứ tự luật trong
 *   DANH_MUC là thứ tự ưu tiên: luật đầu tiên khớp sẽ được dùng.
 * - Ảnh nhỏ cho thẻ mẫu nằm ở /img/kho-nho/... (tạo bằng `npm run anh-nho`).
 *   Thiếu ảnh nhỏ thì dùng ảnh gốc.
 */
const fs = require('fs');
const path = require('path');
const { KHO_JSON } = require('./posts');

const PUBLIC = path.join(__dirname, '..', 'public');
const MOI_TRANG = 12;

/** Danh mục mẫu. `loai` khớp với ô "Loại đồng phục" trong form báo giá. */
const DANH_MUC = [
  {
    slug: 'dong-phuc-spa-tham-my-vien', name: 'Đồng phục spa, thẩm mỹ viện', loai: 'Nhà hàng, khách sạn, y tế',
    intro: 'Bộ spa, đồng phục gội đầu dưỡng sinh, thẩm mỹ viện bằng vải cotton lạnh mềm, ít nhăn, thêu logo theo yêu cầu.',
    khop: (t) => /spa|gội đầu|massage|thẩm mỹ|y tế|điều dưỡng|blouse/.test(t),
  },
  {
    slug: 'dong-phuc-bao-ho-lao-dong', name: 'Đồng phục bảo hộ lao động', loai: 'Bảo hộ lao động',
    intro: 'Quần áo bảo hộ, gile phản quang cho công nhân, kỹ sư, xưởng sản xuất. Vải dày, đường may chắc, phối phản quang theo yêu cầu.',
    khop: (t, n) => n === 'bao-ho-lao-dong' || /bảo hộ|phản quang|kỹ sư|công nhân/.test(t),
  },
  {
    slug: 'dong-phuc-ao-khoac', name: 'Đồng phục áo khoác', loai: 'Công sở và doanh nghiệp',
    intro: 'Áo khoác gió, áo khoác hai lớp cho công ty, đội nhóm và học sinh. In hoặc thêu logo trước ngực, sau lưng.',
    khop: (t) => /khoác/.test(t),
  },
  {
    slug: 'ao-lop-dong-phuc-hoc-sinh', name: 'Áo lớp, đồng phục học sinh', loai: 'Học sinh và mầm non',
    intro: 'Áo lớp, áo họp lớp kiểu polo và oversize, đồng phục trường mầm non, tiểu học. In tên, hình lớp theo thiết kế riêng.',
    khop: (t, n) => n === 'hoc-sinh-mam-non' || /áo lớp|họp lớp|kỷ yếu|mầm non|mẫu giáo|học sinh|trường/.test(t),
  },
  {
    slug: 'dong-phuc-ao-bep', name: 'Đồng phục áo bếp', loai: 'Nhà hàng, khách sạn, y tế',
    intro: 'Áo bếp, bộ đầu bếp bằng kaki, kate chịu nhiệt, dễ giặt sạch dầu mỡ.',
    khop: (t) => /bếp/.test(t),
  },
  {
    slug: 'tap-de', name: 'Tạp dề', loai: 'Nhà hàng, khách sạn, y tế',
    intro: 'Tạp dề dài, tạp dề ngắn, tạp dề chữ H cho quán cà phê, nhà hàng, tiệm bánh. In, thêu logo quán.',
    khop: (t) => /^tạp dề/.test(t),
  },
  {
    slug: 'dong-phuc-nha-hang-khach-san', name: 'Đồng phục nhà hàng, khách sạn', loai: 'Nhà hàng, khách sạn, y tế',
    intro: 'Đồng phục phục vụ, lễ tân, gile, áo kèm tạp dề cho nhà hàng, quán cà phê, khách sạn.',
    khop: (t, n) => n === 'nha-hang-khach-san-y-te' || /nhà hàng|khách sạn|lễ tân|phục vụ|tạp dề|gile|tạp vụ|bà ba|váy/.test(t),
  },
  {
    slug: 'ao-so-mi-dong-phuc-cong-so', name: 'Áo sơ mi đồng phục công sở', loai: 'Công sở và doanh nghiệp',
    intro: 'Sơ mi nam nữ tay dài, tay ngắn bằng kate, lụa, vải Hàn. Thêu logo ngực, may theo số đo.',
    khop: (t) => /sơ mi|kate|vest/.test(t),
  },
  {
    slug: 'ao-phong-dong-phuc-co-tron', name: 'Áo phông đồng phục cổ tròn', loai: 'Công sở và doanh nghiệp',
    intro: 'Áo phông, áo thun cổ tròn cho công ty, sự kiện, đội nhóm. In logo, in chữ theo yêu cầu.',
    khop: (t) => !/polo/.test(t) && /không cổ|ko cổ|cổ tròn|phông|thun|freesize|oversize/.test(t),
  },
  {
    slug: 'ao-polo-dong-phuc-cong-ty', name: 'Áo polo đồng phục công ty', loai: 'Công sở và doanh nghiệp',
    intro: 'Áo polo có cổ cho nhân viên văn phòng, cửa hàng, sự kiện. Phối màu cổ, bo tay, thêu hoặc in logo.',
    khop: () => true,
  },
];

/** Thứ tự hiện ở cột danh mục. */
const THU_TU = [
  'ao-polo-dong-phuc-cong-ty', 'ao-phong-dong-phuc-co-tron', 'ao-so-mi-dong-phuc-cong-so', 'dong-phuc-ao-khoac',
  'ao-lop-dong-phuc-hoc-sinh', 'dong-phuc-bao-ho-lao-dong',
  'dong-phuc-nha-hang-khach-san', 'dong-phuc-ao-bep', 'tap-de', 'dong-phuc-spa-tham-my-vien',
];

function anhNho(anh) {
  const nho = anh.replace('/img/kho/', '/img/kho-nho/');
  return fs.existsSync(path.join(PUBLIC, nho)) ? nho : anh;
}

let cache = null;
function build() {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const kho = JSON.parse(fs.readFileSync(KHO_JSON, 'utf8')).anh || [];

  const nhom = new Map();
  for (const a of kho) {
    const key = a.anh.replace(/-\d+\.jpg$/, '');
    if (!nhom.has(key)) nhom.set(key, { key, name: a.mo_ta, nganh: a.nganh, anh: [] });
    nhom.get(key).anh.push(a);
  }

  const danhMuc = THU_TU.map((s) => ({ ...DANH_MUC.find((d) => d.slug === s), mau: [] }));
  const bySlug = new Map(danhMuc.map((d) => [d.slug, d]));
  const slugDaDung = new Set();
  const tatCa = [];

  for (const g of nhom.values()) {
    g.anh.sort((x, y) => +x.anh.match(/-(\d+)\.jpg$/)[1] - +y.anh.match(/-(\d+)\.jpg$/)[1]);
    const t = g.name.normalize('NFC').toLowerCase();
    const dm = bySlug.get(DANH_MUC.find((d) => d.khop(t, g.nganh)).slug);
    let slug = path.posix.basename(g.key);
    if (slugDaDung.has(slug)) slug = `${slug}-${path.posix.basename(path.posix.dirname(g.key))}`;
    slugDaDung.add(slug);
    const cover = g.anh[0];
    const mau = {
      slug, name: g.name, danhMuc: dm, anh: g.anh,
      cover: cover.anh, thumb: anhNho(cover.anh), rong: cover.rong, cao: cover.cao,
      href: `/mau-dong-phuc/${dm.slug}/${slug}`,
    };
    dm.mau.push(mau);
    tatCa.push(mau);
  }
  // Mẫu nhiều ảnh lên trước (thường là mẫu chụp kỹ, đẹp), sau đó theo tên.
  const theoTen = (a, b) => b.anh.length - a.anh.length || a.name.localeCompare(b.name, 'vi');
  danhMuc.forEach((d) => d.mau.sort(theoTen));
  // "Tất cả mẫu": xen kẽ các danh mục để trang đầu có đủ loại.
  const xenKe = [];
  for (let i = 0; xenKe.length < tatCa.length; i++) danhMuc.forEach((d) => { if (d.mau[i]) xenKe.push(d.mau[i]); });

  cache = { danhMuc: danhMuc.filter((d) => d.mau.length), bySlug, tatCa: xenKe };
  return cache;
}

/** Cắt danh sách theo trang (trang bắt đầu từ 1). Trả về null nếu trang không tồn tại. */
function phanTrang(list, trang) {
  const tong = Math.max(1, Math.ceil(list.length / MOI_TRANG));
  const so = trang === undefined ? 1 : Number(trang);
  if (!Number.isInteger(so) || so < 1 || so > tong) return null;
  return { items: list.slice((so - 1) * MOI_TRANG, so * MOI_TRANG), trang: so, tong, tu: (so - 1) * MOI_TRANG + 1, den: Math.min(so * MOI_TRANG, list.length), dem: list.length };
}

module.exports = { build, phanTrang, MOI_TRANG };
