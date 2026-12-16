'use strict';

/**
 * Danh mục đồng phục. Mỗi sản phẩm có:
 *   slug, name, desc (một dòng), details (đoạn mô tả), materials, image (id ảnh Unsplash hoặc /img/ten-anh.jpg), alt
 * Ảnh lấy từ kho ảnh tự chụp public/img/kho (xem content/kho-anh.json). Riêng "Vest công sở" và "Bộ bảo hộ liền thân" còn dùng ảnh tạm Unsplash.
 */
const categories = [
  {
    slug: 'cong-so-doanh-nghiep',
    name: 'Công sở và doanh nghiệp',
    short: 'Sơ mi, áo polo, áo thun, áo khoác đồng phục',
    title: 'Đồng phục công sở và doanh nghiệp',
    intro: 'Đồng phục cho văn phòng, cửa hàng, showroom và sự kiện công ty. Chọn kiểu dáng lịch sự, vải thoáng mát để mặc cả ngày, thêu hoặc in logo theo nhận diện thương hiệu.',
    cover: '/img/kho/cong-so/dong-phuc-polo-xanh-doan-1.jpg',
    coverAlt: 'Ba nhân viên mặc áo polo đồng phục xanh',
    products: [
      { slug: 'ao-polo-dong-phuc', name: 'Áo polo đồng phục', desc: 'Cá sấu cotton, thêu logo ngực trái', materials: 'Cá sấu cotton, cá sấu poly, cotton co giãn', image: '/img/kho/cong-so/polo-cam-phoi-vien-trang-1.jpg', alt: 'Nam và nữ mặc áo polo đồng phục màu cam' },
      { slug: 'so-mi-cong-so-nam', name: 'Sơ mi công sở', desc: 'Kate, cotton; dài tay hoặc ngắn tay', materials: 'Kate Mỹ, kate lụa, cotton', image: '/img/kho/cong-so/ao-so-mi-vai-kate-ao-may-tui-nguc-va-theu-logo-va-1.jpg', alt: 'Nam nhân viên mặc sơ mi xanh dài tay thêu logo ngực' },
      { slug: 'so-mi-cong-so-nu', name: 'Sơ mi nữ công sở', desc: 'Form ôm nhẹ, cổ đức hoặc cổ nơ', materials: 'Lụa, kate lụa, cotton', image: '/img/kho/cong-so/so-mi-xanh-tay-dai-phoi-co-va-bo-tay-trang-1.jpg', alt: 'Hai nhân viên nữ mặc sơ mi xanh phối cổ và măng sét trắng' },
      { slug: 'vest-cong-so', name: 'Vest công sở', desc: 'May đo theo số đo từng người', materials: 'Tuyết mưa, cashmere pha', image: '1696960190591-60d693f4d50d', alt: 'Nhân viên nữ mặc vest cầm máy tính xách tay' },
      { slug: 'ao-thun-co-tron', name: 'Áo thun cổ tròn in logo', desc: 'Cho team building, sự kiện, ra mắt sản phẩm', materials: 'Cotton 100%, cotton 4 chiều', image: '/img/kho/cong-so/ao-phong-ko-co-do-do-1.jpg', alt: 'Hai bạn nữ mặc áo thun đồng phục màu đỏ đô' },
      { slug: 'ao-khoac-dong-phuc', name: 'Áo khoác đồng phục', desc: 'Gió hai lớp, nỉ, có lót', materials: 'Vải gió, nỉ bông, dù', image: '/img/kho/cong-so/ao-khoac-gio-do-phoi-den-va-trang-1.jpg', alt: 'Áo khoác gió đỏ phối đen đồng phục' },
    ],
  },
  {
    slug: 'hoc-sinh-mam-non',
    name: 'Học sinh và mầm non',
    short: 'Đồng phục trường, mầm non, áo lớp',
    title: 'Đồng phục học sinh và mầm non',
    intro: 'Đồng phục cho trường mầm non, tiểu học, THCS và THPT, cùng áo lớp, áo họp lớp. Ưu tiên vải mềm, thấm hút, đường may chắc để các em vận động thoải mái.',
    cover: '/img/kho/cong-so/ao-phong-xanh-doan-freesize-2.jpg',
    coverAlt: 'Hai bạn trẻ mặc áo thun đồng phục xanh',
    products: [
      { slug: 'dong-phuc-mam-non', name: 'Đồng phục mầm non', desc: 'Vải mềm, màu tươi, kèm mũ đồng bộ', materials: 'Cotton, thun lạnh', image: '/img/kho/hoc-sinh/dong-phuc-truong-mau-giao-trang-cotton-phoi-vang-2.jpg', alt: 'Đồng phục trường mẫu giáo áo trắng phối cổ vàng' },
      { slug: 'dong-phuc-tieu-hoc', name: 'Đồng phục tiểu học', desc: 'Sơ mi, quần âu, váy, thêu logo trường', materials: 'Kate, kaki mềm', image: '/img/kho/cong-so/so-mi-xanh-ngan-tay-kem-no-do-2.jpg', alt: 'Hai bạn nữ mặc sơ mi xanh, thắt nơ đỏ' },
      { slug: 'dong-phuc-thcs-thpt', name: 'Đồng phục THCS, THPT', desc: 'Sơ mi, áo thể dục, áo khoác mùa đông', materials: 'Kate, cotton, nỉ', image: '/img/kho/cong-so/ao-so-mi-nu-coc-tay-vai-kate-bong-ao-co-may-li-qua-1.jpg', alt: 'Nữ sinh mặc sơ mi trắng cộc tay và chân váy đen' },
      { slug: 'ao-polo-hoc-sinh', name: 'Áo polo học sinh', desc: 'Áo thể dục, áo ngoại khóa', materials: 'Cá sấu cotton', image: '/img/kho/hoc-sinh/ao-hop-lop-trang-phoi-xanh-bich-1.jpg', alt: 'Nữ sinh mặc áo polo trắng phối cổ xanh, cầm sách' },
      { slug: 'ao-lop-hop-lop', name: 'Áo lớp, áo họp lớp', desc: 'In tên lớp, khẩu hiệu, hình riêng', materials: 'Cotton 100%, thun lạnh', image: '/img/kho/hoc-sinh/ao-lop-cam-oversize-1.jpg', alt: 'Hai bạn trẻ mặc áo lớp màu cam in hình' },
    ],
  },
  {
    slug: 'bao-ho-lao-dong',
    name: 'Bảo hộ lao động',
    short: 'Quần áo bảo hộ, áo phản quang, mũ',
    title: 'Đồng phục bảo hộ lao động',
    intro: 'Quần áo bảo hộ cho nhà máy, công trình, kho vận và kỹ thuật. Vải dày, bền, may gia cố ở các điểm chịu lực, có dải phản quang khi làm việc ngoài trời hoặc ban đêm.',
    cover: '/img/kho/bao-ho/dong-phuc-gile-bao-ho-xanh-doan-2.jpg',
    coverAlt: 'Thợ mặc gile bảo hộ xanh đứng cạnh máy thêu',
    products: [
      { slug: 'ao-phan-quang', name: 'Áo phản quang', desc: 'Dải phản quang bản lớn, in tên đơn vị', materials: 'Lưới, vải dù', image: '/img/kho/bao-ho/dong-phuc-gile-bao-ho-xanh-doan-1.jpg', alt: 'Áo gile bảo hộ xanh có dải phản quang' },
      { slug: 'quan-ao-bao-ho-cong-nhan', name: 'Quần áo bảo hộ công nhân', desc: 'Kaki dày, nhiều túi, gia cố đường may', materials: 'Kaki liên doanh, kaki 65/35', image: '/img/kho/bao-ho/bo-bao-ho-lao-dong-mau-xam-phoi-vang-quan-co-2-tui-3.jpg', alt: 'Công nhân mặc bộ bảo hộ xám phối vàng' },
      { slug: 'bo-bao-ho-lien-than', name: 'Bộ bảo hộ liền thân', desc: 'Cho xưởng cơ khí, bảo dưỡng, vệ sinh công nghiệp', materials: 'Kaki, vải pangrim', image: '1681812508658-12c52bf91fd8', alt: 'Công nhân mặc bộ bảo hộ liền thân màu xanh' },
      { slug: 'dong-phuc-ky-su', name: 'Đồng phục kỹ sư công trình', desc: 'Áo sơ mi kaki, áo gile kỹ thuật', materials: 'Kaki, kate', image: '/img/kho/bao-ho/dong-phuc-gile-luoi-bao-ho-mau-long-chuot-2.jpg', alt: 'Kỹ thuật viên mặc gile bảo hộ xám bên máy thêu' },
      { slug: 'dong-phuc-xuong-san-xuat', name: 'Đồng phục xưởng sản xuất', desc: 'Áo thun, áo khoác nhẹ theo màu từng tổ', materials: 'Cotton, cá sấu poly', image: '/img/kho/bao-ho/dong-phuc-bao-ho-xanh-doan-phoi-ghi-xam-3.jpg', alt: 'Đồng phục xưởng màu xanh phối be tại xưởng may' },
      { slug: 'ao-bao-ho-ky-thuat', name: 'Áo bảo hộ kỹ thuật', desc: 'Phối dải phản quang ở tay và thân', materials: 'Kaki, vải pangrim', image: '/img/kho/bao-ho/dong-phuc-gile-bao-ho-xanh-den-4.jpg', alt: 'Áo bảo hộ kỹ thuật xanh đen có dải phản quang' },
    ],
  },
  {
    slug: 'nha-hang-khach-san-y-te',
    name: 'Nhà hàng, khách sạn, y tế',
    short: 'Áo bếp, tạp dề, lễ tân, blouse, spa',
    title: 'Đồng phục nhà hàng, khách sạn, y tế',
    intro: 'Đồng phục cho bếp, phục vụ, lễ tân, buồng phòng, phòng khám và spa. Vải chống nhăn, dễ giặt, chịu được giặt nhiều lần mà vẫn giữ màu và form.',
    cover: '/img/kho/nha-hang-y-te/dong-phuc-tap-de-nau-1.jpg',
    coverAlt: 'Hai nhân viên quán cà phê đeo tạp dề nâu',
    products: [
      { slug: 'ao-bep', name: 'Áo bếp', desc: 'Hai hàng cúc, vải chịu nhiệt, thấm hút', materials: 'Kate, kaki mềm', image: '/img/kho/nha-hang-y-te/ao-bep-do-do-coc-tay-phoi-co-vang-bo-tay-ne-vang-v-1.jpg', alt: 'Đầu bếp mặc áo bếp đỏ phối cổ vàng' },
      { slug: 'dong-phuc-dau-bep', name: 'Bộ đồng phục đầu bếp', desc: 'Áo, mũ, tạp dề đồng bộ', materials: 'Kate, kaki', image: '/img/kho/nha-hang-y-te/ao-bep-vai-kaki-mau-den-coc-tay-1.jpg', alt: 'Đầu bếp mặc áo bếp đen và tạp dề' },
      { slug: 'tap-de', name: 'Tạp dề', desc: 'Tạp dề yếm, tạp dề ngang, in thêu logo', materials: 'Kaki, canvas, vải bò', image: '/img/kho/nha-hang-y-te/dong-phuc-mau-be-tap-de-nau-1.jpg', alt: 'Hai nhân viên đeo tạp dề nâu đồng bộ' },
      { slug: 'dong-phuc-phuc-vu', name: 'Đồng phục phục vụ', desc: 'Áo phông, sơ mi phục vụ nhà hàng, quán cà phê', materials: 'Cotton, kate', image: '/img/kho/nha-hang-y-te/tap-de-den-dai-phoi-vang-1.jpg', alt: 'Nhân viên phục vụ mặc áo polo đen và tạp dề' },
      { slug: 'dong-phuc-le-tan', name: 'Đồng phục lễ tân', desc: 'Vest, sơ mi, áo dài cách tân', materials: 'Tuyết mưa, lụa', image: '/img/kho/nha-hang-y-te/ao-gile-den-vien-vang-ao-2-lop-ao-co-may-ly-1.jpg', alt: 'Nhân viên lễ tân mặc gile đen viền vàng' },
      { slug: 'dong-phuc-y-te', name: 'Đồng phục y tế', desc: 'Bộ scrubs, blouse bác sĩ, điều dưỡng', materials: 'Kate silk, vải co giãn kháng khuẩn', image: '/img/kho/nha-hang-y-te/bo-spa-vai-cotton-lanh-han-mau-xanh-la-1.jpg', alt: 'Bộ đồng phục cổ tim màu xanh lá' },
      { slug: 'dong-phuc-dieu-duong', name: 'Đồng phục điều dưỡng', desc: 'Màu nhẹ, nhiều túi tiện dụng', materials: 'Kate silk, cotton pha', image: '/img/kho/nha-hang-y-te/bo-spa-vai-cotton-lanh-han-mau-tim-than-phoi-mau-x-1.jpg', alt: 'Đồng phục áo xanh than phối viền xanh nhạt' },
      { slug: 'dong-phuc-spa', name: 'Đồng phục spa, thẩm mỹ viện', desc: 'Form gọn, màu nhã, vải mát', materials: 'Kate silk, lụa', image: '/img/kho/nha-hang-y-te/bo-spa-vai-cotton-lanh-han-mau-so-7-theu-logo-1.jpg', alt: 'Nhân viên spa mặc áo xanh cổ vạt chéo' },
    ],
  },
];

const bySlug = new Map(categories.map((c) => [c.slug, c]));

/** Sản phẩm nổi bật ở trang chủ: [slug danh mục, slug sản phẩm] */
const featuredRefs = [
  ['cong-so-doanh-nghiep', 'ao-polo-dong-phuc'],
  ['cong-so-doanh-nghiep', 'so-mi-cong-so-nam'],
  ['bao-ho-lao-dong', 'ao-phan-quang'],
  ['nha-hang-khach-san-y-te', 'dong-phuc-y-te'],
];

function featured() {
  return featuredRefs.map(([c, p]) => {
    const cat = bySlug.get(c);
    return { ...cat.products.find((x) => x.slug === p), category: cat };
  });
}

/** Mẫu đồng phục tiêu biểu ở trang chủ: tên, đường dẫn, ảnh trong kho ảnh tự chụp */
const tieuBieu = [
  { name: 'Áo polo đồng phục công ty', href: '/san-pham/cong-so-doanh-nghiep/ao-polo-dong-phuc', image: '/img/kho/cong-so/polo-xanh-3.jpg', alt: 'Hai nhân viên nữ mặc áo polo xanh dương, giơ ngón tay cái' },
  { name: 'Sơ mi đồng phục công sở', href: '/san-pham/cong-so-doanh-nghiep/so-mi-cong-so-nu', image: '/img/kho/cong-so/ao-so-mi-vai-kate-mau-xanh-3.jpg', alt: 'Hai nữ nhân viên mặc sơ mi xanh vải kate với chân váy đen' },
  { name: 'Áo khoác đồng phục', href: '/san-pham/cong-so-doanh-nghiep/ao-khoac-dong-phuc', image: '/img/kho/cong-so/dong-phuc-ao-khoac-xanh-ya-phoi-xanh-doan-2.jpg', alt: 'Một nam một nữ mặc áo khoác gió xanh phối xanh đậm' },
  { name: 'Áo lớp, áo họp lớp', href: '/san-pham/hoc-sinh-mam-non/ao-lop-hop-lop', image: '/img/kho/hoc-sinh/ao-hop-lop-do-phoi-co-trang-in-hinh-1.jpg', alt: 'Đôi bạn mặc áo lớp đỏ in chữ sau lưng, cổ trắng' },
  { name: 'Đồng phục học sinh, mầm non', href: '/san-pham/hoc-sinh-mam-non', image: '/img/kho/hoc-sinh/dong-phuc-truong-mau-giao-trang-cotton-phoi-vang-1.jpg', alt: 'Hai cô giáo mặc áo polo trắng phối cổ vàng cạnh cây thông' },
  { name: 'Đồng phục bảo hộ lao động', href: '/san-pham/bao-ho-lao-dong', image: '/img/kho/bao-ho/dong-phuc-bao-ho-xanh-doan-phoi-ghi-xam-4.jpg', alt: 'Thợ mặc áo bảo hộ xanh phối ghi xám có dải phản quang tại xưởng' },
  { name: 'Đồng phục nhà hàng, khách sạn', href: '/san-pham/nha-hang-khach-san-y-te', image: '/img/kho/nha-hang-y-te/tap-de-dai-vai-kaki-den-phoi-do-2.jpg', alt: 'Hai nhân viên phục vụ mặc áo đen phối đỏ với tạp dề dài' },
  { name: 'Đồng phục spa, y tế', href: '/san-pham/nha-hang-khach-san-y-te/dong-phuc-spa', image: '/img/kho/nha-hang-y-te/bo-spa-vai-cotton-lanh-han-mau-tim-than-phoi-mau-x-2.jpg', alt: 'Nhân viên spa mặc bộ cotton lạnh tím than phối xanh' },
];

module.exports = { categories, bySlug, featured, tieuBieu };
