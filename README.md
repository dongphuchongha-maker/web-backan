# Website Đồng phục Bắc Kạn

Website giới thiệu, danh mục đồng phục và nhận yêu cầu báo giá qua Zalo.
Viết bằng Node.js (Express + EJS), không cần cơ sở dữ liệu.

## Chạy thử trên máy

Cần Node.js 18.18 trở lên.

```powershell
npm install
npm start
```

Mở http://localhost:3000. Kiểm tra nhanh toàn bộ trang và form:

```powershell
npm run check
```

## Các trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Trang chủ |
| `/san-pham` | Tất cả mẫu, chia theo 4 ngành |
| `/san-pham/<ngành>` | Trang ngành (công sở, học sinh, bảo hộ, nhà hàng – y tế) |
| `/san-pham/<ngành>/<mẫu>` | Trang chi tiết từng mẫu |
| `/tin-tuc`, `/tin-tuc/<bài>` | Bài viết kinh nghiệm, kèm `/tin-tuc/rss.xml` |
| `/gioi-thieu` | Về chúng tôi |
| `/ho-tro` | Quy trình, size, thanh toán, bảo hành, bảo quản |
| `/lien-he` | 3 cửa hàng và thông tin liên hệ |
| `/bao-gia` | Form nhận báo giá |
| `/quan-tri` | Xem các yêu cầu báo giá (cần đăng nhập) |
| `/sitemap.xml`, `/robots.txt` | Cho Google |

## Sửa nội dung

- **Thông tin công ty** (hotline, Zalo, email, giờ làm việc, địa chỉ cửa hàng): `src/site.js`
- **Ngành và mẫu đồng phục** (tên, mô tả, chất liệu, ảnh): `src/catalog.js`
- **Chữ trên các trang**: thư mục `views/`
- **Màu sắc, kiểu chữ**: `public/css/site.css` (các biến ở đầu file)

### Viết bài cho mục Tin tức

Mỗi bài là một file trong `content/tin-tuc/`. Cách đặt tên file, các khóa ở đầu bài và những điều không được viết nằm trong [content/HUONG-DAN-VIET-BAI.md](content/HUONG-DAN-VIET-BAI.md).

Viết trên GitHub: vào thư mục `content/tin-tuc`, bấm **Add file > Create new file**, đặt tên như `2026-12-20-ten-bai.md`, chép phần đầu của một bài có sẵn rồi viết nội dung, bấm **Commit changes**. Khoảng 1–2 phút sau bài hiện trên website.

- Ẩn bài: thêm dòng `nhap: true` ở phần đầu bài.
- Hẹn ngày đăng: ghi `ngay:` là một ngày ở tương lai. Bài tự hiện từ ngày đó.
- `npm run check` kiểm tra từng bài: thiếu thông tin, liên kết hỏng, ảnh không có, lỡ ghi giá tiền.

**AI viết bài hằng ngày:** 6:00 sáng mỗi ngày, một tác vụ hẹn giờ của Claude Code đọc `content/chu-de.md`, viết bài theo hướng dẫn trên, chạy `npm run check` và **tự đăng thẳng lên website** (đẩy lên nhánh `main`). Nếu bài không qua kiểm tra, nó không đăng mà để bài ở nhánh `bai-viet/<ngày>` cho bạn xem. Muốn gỡ một bài, xoá file của bài đó trong `content/tin-tuc/`. Thêm, bớt chủ đề trong `content/chu-de.md`.

### Trang "Mẫu đã may" (/mau-dong-phuc)

Trang này tự dựng từ kho ảnh tự chụp: mỗi thư mục mẫu là một sản phẩm, ảnh trong thư mục là bộ ảnh của mẫu đó.
Mẫu được xếp vào danh mục (polo, áo phông, sơ mi, áo khoác, áo lớp, bảo hộ, nhà hàng, áo bếp, tạp dề, spa)
theo từ khoá trong tên thư mục; luật xếp nằm ở `src/mau.js` (mảng `DANH_MUC`).

- Thêm ảnh bằng `npm run anh` như bên dưới: mẫu mới tự hiện, ảnh nhỏ cho thẻ mẫu cũng tự tạo.
- Nếu chỉ sửa `content/kho-anh.json` bằng tay, chạy thêm `npm run anh-nho` để tạo hoặc dọn ảnh nhỏ.
- Muốn một mẫu về đúng danh mục, đặt tên thư mục có từ khoá của danh mục đó (ví dụ "tạp dề", "áo bếp", "sơ mi").

### Kho ảnh tự chụp cho bài viết

AI viết bài lấy ảnh bìa và ảnh trong bài từ kho ảnh `public/img/kho/`, danh sách nằm ở `content/kho-anh.json`.

Thêm ảnh mới (chỉ chạy trên máy Windows):

1. Xếp ảnh vào các thư mục con, **mỗi mẫu một thư mục, tên thư mục là mô tả mẫu**, ví dụ `ÁO BẾP\áo bếp đỏ phối đen cộc tay`.
2. Chạy lệnh:

   ```powershell
   npm run anh -- "C:\Users\ADMIN\Downloads\TỔNG HỢP CÁC LOẠI ĐỒNG PHỤC TỰ CHỤP" --toi-da 3
   ```

   - Mỗi mẫu lấy tối đa 3 ảnh khi có `--toi-da 3` (mặc định 4). Ảnh được xoay đúng chiều, thu nhỏ còn cạnh dài 1600 px và xóa thông tin GPS trong ảnh.
   - Thư mục có tên chứa một chữ trong `content/kho-anh-bo-qua.txt` sẽ bị bỏ qua (ảnh feedback, áo in logo thương hiệu hoặc tổ chức khác). Muốn bỏ thêm mẫu nào thì thêm một dòng vào file đó.
   - Ảnh đã có trong kho thì không thêm lại, nên chạy lại nhiều lần vẫn an toàn.
3. Chạy `npm run check`, rồi commit và push để đưa ảnh lên GitHub.

Bỏ một ảnh khỏi kho: xóa file ảnh trong `public/img/kho/` và xóa mục tương ứng trong `content/kho-anh.json`.

### Thay ảnh tạm bằng ảnh thật

Ảnh hiện tại lấy tạm từ Unsplash (miễn phí, được phép dùng thương mại).
Để dùng ảnh của bạn:

1. Chép ảnh vào `public/img/`, ví dụ `public/img/ao-polo-xanh.jpg`. Nên dùng ảnh dọc tỉ lệ 4:5, rộng khoảng 1000px, dung lượng dưới 300 KB.
2. Trong `src/catalog.js`, đổi `image: '1720514496268-...'` thành `image: '/img/ao-polo-xanh.jpg'`.
3. Sửa `alt` cho đúng nội dung ảnh, giúp Google và người khiếm thị hiểu ảnh.

Ảnh ở trang chủ và trang giới thiệu nằm trong `views/home.ejs` và `views/about.ejs`. Tìm `img('...')` và đổi theo cách trên.

Khi đã thay hết ảnh Unsplash, có thể xóa `https://images.unsplash.com` trong phần `img-src` của `server.js`.

## Form báo giá và Zalo

Zalo không cho website tự gửi tin nhắn vào số cá nhân. Website làm như sau:

1. Khách điền form. Máy chủ kiểm tra dữ liệu, lưu lại, tạo **mã yêu cầu** (ví dụ `BG4K2QF3A`).
2. Màn hình hiện nội dung đã soạn sẵn và nút **"Chép nội dung và mở Zalo"**. Nút này mở chat với 0968 947 251, khách chỉ cần dán và gửi.
3. Nếu khách không gửi qua Zalo, bạn vẫn xem được yêu cầu ở `/quan-tri` và gọi lại cho khách.

Muốn nhận thông báo tự động qua Zalo thì phải có Zalo Official Account đã xác thực doanh nghiệp. Đây là phần nâng cấp sau.

Form có chặn spam: giới hạn 8 lần gửi mỗi 15 phút cho mỗi người, và có ô bẫy ẩn để lọc bot.

## Khung chat tư vấn và mail báo khách mới

Góc dưới bên phải mọi trang có nút **Tư vấn**. Khung chat chạy theo kịch bản có sẵn, không dùng AI và không tốn phí:

1. Hỏi khách cần may loại nào và khoảng bao nhiêu áo. Khách bấm nút chọn nhanh hoặc tự gõ.
2. Xin số điện thoại Zalo. Khách gõ số vào bất kỳ lúc nào cũng được nhận.
3. Website lưu yêu cầu (xem ở `/quan-tri`, cột nguồn ghi "Khung chat") và **gửi mail về Gmail của bạn**. Mail có số điện thoại, nút nhắn Zalo, loại áo, số lượng, lời khách nhắn và trang khách đang xem.

Form báo giá cũng gửi mail như vậy. Bản Render miễn phí xoá file lưu trữ mỗi khi khởi động lại, nên **mail là bản lưu chắc chắn nhất**.

Câu chữ và nút chọn nằm trong `public/js/chat.js` và `chatOptions` trong `src/site.js`.

### Cài gửi mail bằng Google Apps Script (làm một lần)

Mail được gửi bằng chính Gmail của bạn, về chính hộp thư đó. Không cần ghi địa chỉ mail vào website.

1. Mở `rieng-tu/apps-script-gui-mail.gs` (chỉ có trên máy này, đã có sẵn mã bí mật). Nếu mất file này, dùng `scripts/apps-script-gui-mail.gs` và tự đặt một mã bí mật dài.
2. Vào https://script.google.com bằng Gmail muốn nhận thông báo. Bấm **Dự án mới**, xoá mã có sẵn, dán toàn bộ file vào, bấm Lưu.
3. Chọn hàm `thuGuiMail` ở thanh trên, bấm **Chạy**, cho phép quyền gửi mail. Hộp thư sẽ nhận mail thử.
4. Bấm **Triển khai** > **Tùy chọn triển khai mới** > biểu tượng bánh răng > **Ứng dụng web**. Chọn *Thực thi với tư cách: Tôi* và *Người có quyền truy cập: Bất kỳ ai*. Bấm Triển khai, chép **URL ứng dụng web** (kết thúc bằng `/exec`).
5. Trên Render: dịch vụ `dongphuc-backan` > **Environment** > thêm 2 biến rồi lưu:
   - `MAIL_WEBHOOK_URL`: URL vừa chép
   - `MAIL_WEBHOOK_SECRET`: mã trong `rieng-tu/MA-BI-MAT-RENDER.txt`
6. Render tự khởi động lại. Vào website, để lại một số điện thoại thử trong khung chat, mail sẽ tới sau vài giây.

Nếu sửa mã Apps Script, phải **Triển khai > Quản lý triển khai > sửa > Phiên bản mới** thì mới có hiệu lực. Gmail thường cho gửi khoảng 100 mail mỗi ngày bằng cách này. Không gửi được mail thì yêu cầu vẫn được lưu, và lỗi ghi trong Logs của Render (dòng bắt đầu bằng `[mail]`).

## Trang quản trị

Đặt hai biến môi trường `ADMIN_USER` và `ADMIN_PASSWORD`. Sau đó vào `/quan-tri` và đăng nhập bằng hai giá trị này.
Tại đây bạn xem danh sách yêu cầu, bấm gọi hoặc nhắn Zalo cho khách, và tải file CSV để mở bằng Excel.
Nếu không đặt hai biến này, trang quản trị sẽ tắt.

Yêu cầu báo giá được lưu trong file `yeu-cau-bao-gia.jsonl`, nằm ở thư mục `STORAGE_DIR` (mặc định là `storage/`). **Nên tải CSV định kỳ để lưu dự phòng.**

## Đưa lên GitHub

1. Vào https://github.com/new, tạo repository tên `dongphuc-backan` và chọn **Private**.
2. Trong thư mục dự án, chạy lần lượt các lệnh sau (thay `TEN-TAI-KHOAN` bằng tên GitHub của bạn):

```powershell
git add .
```

```powershell
git commit -m "Website Đồng phục Bắc Kạn"
```

```powershell
git remote add origin https://github.com/TEN-TAI-KHOAN/dongphuc-backan.git
```

```powershell
git push -u origin main
```

## Deploy miễn phí trên Render (đang dùng)

File `render.yaml` đã cấu hình sẵn gói **Free**, máy chủ Singapore, tự deploy lại mỗi khi `git push`.

1. Đăng nhập https://dashboard.render.com bằng tài khoản GitHub.
2. Chọn **New > Blueprint**, chọn repository `web-backan`, rồi bấm **Apply**.
3. Mật khẩu trang quản trị do Render tự tạo. Xem trong **Environment > ADMIN_PASSWORD**. Tên đăng nhập là `quantri`.
4. Địa chỉ hiện tại: https://dongphuc-backan.onrender.com. Khi có tên miền riêng: vào **Settings > Custom Domains** để thêm tên miền, khai báo bản ghi DNS mà Render đưa ra (A `@` → `216.24.57.1`, CNAME `www` → `dongphuc-backan.onrender.com`), rồi đổi `SITE_URL` trong `render.yaml` và push.

Giới hạn của gói miễn phí:
- Nếu 15 phút không có ai truy cập, website tạm ngủ. Người vào sau đó phải chờ khoảng 1 phút để website chạy lại.
- Dữ liệu trong `/quan-tri` bị xóa mỗi khi website ngủ hoặc deploy lại. Kênh nhận báo giá chính vẫn là tin nhắn Zalo khách gửi.
- Khi cần chạy ổn định, nâng lên gói Starter (7 USD/tháng) hoặc chuyển sang Hostinger theo hướng dẫn dưới.

## Deploy lên Hostinger

Cần gói hosting có hỗ trợ **Node.js**, ví dụ Business hoặc Cloud. Gói Premium và Single không chạy được Node.js.

1. Vào **hPanel**, thêm website mới, chọn loại **Node.js app** (Hostinger có thể đặt tên mục hơi khác).
2. Chọn **Import from GitHub**, cấp quyền cho Hostinger, rồi chọn repository `dongphuc-backan`, nhánh `main`.
3. Cấu hình build:
   - Framework: **Express** (hoặc "Other")
   - Node version: **20** hoặc **22**
   - Entry file: `server.js`
   - Build command: `npm install`
   - Start command: `npm start`
4. Thêm **Environment variables**:
   - `NODE_ENV` = `production`
   - `SITE_URL` = `https://dongphuctaibackan.id.vn`
   - `ADMIN_USER` = tên đăng nhập bạn chọn
   - `ADMIN_PASSWORD` = một mật khẩu mạnh
   - `STORAGE_DIR` = một thư mục nằm ngoài thư mục code, nếu Hostinger cho phép. Như vậy dữ liệu báo giá không mất khi deploy lại.
5. Bấm **Deploy**. Sau đó gắn tên miền `dongphuctaibackan.id.vn` vào website và bật **SSL** (miễn phí).
6. Từ lần sau, mỗi lần bạn `git push`, Hostinger sẽ deploy lại (nếu bật tự động deploy). Nếu không, bấm Redeploy trong hPanel.

Sau khi chạy, mở `https://dongphuctaibackan.id.vn/healthz`. Nếu thấy chữ `ok` là máy chủ đang chạy.

### Gửi website cho Google

Vào https://search.google.com/search-console, thêm tên miền, rồi gửi sitemap `https://dongphuc-backan.onrender.com/sitemap.xml` (chọn kiểu "Tiền tố URL").

## Cấu trúc thư mục

```
server.js            Máy chủ Express, các đường dẫn
src/site.js          Thông tin công ty
src/catalog.js       Ngành và mẫu đồng phục
src/leads.js         Kiểm tra và lưu yêu cầu báo giá
src/posts.js         Đọc bài viết mục Tin tức
content/tin-tuc/     Các bài viết (Markdown)
content/chu-de.md    Danh sách chủ đề cho AI viết bài
views/               Giao diện các trang (EJS)
public/css/site.css  Toàn bộ kiểu dáng
public/js/site.js    Menu điện thoại, form báo giá, chép sang Zalo
public/img/          Logo, favicon, ảnh của bạn
scripts/check.js     Kiểm tra tự động
design/DESIGN.md     Nguyên tắc thiết kế
```

## Nội dung cần bạn xác nhận

Các nội dung sau được viết dựa trên trang tham khảo và kiến thức chung về ngành may. Bạn nên rà lại cho đúng thực tế:

- Chất liệu gợi ý của từng mẫu (`src/catalog.js`).
- Phần size, thanh toán, bảo hành ở `/ho-tro`.
- Câu "Đủ size nam, nữ, trẻ em; nhận may theo số đo" ở trang chi tiết mẫu (`views/product.ejs`).
- Logo đang dùng là file `logo hồng hà new.png`.
