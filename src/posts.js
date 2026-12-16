'use strict';

/**
 * Bài viết mục Tin tức.
 *
 * Mỗi bài là một file .md trong content/tin-tuc, tên file dạng
 *   2026-12-15-ten-bai-khong-dau.md
 * Phần đầu file (giữa hai dòng ---) khai báo thông tin bài, xem content/HUONG-DAN-VIET-BAI.md.
 * Bài có `nhap: true` hoặc ngày đăng ở tương lai sẽ không hiện.
 */

const fs = require('node:fs');
const path = require('node:path');
const { Marked } = require('marked');
const { bySlug } = require('./catalog');

const POSTS_DIR = path.join(__dirname, '..', 'content', 'tin-tuc');
const FILE_RE = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const KHO_JSON = path.join(__dirname, '..', 'content', 'kho-anh.json');

/** Kích thước ảnh trong kho ảnh tự chụp (content/kho-anh.json), theo đường dẫn. */
let khoCache = null;
function khoAnh() {
  if (khoCache && process.env.NODE_ENV === 'production') return khoCache;
  const map = new Map();
  try {
    for (const a of JSON.parse(fs.readFileSync(KHO_JSON, 'utf8')).anh || []) map.set(a.anh, a);
  } catch { /* chưa có kho ảnh */ }
  khoCache = map;
  return map;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function safeHref(href) {
  const h = String(href || '').trim();
  if (/^(https?:|mailto:|tel:)/i.test(h) || h.startsWith('/') || h.startsWith('#')) return h;
  return null;
}

function safeImg(src) {
  const s = String(src || '').trim();
  if (s.startsWith('/img/') || s.startsWith('https://images.unsplash.com/')) return s;
  return null;
}

const md = new Marked({
  gfm: true,
  renderer: {
    // Không cho chèn HTML thô vào bài, chỉ dùng cú pháp Markdown.
    html({ text }) {
      return esc(text);
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const h = safeHref(href);
      if (!h) return text;
      const external = /^https?:/i.test(h);
      return `<a href="${esc(h)}"${title ? ` title="${esc(title)}"` : ''}${external ? ' target="_blank" rel="noopener nofollow"' : ''}>${text}</a>`;
    },
    image({ href, title, text }) {
      const src = safeImg(href);
      if (!src) return '';
      const cap = title ? `<figcaption>${esc(title)}</figcaption>` : '';
      const k = khoAnh().get(src);
      const size = k ? ` width="${k.rong}" height="${k.cao}"` : '';
      const doc = k && k.cao > k.rong ? ' class="doc"' : '';
      return `<figure${doc}><img src="${esc(src)}" alt="${esc(text)}"${size} loading="lazy" decoding="async">${cap}</figure>`;
    },
    // Tiêu đề trong bài bắt đầu từ cấp 2, vì tiêu đề bài đã là cấp 1.
    heading({ tokens, depth }) {
      const level = Math.min(Math.max(depth, 2), 4);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
  },
});

/** Đọc phần khai báo đầu file dạng "khoa: gia tri". */
function parseFrontMatter(raw) {
  const m = raw.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data = {};
  m[1].split(/\r?\n/).forEach((line) => {
    const kv = line.match(/^([a-z_]+)\s*:\s*(.*)$/i);
    if (!kv) return;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (v === 'true') v = true;
    else if (v === 'false') v = false;
    data[kv[1].toLowerCase()] = v;
  });
  return { data, body: m[2] };
}

function plain(htmlText) {
  return htmlText.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function loadOne(file) {
  const fm = file.match(FILE_RE);
  if (!fm) return null;
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  const { data, body } = parseFrontMatter(raw);
  if (!data.tieu_de) {
    console.warn(`[tin-tuc] Bỏ qua ${file}: thiếu tieu_de`);
    return null;
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(data.ngay || '') ? data.ngay : fm[1];
  const cat = data.nganh ? bySlug.get(data.nganh) : null;
  const html = md.parse(body);
  const text = plain(html);
  const words = text.split(' ').filter(Boolean).length;
  return {
    slug: fm[2],
    file,
    title: data.tieu_de,
    date,
    description: data.mo_ta || text.slice(0, 160),
    cat,
    image: data.anh || (cat ? cat.cover : '/img/kho/cong-so/dong-phuc-polo-xanh-doan-1.jpg'),
    imageAlt: data.anh_mo_ta || (cat ? cat.coverAlt : ''),
    draft: data.nhap === true,
    html,
    minutes: Math.max(1, Math.round(words / 220)),
  };
}

let cache = null;

function loadAll() {
  let files = [];
  try {
    files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
  } catch {
    return [];
  }
  const seen = new Set();
  const out = [];
  files.forEach((f) => {
    try {
      const p = loadOne(f);
      if (!p) return;
      if (seen.has(p.slug)) {
        console.warn(`[tin-tuc] Bỏ qua ${f}: trùng đường dẫn ${p.slug}`);
        return;
      }
      seen.add(p.slug);
      out.push(p);
    } catch (err) {
      console.warn(`[tin-tuc] Lỗi đọc ${f}: ${err.message}`);
    }
  });
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title, 'vi')));
}

function all() {
  if (!cache || process.env.NODE_ENV !== 'production') cache = loadAll();
  return cache;
}

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
function todayVN() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function published() {
  const today = todayVN();
  return all().filter((p) => !p.draft && p.date <= today);
}

function bySlugPublished(slug) {
  return published().find((p) => p.slug === slug) || null;
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${Number(d)}/${Number(m)}/${y}`;
}

module.exports = { khoAnh, KHO_JSON, published, bySlugPublished, formatDate, parseFrontMatter, POSTS_DIR, FILE_RE };
