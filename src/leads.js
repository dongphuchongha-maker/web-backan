'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { quoteOptions, chatOptions, site } = require('./site');

const STORAGE_DIR = path.resolve(process.env.STORAGE_DIR || path.join(__dirname, '..', 'storage'));
const LEADS_FILE = path.join(STORAGE_DIR, 'yeu-cau-bao-gia.jsonl');

function clean(v, max) {
  return String(v ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

/**
 * Kiểm tra dữ liệu form. Trả về { data, errors } — errors là { tenTruong: 'thông báo' }.
 */
function validate(body) {
  const data = {
    ten: clean(body.ten, 80),
    sdt: clean(body.sdt, 20),
    donvi: clean(body.donvi, 120),
    loai: clean(body.loai, 60),
    soluong: clean(body.soluong, 40),
    mau: clean(body.mau, 120),
    ghichu: clean(body.ghichu, 1000),
  };
  const errors = {};

  if (data.ten.length < 2) errors.ten = 'Nhập họ và tên để nhân viên biết cách xưng hô.';

  const digits = data.sdt.replace(/[\s.\-()]/g, '').replace(/^\+84/, '0');
  if (!/^0\d{9,10}$/.test(digits)) {
    errors.sdt = 'Số điện thoại chưa đúng. Nhập 10 số, ví dụ 0968 947 251.';
  } else {
    data.sdt = digits;
  }

  if (!quoteOptions.loai.includes(data.loai)) errors.loai = 'Chọn loại đồng phục bạn cần.';
  if (!quoteOptions.soluong.includes(data.soluong)) errors.soluong = 'Chọn số lượng dự kiến.';

  return { data, errors };
}

/** Chuẩn hoá số điện thoại Việt Nam; trả '' nếu sai. */
function chuanSdt(v) {
  const digits = String(v || '').replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
  return /^0\d{9,10}$/.test(digits) ? digits : '';
}

/**
 * Kiểm tra dữ liệu từ khung chat: chỉ bắt buộc số điện thoại.
 */
function validateChat(body) {
  const data = {
    nguon: 'Khung chat',
    ten: clean(body.ten, 80),
    sdt: clean(body.sdt, 20),
    loai: clean(body.loai, 60),
    soluong: clean(body.soluong, 40),
    ghichu: clean(body.tinnhan, 1000),
    mau: clean(body.tieude, 150),
    trang: clean(body.trang, 200),
  };
  const errors = {};
  const sdt = chuanSdt(data.sdt);
  if (!sdt) errors.sdt = 'Số điện thoại chưa đúng. Nhập 10 số, ví dụ 0968 947 251.';
  else data.sdt = sdt;
  if (!chatOptions.loai.includes(data.loai)) data.loai = '';
  if (!chatOptions.soluong.includes(data.soluong)) data.soluong = '';
  if (!/^\/(?!\/)[\w\-\/%.?=&]*$/.test(data.trang)) data.trang = '';
  return { data, errors };
}

/** Nội dung tin nhắn để khách dán vào Zalo. */
function zaloText(d) {
  const lines = [
    `Chào ${site.name}, tôi cần báo giá đồng phục.`,
    `Họ tên: ${d.ten}`,
    `SĐT: ${d.sdt}`,
  ];
  if (d.donvi) lines.push(`Đơn vị: ${d.donvi}`);
  lines.push(`Loại: ${d.loai}`, `Số lượng: ${d.soluong}`);
  if (d.mau) lines.push(`Mẫu quan tâm: ${d.mau}`);
  if (d.ghichu) lines.push(`Ghi chú: ${d.ghichu}`);
  if (d.ma) lines.push(`Mã yêu cầu: ${d.ma}`);
  return lines.join('\n');
}

function save(data) {
  const record = {
    ma: 'BG' + Date.now().toString(36).toUpperCase().slice(-5) + crypto.randomBytes(1).toString('hex').toUpperCase(),
    thoiGian: new Date().toISOString(),
    ...data,
  };
  fs.mkdirSync(STORAGE_DIR, { recursive: true });
  fs.appendFileSync(LEADS_FILE, JSON.stringify(record) + '\n', 'utf8');
  return record;
}

function list() {
  if (!fs.existsSync(LEADS_FILE)) return [];
  return fs
    .readFileSync(LEADS_FILE, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter(Boolean)
    .reverse();
}

function toCsv(rows) {
  const cols = ['ma', 'thoiGian', 'nguon', 'ten', 'sdt', 'donvi', 'loai', 'soluong', 'mau', 'ghichu', 'trang'];
  const esc = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = "'" + s; // chặn công thức khi mở bằng Excel
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\r\n');
}

module.exports = { validate, validateChat, chuanSdt, save, list, toCsv, zaloText, STORAGE_DIR };
