'use strict';
/**
 * Tạo ảnh nhỏ (cạnh dài 800px) cho ảnh bìa của mỗi mẫu trong kho ảnh,
 * lưu ở public/img/kho-nho/... để trang "Mẫu đồng phục" tải nhanh.
 * Chỉ tạo ảnh còn thiếu; xoá ảnh nhỏ không còn dùng. Chạy: npm run anh-nho
 * Chỉ chạy được trên Windows (dùng scripts/nen-anh.ps1).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { build } = require('../src/mau');

const PUBLIC = path.join(__dirname, '..', 'public');
const THU_MUC_NHO = path.join(PUBLIC, 'img', 'kho-nho');

function main() {
  const covers = build().tatCa.map((m) => m.cover);
  const canCo = new Set(covers.map((c) => path.join(PUBLIC, c.replace('/img/kho/', '/img/kho-nho/'))));
  const jobs = [];
  for (const c of covers) {
    const ra = path.join(PUBLIC, c.replace('/img/kho/', '/img/kho-nho/'));
    if (fs.existsSync(ra)) continue;
    fs.mkdirSync(path.dirname(ra), { recursive: true });
    jobs.push({ vao: path.join(PUBLIC, c), ra });
  }
  let xoa = 0;
  if (fs.existsSync(THU_MUC_NHO)) {
    for (const d of fs.readdirSync(THU_MUC_NHO)) {
      for (const f of fs.readdirSync(path.join(THU_MUC_NHO, d))) {
        const p = path.join(THU_MUC_NHO, d, f);
        if (!canCo.has(p)) { fs.rmSync(p); xoa++; }
      }
    }
  }
  if (!jobs.length) { console.log(`Ảnh nhỏ đã đủ (${covers.length} mẫu)${xoa ? `, đã xoá ${xoa} ảnh thừa` : ''}.`); return; }
  if (process.platform !== 'win32') { console.error('Công cụ này dùng thư viện ảnh của Windows, hãy chạy trên máy Windows.'); process.exit(1); }
  const listFile = path.join(os.tmpdir(), `anh-nho-${process.pid}.json`);
  fs.writeFileSync(listFile, JSON.stringify(jobs), 'utf8');
  const r = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'nen-anh.ps1'), '-DanhSach', listFile, '-CanhDai', '800', '-ChatLuong', '72'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  fs.rmSync(listFile, { force: true });
  if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
  const ok = r.stdout.split(/\r?\n/).filter((l) => l.startsWith('OK\t')).length;
  console.log(`Đã tạo ${ok}/${jobs.length} ảnh nhỏ${xoa ? `, xoá ${xoa} ảnh thừa` : ''}.`);
}

main();
