'use strict';

/**
 * Danh mục đồng phục. Mỗi sản phẩm có:
 *   slug, name, desc (một dòng), details (đoạn mô tả), materials, image (id ảnh Unsplash hoặc /img/ten-anh.jpg), alt
 * Ảnh hiện là ảnh tạm từ Unsplash.
 */
const categories = [
  {
    slug: 'cong-so-doanh-nghiep',
    name: 'Công sở và doanh nghiệp',
    short: 'Sơ mi, áo polo, áo thun, áo khoác đồng phục',
    title: 'Đồng phục công sở và doanh nghiệp',
    intro: 'Đồng phục cho văn phòng, cửa hàng, showroom và sự kiện công ty. Chọn kiểu dáng lịch sự, vải thoáng mát để mặc cả ngày, thêu hoặc in logo theo nhận diện thương hiệu.',
    cover: '1758518731468-98e90ffd7430',
    coverAlt: 'Nhóm nhân viên văn phòng mặc đồng phục công sở',
    products: [
      { slug: 'ao-polo-dong-phuc', name: 'Áo polo đồng phục', desc: 'Cá sấu cotton, thêu logo ngực trái', materials: 'Cá sấu cotton, cá sấu poly, cotton co giãn', image: '1720514496268-44bb31c03815', alt: 'Ba áo polo đồng phục xếp cạnh nhau' },
      { slug: 'so-mi-cong-so-nam', name: 'Sơ mi công sở', desc: 'Kate, cotton; dài tay hoặc ngắn tay', materials: 'Kate Mỹ, kate lụa, cotton', image: '1489987707025-afc232f7ea0f', alt: 'Áo sơ mi nhiều màu treo trên giá' },
      { slug: 'so-mi-cong-so-nu', name: 'Sơ mi nữ công sở', desc: 'Form ôm nhẹ, cổ đức hoặc cổ nơ', materials: 'Lụa, kate lụa, cotton', image: '1758599543125-0a927f1d7a3b', alt: 'Nhân viên nữ mặc sơ mi xanh nhạt' },
      { slug: 'vest-cong-so', name: 'Vest công sở', desc: 'May đo theo số đo từng người', materials: 'Tuyết mưa, cashmere pha', image: '1696960190591-60d693f4d50d', alt: 'Nhân viên nữ mặc vest cầm máy tính xách tay' },
      { slug: 'ao-thun-co-tron', name: 'Áo thun cổ tròn in logo', desc: 'Cho team building, sự kiện, ra mắt sản phẩm', materials: 'Cotton 100%, cotton 4 chiều', image: '1620799139507-2a76f79a2f4d', alt: 'Áo thun trắng cổ tròn' },
      { slug: 'ao-khoac-dong-phuc', name: 'Áo khoác đồng phục', desc: 'Gió hai lớp, nỉ, có lót', materials: 'Vải gió, nỉ bông, dù', image: '1571867424485-369464ed33cc', alt: 'Áo khoác gió phối màu' },
    ],
  },
  {
    slug: 'hoc-sinh-mam-non',
    name: 'Học sinh và mầm non',
    short: 'Đồng phục trường, mầm non, áo lớp',
    title: 'Đồng phục học sinh và mầm non',
    intro: 'Đồng phục cho trường mầm non, tiểu học, THCS và THPT, cùng áo lớp, áo họp lớp. Ưu tiên vải mềm, thấm hút, đường may chắc để các em vận động thoải mái.',
    cover: '1729284440498-19b2295ac7bb',
    coverAlt: 'Học sinh mặc đồng phục xếp hàng trước trường',
    products: [
      { slug: 'dong-phuc-mam-non', name: 'Đồng phục mầm non', desc: 'Vải mềm, màu tươi, kèm mũ đồng bộ', materials: 'Cotton, thun lạnh', image: '1791034347482-782a5b658cd3', alt: 'Các bé mầm non mặc đồng phục và đội mũ trên bãi cỏ' },
      { slug: 'dong-phuc-tieu-hoc', name: 'Đồng phục tiểu học', desc: 'Sơ mi, quần âu, váy, thêu logo trường', materials: 'Kate, kaki mềm', image: '1698992939360-7a413b5419ce', alt: 'Học sinh nam mặc sơ mi, đeo cà vạt' },
      { slug: 'dong-phuc-thcs-thpt', name: 'Đồng phục THCS, THPT', desc: 'Sơ mi, áo thể dục, áo khoác mùa đông', materials: 'Kate, cotton, nỉ', image: '1591219233007-4ac041f8c2be', alt: 'Học sinh mặc đồng phục trên sân cỏ' },
      { slug: 'ao-polo-hoc-sinh', name: 'Áo polo học sinh', desc: 'Áo thể dục, áo ngoại khóa', materials: 'Cá sấu cotton', image: '1671438118097-479e63198629', alt: 'Áo polo trắng treo trên giá' },
      { slug: 'ao-lop-hop-lop', name: 'Áo lớp, áo họp lớp', desc: 'In tên lớp, khẩu hiệu, hình riêng', materials: 'Cotton 100%, thun lạnh', image: '1778426140719-26f148a046ce', alt: 'Áo thun trắng in chữ' },
    ],
  },
  {
    slug: 'bao-ho-lao-dong',
    name: 'Bảo hộ lao động',
    short: 'Quần áo bảo hộ, áo phản quang, mũ',
    title: 'Đồng phục bảo hộ lao động',
    intro: 'Quần áo bảo hộ cho nhà máy, công trình, kho vận và kỹ thuật. Vải dày, bền, may gia cố ở các điểm chịu lực, có dải phản quang khi làm việc ngoài trời hoặc ban đêm.',
    cover: '1652303518379-c0ef1c9fb2b1',
    coverAlt: 'Công nhân mặc áo phản quang tại công trình',
    products: [
      { slug: 'ao-phan-quang', name: 'Áo phản quang', desc: 'Dải phản quang bản lớn, in tên đơn vị', materials: 'Lưới, vải dù', image: '1662309376159-b95fb193d96b', alt: 'Áo phản quang và mũ bảo hộ treo trên tường' },
      { slug: 'quan-ao-bao-ho-cong-nhan', name: 'Quần áo bảo hộ công nhân', desc: 'Kaki dày, nhiều túi, gia cố đường may', materials: 'Kaki liên doanh, kaki 65/35', image: '1622612023350-b15f063eabe6', alt: 'Kỹ sư đội mũ bảo hộ, mặc áo phản quang' },
      { slug: 'bo-bao-ho-lien-than', name: 'Bộ bảo hộ liền thân', desc: 'Cho xưởng cơ khí, bảo dưỡng, vệ sinh công nghiệp', materials: 'Kaki, vải pangrim', image: '1681812508658-12c52bf91fd8', alt: 'Công nhân mặc bộ bảo hộ liền thân màu xanh' },
      { slug: 'dong-phuc-ky-su', name: 'Đồng phục kỹ sư công trình', desc: 'Áo sơ mi kaki, áo gile kỹ thuật', materials: 'Kaki, kate', image: '1774600166432-ba8ac640b318', alt: 'Hai kỹ sư nữ đội mũ bảo hộ, mặc đồng phục' },
      { slug: 'dong-phuc-xuong-san-xuat', name: 'Đồng phục xưởng sản xuất', desc: 'Áo thun, áo khoác nhẹ theo màu từng tổ', materials: 'Cotton, cá sấu poly', image: '1742535036852-6a13b900bd48', alt: 'Công nhân xưởng mặc đồng phục xanh' },
      { slug: 'ao-bao-ho-ky-thuat', name: 'Áo bảo hộ kỹ thuật', desc: 'Phối dải phản quang ở tay và thân', materials: 'Kaki, vải pangrim', image: '1735494032948-14ef288fc9d3', alt: 'Công nhân mặc áo bảo hộ có dải phản quang' },
    ],
  },
  {
    slug: 'nha-hang-khach-san-y-te',
    name: 'Nhà hàng, khách sạn, y tế',
    short: 'Áo bếp, tạp dề, lễ tân, blouse, spa',
    title: 'Đồng phục nhà hàng, khách sạn, y tế',
    intro: 'Đồng phục cho bếp, phục vụ, lễ tân, buồng phòng, phòng khám và spa. Vải chống nhăn, dễ giặt, chịu được giặt nhiều lần mà vẫn giữ màu và form.',
    cover: '1779591211588-f0302902a53f',
    coverAlt: 'Ba nhân viên nhà hàng mặc đồng phục đứng sau quầy',
    products: [
      { slug: 'ao-bep', name: 'Áo bếp', desc: 'Hai hàng cúc, vải chịu nhiệt, thấm hút', materials: 'Kate, kaki mềm', image: '1759521296013-559479e2a891', alt: 'Đầu bếp mặc áo bếp trắng' },
      { slug: 'dong-phuc-dau-bep', name: 'Bộ đồng phục đầu bếp', desc: 'Áo, mũ, tạp dề đồng bộ', materials: 'Kate, kaki', image: '1759701547204-fa63825f626a', alt: 'Đầu bếp trẻ mặc đồng phục cầm chảo' },
      { slug: 'tap-de', name: 'Tạp dề', desc: 'Tạp dề yếm, tạp dề ngang, in thêu logo', materials: 'Kaki, canvas, vải bò', image: '1742840255166-b576896fa0a6', alt: 'Hai nhân viên mặc tạp dề đồng bộ' },
      { slug: 'dong-phuc-phuc-vu', name: 'Đồng phục phục vụ', desc: 'Áo phông, sơ mi phục vụ nhà hàng, quán cà phê', materials: 'Cotton, kate', image: '1753351054581-783229e920fa', alt: 'Hai nhân viên quán cà phê đứng sau quầy' },
      { slug: 'dong-phuc-le-tan', name: 'Đồng phục lễ tân', desc: 'Vest, sơ mi, áo dài cách tân', materials: 'Tuyết mưa, lụa', image: '1724230758718-406bab979e67', alt: 'Nhân viên lễ tân đứng ở quầy đón khách' },
      { slug: 'dong-phuc-y-te', name: 'Đồng phục y tế', desc: 'Bộ scrubs, blouse bác sĩ, điều dưỡng', materials: 'Kate silk, vải co giãn kháng khuẩn', image: '1594824476967-48c8b964273f', alt: 'Nhân viên y tế mặc bộ scrubs xanh' },
      { slug: 'dong-phuc-dieu-duong', name: 'Đồng phục điều dưỡng', desc: 'Màu nhẹ, nhiều túi tiện dụng', materials: 'Kate silk, cotton pha', image: '1761234852472-85aeea9c3eac', alt: 'Điều dưỡng mặc đồng phục xanh lá đeo ống nghe' },
      { slug: 'dong-phuc-spa', name: 'Đồng phục spa, thẩm mỹ viện', desc: 'Form gọn, màu nhã, vải mát', materials: 'Kate silk, lụa', image: '1736289162890-78f1ff4f8bd3', alt: 'Hai nhân viên spa mặc đồng phục xanh' },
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

module.exports = { categories, bySlug, featured };
