'use strict';

/**
 * Gửi mail báo khách mới về Gmail của chủ website, qua Google Apps Script
 * (mã trong scripts/apps-script-gui-mail.gs).
 *
 * Cần 2 biến môi trường trên Render:
 *   MAIL_WEBHOOK_URL    URL ứng dụng web của Apps Script (kết thúc bằng /exec)
 *   MAIL_WEBHOOK_SECRET mã bí mật, trùng với MA_BI_MAT trong Apps Script
 * Thiếu một trong hai thì bỏ qua việc gửi mail, yêu cầu vẫn được lưu.
 */
const { site } = require('./site');

let warned = false;

function configured() {
  return Boolean(process.env.MAIL_WEBHOOK_URL && process.env.MAIL_WEBHOOK_SECRET);
}

async function send(tieuDe, noiDung) {
  if (!configured()) {
    if (!warned) { console.warn('[mail] Chưa đặt MAIL_WEBHOOK_URL / MAIL_WEBHOOK_SECRET, không gửi mail.'); warned = true; }
    return false;
  }
  const r = await fetch(process.env.MAIL_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ma: process.env.MAIL_WEBHOOK_SECRET, tieuDe, noiDung }),
    redirect: 'follow',
    signal: AbortSignal.timeout(20000),
  });
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch { /* Apps Script trả trang HTML khi lỗi */ }
  if (!r.ok || !j || !j.ok) throw new Error(`Apps Script trả ${r.status}${j && j.loi ? ': ' + j.loi : ''}`);
  return true;
}

function sdtDep(sdt) {
  return sdt.length === 10 ? `${sdt.slice(0, 4)} ${sdt.slice(4, 7)} ${sdt.slice(7)}` : sdt;
}

/** Soạn tiêu đề và nội dung mail cho một yêu cầu đã lưu. */
function soanMail(r) {
  const nguon = r.nguon || 'Form báo giá';
  const phan = [r.loai, r.soluong].filter(Boolean).join(' · ');
  const tieuDe = `[Website] Khách để SĐT ${sdtDep(r.sdt)}${phan ? ' · ' + phan : ''}`;
  const dong = [
    `Khách vừa để lại số điện thoại trên website ${site.name} (${nguon.toLowerCase()}).`,
    '',
    `SĐT, Zalo:   ${sdtDep(r.sdt)}`,
    `Nhắn Zalo:   https://zalo.me/${r.sdt}`,
    `Gọi:         tel:${r.sdt}`,
  ];
  if (r.ten) dong.push(`Họ tên:      ${r.ten}`);
  if (r.donvi) dong.push(`Đơn vị:      ${r.donvi}`);
  if (r.loai) dong.push(`Cần may:     ${r.loai}`);
  if (r.soluong) dong.push(`Số lượng:    ${r.soluong}`);
  if (r.mau) dong.push(`Mẫu quan tâm: ${r.mau}`);
  if (r.ghichu) dong.push('', 'Khách nhắn:', r.ghichu);
  if (r.trang) dong.push('', `Đang xem trang: ${site.url}${r.trang}`);
  dong.push(
    '',
    `Mã yêu cầu: ${r.ma}`,
    `Thời gian: ${new Date(r.thoiGian).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} (giờ Việt Nam)`,
    `Xem tất cả yêu cầu: ${site.url}/quan-tri`
  );
  return { tieuDe, noiDung: dong.join('\n') };
}

/** Gửi mail báo khách mới, không chặn trả lời cho khách; lỗi chỉ ghi log. */
function baoKhachMoi(record) {
  const { tieuDe, noiDung } = soanMail(record);
  return send(tieuDe, noiDung).catch((e) => {
    console.error(`[mail] Gửi mail cho yêu cầu ${record.ma} không được: ${e.message}`);
    return false;
  });
}

module.exports = { configured, send, soanMail, baoKhachMoi };
