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
const { categories } = require('../src/catalog');

let failed = 0;
function ok(cond, msg) {
  if (cond) console.log('  ✓ ' + msg);
  else { failed++; console.log('  ✗ ' + msg); }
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
    for (const p of pages) {
      const r = await fetch(base + p);
      const body = await r.text();
      ok(r.status === 200 && !/undefined|\[object Object\]/.test(body.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')), `${p} → ${r.status}`);
    }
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
