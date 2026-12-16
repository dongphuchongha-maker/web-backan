'use strict';
/**
 * Thêm ảnh vào kho ảnh của website (dùng cho bài Tin tức).
 *
 *   npm run anh -- "C:\đường\dẫn\thư mục ảnh"
 *   npm run anh -- "C:\...\thư mục" --toi-da 3 --bo-qua "chữ1,chữ2"
 *
 * Thư mục có tên chứa một chữ trong content/kho-anh-bo-qua.txt sẽ bị bỏ qua.
 *
 * - Mỗi thư mục con chứa ảnh là một mẫu. Tên thư mục chính là mô tả ảnh,
 *   nên hãy đặt tên thư mục theo mẫu, ví dụ "áo bếp đỏ phối đen cộc tay".
 * - Mỗi mẫu lấy tối đa --toi-da ảnh (mặc định 4), chia đều trong thư mục.
 * - Ảnh được xoay đúng chiều, thu nhỏ còn cạnh dài 1600 px, lưu JPEG
 *   và xóa thông tin EXIF (vị trí GPS, máy chụp).
 * - Ảnh trùng (cùng nội dung) hoặc đã có trong kho thì bỏ qua, nên chạy lại nhiều lần vẫn an toàn.
 * - Kết quả: ảnh trong public/img/kho/..., danh sách trong content/kho-anh.json.
 *
 * Chỉ chạy được trên Windows (dùng scripts/nen-anh.ps1 để nén ảnh).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const KHO_DIR = path.join(ROOT, 'public', 'img', 'kho');
const KHO_JSON = path.join(ROOT, 'content', 'kho-anh.json');
const IMG_RE = /\.(jpe?g|png)$/i;

// Thư mục có tên chứa các chữ trong file này sẽ bị bỏ qua (không phân biệt hoa thường).
const BO_QUA_FILE = path.join(ROOT, 'content', 'kho-anh-bo-qua.txt');
const BO_QUA_MAC_DINH = fs.existsSync(BO_QUA_FILE)
  ? fs.readFileSync(BO_QUA_FILE, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  : ['feedback'];

const NGANH_THEO_TU = [
  ['bao-ho-lao-dong', /bảo hộ|phản quang|công nhân|kỹ sư/],
  ['nha-hang-khach-san-y-te', /tạp dề|bếp|nhà hàng|gile|lễ tân|spa|gội đầu|phòng mổ|tạp vụ|bà ba|y tế|điều dưỡng|khách sạn/],
  ['hoc-sinh-mam-non', /lớp|học sinh|mầm non|mẫu giáo/],
];
const NGANH_VIET_TAT = {
  'cong-so-doanh-nghiep': 'cong-so',
  'hoc-sinh-mam-non': 'hoc-sinh',
  'bao-ho-lao-dong': 'bao-ho',
  'nha-hang-khach-san-y-te': 'nha-hang-y-te',
};

function parseArgs(argv) {
  const out = { dirs: [], toiDa: 4, boQua: [...BO_QUA_MAC_DINH] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--toi-da') out.toiDa = Math.max(1, parseInt(argv[++i], 10) || 4);
    else if (a === '--bo-qua') out.boQua.push(...String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean));
    else out.dirs.push(a);
  }
  out.boQua = out.boQua.map((s) => s.normalize('NFC').toLowerCase());
  return out;
}

function slugify(s) {
  return s
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
    .replace(/-+$/, '');
}

function moTa(ten) {
  let s = ten.normalize('NFC')
    .replace(/\bko\b/gi, 'không')
    .replace(/\bnv\b/gi, 'nhân viên')
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/\s+/g, ' ')
    .replace(/[\s,.;]+$/g, '')
    .trim();
  if (!/\p{Ll}/u.test(s)) s = s.toLowerCase(); // tên viết HOA toàn bộ
  if (!/^(đồng phục|áo|bộ|sơ mi|tạp dề|quần|váy|chân váy)/i.test(s)) s = 'Đồng phục ' + s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function nganhCho(leaf, top) {
  const a = leaf.toLowerCase();
  for (const [slug, re] of NGANH_THEO_TU) if (re.test(a)) return slug;
  const b = top.toLowerCase();
  for (const [slug, re] of NGANH_THEO_TU.slice(0, 2)) if (re.test(b)) return slug;
  return 'cong-so-doanh-nghiep';
}

function chiaDeu(arr, n) {
  if (arr.length <= n) return arr;
  if (n === 1) return [arr[0]];
  const pick = new Set();
  for (let i = 0; i < n; i++) pick.add(Math.round((i * (arr.length - 1)) / (n - 1)));
  return [...pick].map((i) => arr[i]);
}

function hash(file) {
  return crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 16);
}

function* thuMucMau(dir, base) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const imgs = entries.filter((e) => e.isFile() && IMG_RE.test(e.name)).map((e) => path.join(dir, e.name));
  if (imgs.length && dir !== base) yield { dir, imgs: imgs.sort((x, y) => x.localeCompare(y, 'vi', { numeric: true })) };
  for (const e of entries) if (e.isDirectory()) yield* thuMucMau(path.join(dir, e.name), base);
}

function docKho() {
  if (!fs.existsSync(KHO_JSON)) return [];
  return JSON.parse(fs.readFileSync(KHO_JSON, 'utf8')).anh || [];
}

function ghiKho(list) {
  list.sort((a, b) => a.anh.localeCompare(b.anh));
  const data = {
    ghi_chu: 'Kho ảnh tự chụp của xưởng. Tạo bằng: npm run anh -- "<thư mục ảnh>". Dùng trong bài: anh: <đường dẫn>, anh_mo_ta: <mo_ta>.',
    anh: list,
  };
  fs.writeFileSync(KHO_JSON, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function main() {
  const opt = parseArgs(process.argv.slice(2));
  if (!opt.dirs.length) {
    console.log('Cách dùng: npm run anh -- "C:\\đường\\dẫn\\thư mục ảnh" [--toi-da 4] [--bo-qua "chữ1,chữ2"]');
    process.exit(1);
  }
  if (process.platform !== 'win32') {
    console.error('Công cụ này dùng thư viện ảnh của Windows, hãy chạy trên máy Windows.');
    process.exit(1);
  }

  const kho = docKho();
  const daCo = new Set(kho.map((k) => k.ma));
  const tenDaDung = new Set(kho.map((k) => k.anh));
  const jobs = [];
  const moi = [];
  const boQua = [];

  for (const base of opt.dirs) {
    const goc = path.resolve(base);
    if (!fs.existsSync(goc)) { console.error('Không thấy thư mục: ' + goc); process.exit(1); }
    for (const { dir, imgs } of thuMucMau(goc, goc)) {
      const rel = path.relative(goc, dir);
      const parts = rel.split(path.sep);
      const leaf = parts[parts.length - 1];
      if (opt.boQua.some((w) => rel.normalize('NFC').toLowerCase().includes(w))) { boQua.push(rel); continue; }
      const nganh = nganhCho(leaf, parts[0]);
      const mo = moTa(leaf);
      const slug = slugify(leaf) || 'anh';
      let k = 0;
      for (const file of chiaDeu(imgs, opt.toiDa)) {
        const ma = hash(file);
        if (daCo.has(ma)) continue;
        daCo.add(ma);
        let ten;
        do { k++; ten = `/img/kho/${NGANH_VIET_TAT[nganh]}/${slug}-${k}.jpg`; } while (tenDaDung.has(ten));
        tenDaDung.add(ten);
        const ra = path.join(ROOT, 'public', ten);
        jobs.push({ vao: file, ra });
        moi.push({ anh: ten, mo_ta: mo, nganh, ma, ra });
      }
    }
  }

  if (boQua.length) console.log(`Bỏ qua ${boQua.length} thư mục:\n  ` + boQua.join('\n  '));
  if (!jobs.length) { console.log('Không có ảnh mới.'); return; }
  console.log(`Đang nén ${jobs.length} ảnh...`);

  const listFile = path.join(os.tmpdir(), `nen-anh-${process.pid}.json`);
  fs.writeFileSync(listFile, JSON.stringify(jobs), 'utf8');
  const r = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'nen-anh.ps1'), '-DanhSach', listFile], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  fs.rmSync(listFile, { force: true });
  if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }

  const kq = new Map();
  for (const line of r.stdout.split(/\r?\n/)) {
    const [st, p, w, h] = line.split('\t');
    if (st === 'OK') kq.set(path.resolve(p), { rong: +w, cao: +h });
    else if (st === 'LOI') console.warn('Lỗi ảnh: ' + p + ' — ' + w);
  }
  let them = 0;
  for (const m of moi) {
    const size = kq.get(path.resolve(m.ra));
    if (!size) continue;
    kho.push({ anh: m.anh, mo_ta: m.mo_ta, nganh: m.nganh, rong: size.rong, cao: size.cao, ma: m.ma });
    them++;
  }
  ghiKho(kho);
  const mb = kho.reduce((s, k) => s + fs.statSync(path.join(ROOT, 'public', k.anh)).size, 0) / 1048576;
  console.log(`Đã thêm ${them} ảnh. Kho hiện có ${kho.length} ảnh, ${mb.toFixed(1)} MB.`);
  // Tạo ảnh nhỏ cho mẫu mới (trang "Mẫu đồng phục").
  spawnSync(process.execPath, [path.join(__dirname, "anh-nho.js")], { stdio: "inherit" });
}

main();
