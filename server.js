'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const { rateLimit } = require('express-rate-limit');

const { site, img, quoteOptions, chatOptions } = require('./src/site');
const { categories, bySlug, featured, tieuBieu } = require('./src/catalog');
const mau = require('./src/mau');
const leads = require('./src/leads');
const mail = require('./src/mail');
const posts = require('./src/posts');
const pkg = require('./package.json');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1); // Render/Hostinger chạy sau proxy
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'style-src': ["'self'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'https://images.unsplash.com'],
        'connect-src': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'self'"],
        'upgrade-insecure-requests': isProd ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: isProd ? '7d' : 0,
    setHeaders(res, file) {
      if (/\.(css|js)$/.test(file)) res.setHeader('Cache-Control', isProd ? 'public, max-age=604800' : 'no-cache');
    },
  })
);
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(express.json({ limit: '20kb' }));

// Biến dùng chung cho mọi trang
app.use((req, res, next) => {
  res.locals.site = site;
  res.locals.img = img;
  res.locals.categories = categories;
  res.locals.quoteOptions = quoteOptions;
  res.locals.chatOptions = chatOptions;
  res.locals.v = pkg.version;
  res.locals.year = new Date().getFullYear();
  res.locals.currentPath = req.path;
  res.locals.canonical = site.url + (req.path === '/' ? '/' : req.path.replace(/\/+$/, ''));
  res.locals.meta = { title: '', description: '', image: img('/img/kho/cong-so/dong-phuc-polo-xanh-doan-1.jpg', 1200, 630), type: 'website' };
  res.locals.formatDate = posts.formatDate;
  next();
});

function page(res, view, meta, data = {}) {
  res.locals.meta = { ...res.locals.meta, ...meta };
  res.render(view, data);
}

// ---------- Trang ----------
app.get('/', (req, res) => {
  page(res, 'home', {
    title: `${site.name}: may đồng phục công sở, học sinh, bảo hộ, nhà hàng`,
    description: 'Tư vấn, thiết kế và may đồng phục cho doanh nghiệp, trường học, nhà máy, nhà hàng, khách sạn và cơ sở y tế. Nhận báo giá qua Zalo 0968 947 251.',
  }, { featured: featured(), tieuBieu, latestPosts: posts.published().slice(0, 3) });
});

app.get('/san-pham', (req, res) => {
  page(res, 'products', {
    title: `Mẫu đồng phục | ${site.name}`,
    description: 'Mẫu đồng phục công sở, học sinh, mầm non, bảo hộ lao động, nhà hàng, khách sạn, y tế. Đổi được màu vải, kiểu dáng và logo theo yêu cầu.',
  });
});

app.get('/san-pham/:cat', (req, res, next) => {
  const cat = bySlug.get(req.params.cat);
  if (!cat) return next();
  page(res, 'category', {
    title: `${cat.title} | ${site.name}`,
    description: cat.intro,
    image: img(cat.cover, 1200, 630),
  }, { cat });
});

app.get('/san-pham/:cat/:product', (req, res, next) => {
  const cat = bySlug.get(req.params.cat);
  const product = cat && cat.products.find((p) => p.slug === req.params.product);
  if (!product) return next();
  const related = cat.products.filter((p) => p !== product).slice(0, 4);
  page(res, 'product', {
    title: `${product.name} | ${site.name}`,
    description: `${product.name}: ${product.desc}. Chất liệu ${product.materials}. Thêu, in logo theo yêu cầu, nhận báo giá qua Zalo.`,
    image: img(product.image, 1200, 630),
  }, { cat, product, related });
});

// ---------- Mẫu đồng phục (từ kho ảnh tự chụp) ----------
function trangMau(req, res, next, dm) {
  const kho = mau.build();
  const list = dm ? dm.mau : kho.tatCa;
  const p = mau.phanTrang(list, req.query.trang);
  if (!p) return next();
  const goc = dm ? `/mau-dong-phuc/${dm.slug}` : '/mau-dong-phuc';
  res.locals.canonical = site.url + goc + (p.trang > 1 ? `?trang=${p.trang}` : '');
  const ten = dm ? dm.name : 'Mẫu đồng phục';
  page(res, 'mau', {
    title: `${ten}: ${list.length} mẫu chụp thật${p.trang > 1 ? ` (trang ${p.trang})` : ''} | ${site.name}`,
    description: dm ? dm.intro : `${list.length} mẫu đồng phục xưởng đã may: polo, áo phông, sơ mi, áo khoác, áo lớp, bảo hộ, nhà hàng, spa. Đổi được màu và logo, nhận báo giá qua Zalo.`,
    image: (p.items[0] && p.items[0].cover) || res.locals.meta.image,
  }, { dm, danhMuc: kho.danhMuc, tong: kho.tatCa.length, p, goc });
}
app.get('/mau-dong-phuc', (req, res, next) => trangMau(req, res, next, null));
app.get('/mau-dong-phuc/:dm', (req, res, next) => {
  const dm = mau.build().bySlug.get(req.params.dm);
  if (!dm || !dm.mau.length) return next();
  trangMau(req, res, next, dm);
});
app.get('/mau-dong-phuc/:dm/:mau', (req, res, next) => {
  const dm = mau.build().bySlug.get(req.params.dm);
  const m = dm && dm.mau.find((x) => x.slug === req.params.mau);
  if (!m) return next();
  const i = dm.mau.indexOf(m);
  const lienQuan = [...dm.mau.slice(i + 1), ...dm.mau.slice(0, i)].slice(0, 4);
  page(res, 'mau-chi-tiet', {
    title: `${m.name} | ${site.name}`,
    description: `${m.name}: mẫu ${dm.name.toLowerCase()} xưởng đã may, ${m.anh.length} ảnh chụp thật. Đổi được màu vải, kiểu cổ, vị trí logo. Nhận báo giá qua Zalo.`,
    image: m.cover,
  }, { dm, m, lienQuan });
});

app.get('/gioi-thieu', (req, res) => {
  page(res, 'about', {
    title: `Về chúng tôi | ${site.name}`,
    description: `${site.name} cung cấp giải pháp đồng phục trọn gói: tư vấn, thiết kế, chọn chất liệu, sản xuất và giao hàng toàn quốc.`,
    image: img('/img/kho/bao-ho/ao-bao-ho-lao-dong-xanh-ya-phoi-xam-2.jpg', 1200, 630),
  });
});

app.get('/ho-tro', (req, res) => {
  page(res, 'support', {
    title: `Hỗ trợ đặt hàng | ${site.name}`,
    description: 'Quy trình đặt đồng phục, chọn size, thanh toán, vận chuyển và bảo hành tại Đồng phục Bắc Kạn.',
  });
});

app.get('/lien-he', (req, res) => {
  page(res, 'contact', {
    title: `Liên hệ và cửa hàng | ${site.name}`,
    description: `Cửa hàng tại Hà Nội, TP. Hồ Chí Minh và Thái Nguyên. Hotline, Zalo ${site.hotline.display}. Mở cửa ${site.hours}.`,
  });
});

// ---------- Tin tức ----------
app.get('/tin-tuc', (req, res) => {
  page(res, 'news', {
    title: `Tin tức và kinh nghiệm may đồng phục | ${site.name}`,
    description: 'Kinh nghiệm chọn chất liệu, kiểu dáng, size và bảo quản đồng phục cho doanh nghiệp, trường học, nhà máy, nhà hàng và cơ sở y tế.',
  }, { list: posts.published() });
});

app.get('/tin-tuc/rss.xml', (req, res) => {
  const esc = (t) => String(t).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
  const items = posts.published().slice(0, 30).map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${site.url}/tin-tuc/${p.slug}</link>
      <guid>${site.url}/tin-tuc/${p.slug}</guid>
      <pubDate>${new Date(p.date + 'T07:00:00+07:00').toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`).join('\n');
  res.type('application/rss+xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Tin tức ${esc(site.name)}</title>
    <link>${site.url}/tin-tuc</link>
    <description>Kinh nghiệm may đồng phục</description>
    <language>vi</language>
${items}
  </channel>
</rss>
`);
});

app.get('/tin-tuc/:slug', (req, res, next) => {
  const post = posts.bySlugPublished(req.params.slug);
  if (!post) return next();
  const others = posts.published().filter((p) => p.slug !== post.slug).slice(0, 3);
  page(res, 'post', {
    title: `${post.title} | ${site.name}`,
    description: post.description,
    image: img(post.image, 1200, 630),
    type: 'article',
  }, { post, others });
});

// ---------- Báo giá ----------
const quoteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler(req, res) {
    const msg = 'Bạn đã gửi nhiều yêu cầu trong thời gian ngắn. Hãy thử lại sau ít phút, hoặc nhắn Zalo ' + site.zalo.display + '.';
    if (req.path.startsWith('/api/')) return res.status(429).json({ ok: false, message: msg });
    res.status(429);
    page(res, 'quote', { title: `Nhận báo giá | ${site.name}` }, { form: req.body || {}, errors: {}, formError: msg });
  },
});

function handleQuote(body) {
  if (body.website) return { spam: true }; // ô bẫy bot, người thật không thấy
  const { data, errors } = leads.validate(body);
  if (Object.keys(errors).length) return { data, errors };
  const record = leads.save(data);
  mail.baoKhachMoi(record);
  return { record, zaloText: leads.zaloText(record) };
}

app.get('/bao-gia', (req, res) => {
  const form = {
    loai: quoteOptions.loai.includes(req.query.loai) ? req.query.loai : '',
    mau: typeof req.query.mau === 'string' ? req.query.mau.slice(0, 120) : '',
  };
  page(res, 'quote', {
    title: `Nhận báo giá đồng phục | ${site.name}`,
    description: 'Gửi loại đồng phục và số lượng cần may. Nhân viên sẽ liên hệ qua Zalo để tư vấn và báo giá chi tiết.',
  }, { form, errors: {}, formError: '' });
});

app.post('/bao-gia', quoteLimiter, (req, res) => {
  const result = handleQuote(req.body || {});
  if (result.errors) {
    res.status(422);
    return page(res, 'quote', { title: `Nhận báo giá | ${site.name}` }, { form: result.data, errors: result.errors, formError: 'Còn vài mục cần sửa, xem các ô được đánh dấu bên dưới.' });
  }
  const record = result.record || { ma: '', ...leads.validate(req.body).data };
  page(res, 'quote-sent', { title: `Đã nhận yêu cầu | ${site.name}` }, {
    record,
    zaloText: result.zaloText || leads.zaloText(record),
  });
});

app.post('/api/bao-gia', quoteLimiter, (req, res) => {
  const result = handleQuote(req.body || {});
  if (result.spam) return res.json({ ok: true, ma: '', zaloText: '' });
  if (result.errors) return res.status(422).json({ ok: false, errors: result.errors });
  res.json({ ok: true, ma: result.record.ma, zaloText: result.zaloText });
});

// ---------- Khung chat: khách để lại SĐT ----------
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({ ok: false, message: 'Bạn đã gửi nhiều lần trong thời gian ngắn. Hãy nhắn Zalo ' + site.zalo.display + ' nhé.' });
  },
});

app.post('/api/chat', chatLimiter, (req, res) => {
  const body = req.body || {};
  if (body.website) return res.json({ ok: true, ma: '' }); // ô bẫy bot
  const { data, errors } = leads.validateChat(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });
  const record = leads.save(data);
  mail.baoKhachMoi(record);
  res.json({ ok: true, ma: record.ma });
});

// ---------- Quản trị: xem yêu cầu báo giá ----------
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function adminAuth(req, res, next) {
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;
  if (!user || !pass) return res.status(404).send('Trang quản trị chưa được bật. Đặt ADMIN_USER và ADMIN_PASSWORD trong biến môi trường.');
  const [scheme, encoded] = (req.headers.authorization || '').split(' ');
  if (scheme === 'Basic' && encoded) {
    const [u, ...rest] = Buffer.from(encoded, 'base64').toString('utf8').split(':');
    if (safeEqual(u, user) && safeEqual(rest.join(':'), pass)) {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex');
      return next();
    }
  }
  res.setHeader('WWW-Authenticate', 'Basic realm="Quan tri", charset="UTF-8"');
  res.status(401).send('Cần đăng nhập.');
}

app.get('/quan-tri', adminAuth, (req, res) => {
  page(res, 'admin', { title: `Yêu cầu báo giá | Quản trị` }, { rows: leads.list() });
});

app.get('/quan-tri/bao-gia.csv', adminAuth, (req, res) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="yeu-cau-bao-gia.csv"');
  res.send(leads.toCsv(leads.list()));
});

// ---------- SEO ----------
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /quan-tri\nDisallow: /api/\n\nSitemap: ${site.url}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const urls = ['/', '/san-pham', '/mau-dong-phuc', '/tin-tuc', '/gioi-thieu', '/ho-tro', '/lien-he', '/bao-gia'];
  categories.forEach((c) => {
    urls.push(`/san-pham/${c.slug}`);
    c.products.forEach((p) => urls.push(`/san-pham/${c.slug}/${p.slug}`));
  });
  mau.build().danhMuc.forEach((d) => {
    urls.push(`/mau-dong-phuc/${d.slug}`);
    d.mau.forEach((m) => urls.push(m.href));
  });
  let body = urls.map((u) => `  <url><loc>${site.url}${u}</loc></url>`).join('\n');
  posts.published().forEach((p) => {
    body += `\n  <url><loc>${site.url}/tin-tuc/${p.slug}</loc><lastmod>${p.date}</lastmod></url>`;
  });
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
});

app.get('/healthz', (req, res) => res.type('text/plain').send('ok'));

// ---------- Lỗi ----------
app.use((req, res) => {
  res.status(404);
  page(res, '404', { title: `Không tìm thấy trang | ${site.name}` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (err.type === 'entity.too.large') return res.status(413).send('Nội dung gửi lên quá dài.');
  res.status(500);
  try {
    page(res, '404', { title: `Có lỗi xảy ra | ${site.name}` }, { serverError: true });
  } catch {
    res.send('Có lỗi xảy ra. Vui lòng thử lại sau.');
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`${site.name} đang chạy tại http://localhost:${PORT}`);
  });
}

module.exports = app;
