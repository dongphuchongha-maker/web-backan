'use strict';
/**
 * Kiểm tra nhanh: mở máy chủ trên cổng tạm, gọi mọi trang và API báo giá.
 * Chạy: npm run check
 */
const fs = require('node:fs');
const http = require('node:http');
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

// Máy nhận mail giả, thay cho Google Apps Script khi kiểm tra
const mailNhan = [];
const fakeMail = http.createServer((req, res) => {
  let b = '';
  req.on('data', (c) => { b += c; });
  req.on('end', () => {
    const j = JSON.parse(b);
    mailNhan.push(j);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(j.ma === 'ma-kiem-tra' ? { ok: true } : { ok: false, loi: 'sai ma' }));
  });
});
const doiMail = async (cond) => {
  for (let i = 0; i < 40 && !mailNhan.some(cond); i++) await new Promise((r) => setTimeout(r, 50));
  return mailNhan.find(cond);
};

const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  await new Promise((r) => fakeMail.listen(0, '127.0.0.1', r));
  process.env.MAIL_WEBHOOK_URL = `http://127.0.0.1:${fakeMail.address().port}/exec`;
  process.env.MAIL_WEBHOOK_SECRET = 'ma-kiem-tra';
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

    const mailForm = await doiMail((m) => m.noiDung.includes('Nguyễn Văn Kiểm'));
    ok(mailForm && mailForm.tieuDe.includes('0968 947 251') && mailForm.noiDung.includes('Màu cam'), 'gửi form báo giá → có mail báo về chủ shop');

    console.log('Khung chat:');
    const home = await (await fetch(base + '/')).text();
    ok(home.includes('data-chat') && home.includes('/js/chat.js'), 'mọi trang có khung chat');
    ok((await fetch(base + '/js/chat.js')).status === 200, '/js/chat.js → 200');
    const cBad = await fetch(base + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sdt: '12345' }) });
    ok(cBad.status === 422 && (await cBad.json()).errors.sdt, 'SĐT sai → 422');
    const cGood = await fetch(base + '/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sdt: '0987.654.321', loai: 'Áo khoác', soluong: '50 – 200 bộ', tinnhan: 'Cần màu đen, in logo sau lưng', trang: '/mau-dong-phuc/dong-phuc-ao-khoac', tieude: 'Áo khoác gió đen phối đỏ', website: '' }),
    });
    const cGoodJ = await cGood.json();
    ok(cGood.ok && cGoodJ.ok && cGoodJ.ma, 'SĐT đúng → lưu, trả mã');
    const mailChat = await doiMail((m) => m.noiDung.includes(cGoodJ.ma));
    ok(mailChat && mailChat.ma === 'ma-kiem-tra' && mailChat.tieuDe.includes('0987 654 321') && mailChat.tieuDe.includes('Áo khoác')
      && mailChat.noiDung.includes('zalo.me/0987654321') && mailChat.noiDung.includes('in logo sau lưng') && mailChat.noiDung.includes('/mau-dong-phuc/dong-phuc-ao-khoac'),
      'có mail kèm SĐT, loại áo, lời nhắn, trang khách đang xem');
    const truoc = mailNhan.length;
    const cSpam = await fetch(base + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sdt: '0900000000', website: 'x' }) });
    await new Promise((r) => setTimeout(r, 300));
    ok((await cSpam.json()).ok && mailNhan.length === truoc, 'bot điền ô bẫy → không lưu, không gửi mail');
    process.env.MAIL_WEBHOOK_SECRET = 'sai';
    let tuChoi = false;
    try { await require('../src/mail').send('x', 'y'); } catch { tuChoi = true; }
    process.env.MAIL_WEBHOOK_SECRET = 'ma-kiem-tra';
    ok(tuChoi, 'sai mã bí mật → Apps Script từ chối, website ghi lỗi');

    console.log('Quản trị:');
    ok((await fetch(base + '/quan-tri')).status === 401, 'chưa đăng nhập → 401');
    const auth = { Authorization: 'Basic ' + Buffer.from('kiemtra:matkhau-kiemtra').toString('base64') };
    const adm = await fetch(base + '/quan-tri', { headers: auth });
    const admHtml = await adm.text();
    ok(adm.status === 200 && admHtml.includes('Nguyễn Văn Kiểm') && admHtml.includes('Trần Thị Form') && admHtml.includes('Khung chat') && admHtml.includes('0987654321') && !admHtml.includes('>Bot<'), 'đăng nhập → thấy yêu cầu từ form và khung chat, không có bot');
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
    fakeMail.close();
    fs.rmSync(process.env.STORAGE_DIR, { recursive: true, force: true });
    console.log(failed ? `\n${failed} mục KHÔNG đạt` : '\nTất cả đều đạt');
    process.exit(failed ? 1 : 0);
  }
});
