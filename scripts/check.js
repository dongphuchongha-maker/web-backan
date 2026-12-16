'use strict';
/**
 * Kiểm tra nhanh: mở máy chủ trên cổng tạm, gọi mọi trang và API báo giá.
 * Chạy: npm run check
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.STORAGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'dpbk-check-'));
process.env.ADMIN_USER = 'kiemtra';
process.env.ADMIN_PASSWORD = 'matkhau-kiemtra';

const app = require('../server');
const { categories, bySlug } = require('../src/catalog');
const posts = require('../src/posts');

let failed = 0;
function ok(cond, msg) {
  if (cond) console.log('  ✓ ' + msg);
  else { failed++; console.log('  ✗ ' + msg); }
}

/** Kiểm tra từng file bài viết theo content/HUONG-DAN-VIET-BAI.md */
function checkKhoAnh() {
  if (!fs.existsSync(posts.KHO_JSON)) return;
  console.log('Kho ảnh:');
  let list;
  try { list = JSON.parse(fs.readFileSync(posts.KHO_JSON, 'utf8')).anh; } catch (e) { return ok(false, 'content/kho-anh.json không đọc được: ' + e.message); }
  const bad = list.filter((a) => !a.anh || !a.anh.startsWith('/img/kho/') || !fs.existsSync(path.join(__dirname, '..', 'public', a.anh)) || !a.mo_ta || !bySlug.get(a.nganh) || !(a.rong > 0 && a.cao > 0));
  ok(!bad.length, `${list.length} ảnh đều có file, mô tả, ngành và kích thước` + (bad.length ? ': lỗi ' + bad.slice(0, 5).map((a) => a.anh).join(', ') : ''));
  const tatCa = require('../src/mau').build().tatCa;
  const thieu = tatCa.filter((m) => m.thumb === m.cover);
  ok(!thieu.length, `${tatCa.length} mẫu đều có ảnh nhỏ` + (thieu.length ? `: thiếu ${thieu.length}, hãy chạy npm run anh-nho` : ''));
}

function checkPostFiles() {
  console.log('File bài viết:');
  const dir = posts.POSTS_DIR;
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')) : [];
  const knownImages = new Set();
  categories.forEach((c) => { knownImages.add(c.cover); c.products.forEach((p) => knownImages.add(p.image)); });
  const validPaths = new Set(['/', '/san-pham', '/tin-tuc', '/gioi-thieu', '/ho-tro', '/lien-he', '/bao-gia']);
  categories.forEach((c) => { validPaths.add('/san-pham/' + c.slug); c.products.forEach((p) => validPaths.add(`/san-pham/${c.slug}/${p.slug}`)); });
  files.forEach((f) => validPaths.add('/tin-tuc/' + (f.match(posts.FILE_RE) || [])[2]));
  validPaths.add('/mau-dong-phuc');
  require('../src/mau').build().danhMuc.forEach((d) => { validPaths.add('/mau-dong-phuc/' + d.slug); d.mau.forEach((m) => validPaths.add(m.href)); });
  const slugs = new Set();
  const imgOk = (v) => (v.startsWith('/img/') ? fs.existsSync(path.join(__dirname, '..', 'public', v)) : knownImages.has(v));
  const PRICE = /\d[\d.,]*\s*(đ(?![\p{L}])|đồng|vnđ|vnd|k(?![\p{L}])|nghìn|ngàn|triệu)|giá (chỉ|từ|rẻ nhất|ưu đãi)/iu;
  files.forEach((f) => {
    const name = 'content/tin-tuc/' + f;
    const m = f.match(posts.FILE_RE);
    if (!m) return ok(false, `${name}: tên file phải dạng YYYY-MM-DD-duong-dan.md`);
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const { data, body } = posts.parseFrontMatter(raw);
    const problems = [];
    if (slugs.has(m[2])) problems.push('trùng đường dẫn với bài khác');
    slugs.add(m[2]);
    if (!data.tieu_de) problems.push('thiếu tieu_de');
    else if (data.tieu_de.length > 90) problems.push('tieu_de quá dài');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.ngay || '')) problems.push('ngay phải dạng YYYY-MM-DD');
    if (!data.mo_ta) problems.push('thiếu mo_ta');
    else if (data.mo_ta.length > 200) problems.push('mo_ta dài quá 200 ký tự');
    if (data.nganh && !bySlug.get(data.nganh)) problems.push('nganh không có: ' + data.nganh);
    if (data.anh && !imgOk(String(data.anh))) problems.push('anh không tồn tại: ' + data.anh);
    if (/<\/?[a-z][^>]*>/i.test(body)) problems.push('có thẻ HTML trong bài');
    const price = (data.tieu_de + ' ' + data.mo_ta + ' ' + body).match(PRICE);
    if (price) problems.push('có vẻ ghi giá: "' + price[0] + '"');
    for (const lm of body.matchAll(/\]\((\/[^)\s#?]*)/g)) {
      const p = lm[1].replace(/\/+$/, '') || '/';
      if (p.startsWith('/img/')) { if (!fs.existsSync(path.join(__dirname, '..', 'public', p))) problems.push('ảnh không tồn tại: ' + p); }
      else if (!validPaths.has(p)) problems.push('liên kết không tồn tại: ' + p);
    }
    const words = body.replace(/[#*>|\-\[\]()!]/g, ' ').split(/\s+/).filter(Boolean).length;
    if (words < 300) problems.push(`bài quá ngắn (${words} chữ)`);
    ok(!problems.length, name + (problems.length ? ': ' + problems.join('; ') : ''));
  });
  if (!files.length) ok(true, 'chưa có bài nào');
}

const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    console.log('Trang:');
    const pages = ['/', '/san-pham', '/gioi-thieu', '/ho-tro', '/lien-he', '/bao-gia', '/bao-gia?loai=B%E1%BA%A3o%20h%E1%BB%99%20lao%20%C4%91%E1%BB%99ng&mau=Th%E1%BB%AD', '/robots.txt', '/sitemap.xml', '/healthz'];
    categories.forEach((c) => {
      pages.push(`/san-pham/${c.slug}`);
      c.products.forEach((p) => pages.push(`/san-pham/${c.slug}/${p.slug}`));
    });
    pages.push('/mau-dong-phuc', '/mau-dong-phuc?trang=2');
    require('../src/mau').build().danhMuc.forEach((d) => pages.push('/mau-dong-phuc/' + d.slug, d.mau[0].href));
    for (const p of pages) {
      const r = await fetch(base + p);
      const body = await r.text();
      ok(r.status === 200 && !/undefined|\[object Object\]/.test(body.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')), `${p} → ${r.status}`);
    }
    console.log('Tin tức:');
    const pub = posts.published();
    for (const p of ['/tin-tuc', ...pub.map((x) => '/tin-tuc/' + x.slug)]) {
      const r = await fetch(base + p);
      const body = await r.text();
      ok(r.status === 200 && !/undefined|\[object Object\]/.test(body.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')), `${p} → ${r.status}`);
    }
    const rss = await fetch(base + '/tin-tuc/rss.xml');
    ok(rss.status === 200 && (await rss.text()).includes('<rss'), '/tin-tuc/rss.xml');
    const sm = await (await fetch(base + '/sitemap.xml')).text();
    ok(pub.every((x) => sm.includes('/tin-tuc/' + x.slug)), 'sitemap có đủ bài viết');
    ok((await fetch(base + '/tin-tuc/khong-co-bai-nay')).status === 404, 'bài không tồn tại → 404');
    checkKhoAnh();
    checkPostFiles();

    const nf = await fetch(base + '/khong-co');
    ok(nf.status === 404, '/khong-co → 404');

    console.log('API báo giá:');
    const bad = await fetch(base + '/api/bao-gia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ten: 'A', sdt: '123' }) });
    const badJ = await bad.json();
    ok(bad.status === 422 && badJ.errors.ten && badJ.errors.sdt && badJ.errors.loai && badJ.errors.soluong, 'dữ liệu sai → 422 kèm lỗi từng ô');

    const good = await fetch(base + '/api/bao-gia', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ten: 'Nguyễn Văn Kiểm', sdt: '0968 947 251', donvi: 'Công ty Thử', loai: 'Bảo hộ lao động', soluong: '50 – 200 bộ', ghichu: 'Màu cam, cần trước Tết' }),
    });
    const goodJ = await good.json();
    ok(good.ok && goodJ.ok && goodJ.ma && goodJ.zaloText.includes('0968947251'), 'dữ liệu đúng → lưu, trả mã và nội dung Zalo');

    const form = await fetch(base + '/bao-gia', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ten: 'Trần Thị Form', sdt: '0912345678', loai: 'Khác', soluong: 'Dưới 50 bộ' }) });
    const formHtml = await form.text();
    ok(form.status === 200 && formHtml.includes('Đã nhận yêu cầu'), 'form không JavaScript → trang đã nhận');

    const spam = await fetch(base + '/api/bao-gia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ website: 'http://spam', ten: 'Bot', sdt: '0900000000', loai: 'Khác', soluong: 'Dưới 50 bộ' }) });
    ok((await spam.json()).ok, 'bot điền ô bẫy → trả ok nhưng không lưu');

    console.log('Quản trị:');
    ok((await fetch(base + '/quan-tri')).status === 401, 'chưa đăng nhập → 401');
    const auth = { Authorization: 'Basic ' + Buffer.from('kiemtra:matkhau-kiemtra').toString('base64') };
    const adm = await fetch(base + '/quan-tri', { headers: auth });
    const admHtml = await adm.text();
    ok(adm.status === 200 && admHtml.includes('Nguyễn Văn Kiểm') && admHtml.includes('Trần Thị Form') && !admHtml.includes('>Bot<'), 'đăng nhập → thấy 2 yêu cầu thật, không có bot');
    const csv = await fetch(base + '/quan-tri/bao-gia.csv', { headers: auth });
    ok(csv.status === 200 && (await csv.text()).includes('Nguyễn Văn Kiểm'), 'tải CSV');

    console.log('Bảo mật:');
    const h = (await fetch(base + '/')).headers;
    ok(/script-src 'self'/.test(h.get('content-security-policy') || ''), 'có Content-Security-Policy');
    ok(!h.get('x-powered-by'), 'ẩn X-Powered-By');
  } catch (e) {
    failed++;
    console.error(e);
  } finally {
    server.close();
    fs.rmSync(process.env.STORAGE_DIR, { recursive: true, force: true });
    console.log(failed ? `\n${failed} mục KHÔNG đạt` : '\nTất cả đều đạt');
    process.exit(failed ? 1 : 0);
  }
});
