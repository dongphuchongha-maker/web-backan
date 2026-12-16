/**
 * Gửi mail báo khách mới từ website Đồng phục Bắc Kạn về Gmail của bạn.
 *
 * Cách cài (làm một lần, xem README mục "Gửi mail khi khách để lại SĐT"):
 * 1. Vào https://script.google.com, bấm "Dự án mới", xoá hết mã có sẵn, dán toàn bộ file này vào.
 * 2. Thay DAN_MA_BI_MAT_VAO_DAY bằng mã bí mật (cùng giá trị với MAIL_WEBHOOK_SECRET trên Render).
 * 3. Chọn hàm thuGuiMail, bấm "Chạy", cấp quyền gửi mail. Hộp thư sẽ nhận một mail thử.
 * 4. Bấm "Triển khai" > "Tùy chọn triển khai mới" > loại "Ứng dụng web":
 *    Thực thi với tư cách: Tôi. Người có quyền truy cập: Bất kỳ ai.
 * 5. Chép "URL ứng dụng web" (kết thúc bằng /exec) vào MAIL_WEBHOOK_URL trên Render.
 *
 * Mail luôn gửi về chính tài khoản Google chạy mã này, nên không cần ghi địa chỉ mail ở đâu cả.
 */
const MA_BI_MAT = 'DAN_MA_BI_MAT_VAO_DAY';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (MA_BI_MAT === 'DAN_MA_BI_MAT_VAO_DAY' || d.ma !== MA_BI_MAT) return traLoi_({ ok: false, loi: 'sai ma' });
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: String(d.tieuDe || 'Khách mới từ website').slice(0, 200),
      body: String(d.noiDung || '').slice(0, 8000),
      name: 'Website Đồng phục Bắc Kạn',
    });
    return traLoi_({ ok: true });
  } catch (err) {
    return traLoi_({ ok: false, loi: String(err).slice(0, 200) });
  }
}

/** Chạy hàm này một lần trong trình sửa mã để cấp quyền và nhận mail thử. */
function thuGuiMail() {
  MailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    'Thử: website Đồng phục Bắc Kạn gửi mail được rồi',
    'Nếu bạn đọc được mail này thì phần gửi mail đã cài xong. Bước tiếp theo: Triển khai thành Ứng dụng web.'
  );
}

function traLoi_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
