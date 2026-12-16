# Hướng dẫn viết bài cho mục Tin tức

File này dành cho cả người viết lẫn AI viết bài tự động. Mọi bài đăng lên website phải theo đúng các quy tắc dưới đây.

## 1. Tạo file bài viết

- Thư mục: `content/tin-tuc/`
- Tên file: `NĂM-THÁNG-NGÀY-duong-dan-bai.md`, ví dụ `2026-12-16-cach-chon-size-ao-polo.md`.
  - Phần đường dẫn chỉ dùng chữ thường không dấu, số và dấu gạch ngang. Dài tối đa khoảng 60 ký tự.
  - Phần này sẽ là địa chỉ bài: `/tin-tuc/cach-chon-size-ao-polo`. Không đổi sau khi đã đăng.
- Đầu file là phần khai báo, nằm giữa hai dòng `---`:

```
---
tieu_de: Cách chọn size áo polo đồng phục cho cả công ty
ngay: 2026-12-16
mo_ta: Một câu 120–160 ký tự tóm tắt bài, hiện trên Google và khi chia sẻ link.
nganh: cong-so-doanh-nghiep
anh: 1720514496268-44bb31c03815
anh_mo_ta: Ba áo polo đồng phục xếp cạnh nhau
---
```

| Khóa | Bắt buộc | Ý nghĩa |
|---|---|---|
| `tieu_de` | Có | Tiêu đề bài, 40–70 ký tự, chứa từ khóa chính |
| `ngay` | Có | Ngày đăng `YYYY-MM-DD`. Bài có ngày ở tương lai chỉ hiện khi tới ngày đó |
| `mo_ta` | Có | Tóm tắt 120–160 ký tự |
| `nganh` | Không | Một trong `cong-so-doanh-nghiep`, `hoc-sinh-mam-non`, `bao-ho-lao-dong`, `nha-hang-khach-san-y-te` |
| `anh` | Nên có | Ảnh bìa. **Ưu tiên ảnh tự chụp trong kho** `content/kho-anh.json` (giá trị `anh`, dạng `/img/kho/...jpg`). Nếu kho không có ảnh hợp, dùng mã ảnh trong `src/catalog.js`. Bỏ trống thì dùng ảnh bìa của ngành |
| `anh_mo_ta` | Nên có | Mô tả ngắn nội dung ảnh |
| `nhap` | Không | Ghi `nhap: true` để ẩn bài |
| `chu_de` | Có với bài AI viết | Nguyên văn chủ đề lấy từ `content/chu-de.md` |

- Nội dung bài viết bằng Markdown: `## Tiêu đề mục`, `### Tiêu đề nhỏ`, `**chữ đậm**`, danh sách `- `, bảng, `> trích dẫn`.
- Không dùng HTML trong bài. Website sẽ hiện HTML thành chữ thường.
- Ảnh trong bài: `![Mô tả ảnh](/img/kho/...jpg "Chú thích ngắn dưới ảnh")`, đặt trên một dòng riêng. Chỉ dùng ảnh trong `public/img` hoặc mã ảnh đã có trong `src/catalog.js` (viết thành `https://images.unsplash.com/photo-MÃ-ẢNH?auto=format&fit=crop&w=1200&q=75`).

### Kho ảnh tự chụp

- `content/kho-anh.json` liệt kê ảnh đồng phục thật do xưởng chụp: `anh` (đường dẫn), `mo_ta` (tên mẫu), `nganh`, `rong`, `cao` (phần lớn là ảnh dọc có người mẫu).
- Mỗi bài nên có ảnh bìa từ kho và **1–3 ảnh trong bài**, chọn ảnh cùng `nganh` và sát chủ đề. Không dùng một ảnh hai lần trong cùng bài, và tránh ảnh mà 5 bài mới nhất đã dùng.
- **Mở xem ảnh trước khi dùng.** Viết `anh_mo_ta` và chữ mô tả trong `![...]` theo đúng những gì nhìn thấy (màu, kiểu áo, vải), dùng `mo_ta` trong kho làm gợi ý. Không đoán chất liệu nếu `mo_ta` không ghi.
- Không viết rằng người trong ảnh là nhân viên hay khách hàng cụ thể, và không nêu tên thương hiệu in trên áo.
- Thêm ảnh mới vào kho: đặt ảnh vào các thư mục con đặt tên theo mẫu, rồi chạy `npm run anh -- "đường dẫn thư mục"` trên máy Windows (xem README).
- Liên kết nội bộ nên có 2–4 cái, ví dụ `[áo polo đồng phục](/san-pham/cong-so-doanh-nghiep/ao-polo-dong-phuc)`, `[nhận báo giá](/bao-gia)`, `[hướng dẫn chọn size](/ho-tro#chon-size)`. Chỉ dẫn tới trang có thật. Danh sách ngành và mẫu nằm trong `src/catalog.js`.

## 2. Người đọc và giọng văn

- Người đọc: người phụ trách mua đồng phục ở công ty, trường học, nhà máy, nhà hàng, khách sạn, phòng khám. Họ bận, cần thông tin dùng được ngay.
- Viết tiếng Việt chuẩn, câu ngắn, xưng "chúng tôi", gọi người đọc là "bạn" hoặc "đơn vị của bạn".
- Độ dài 800–1.200 chữ. Mở bài 2–3 câu đi thẳng vào vấn đề. Mỗi mục `##` trả lời một câu hỏi cụ thể. Kết bài 2–3 câu tóm lại điều quan trọng nhất.
- Ưu tiên lời khuyên thực tế: so sánh, danh sách kiểm tra, sai lầm hay gặp, câu hỏi nên đặt khi đặt may.
- Không dùng câu sáo rỗng ("trong thời đại ngày nay", "không thể phủ nhận", "đóng vai trò vô cùng quan trọng"), không biểu tượng cảm xúc, không viết hoa cả câu, không nhồi từ khóa.
- Không cần chèn lời mời mua hàng trong bài. Cuối mỗi bài website đã tự có khung "Nhận báo giá". Tối đa một câu nhắc nhẹ ở kết bài.

## 3. Những điều tuyệt đối không viết

Thông tin sai làm mất uy tín và có thể vi phạm quy định quảng cáo. Không được viết:

- **Giá cả, mức giá, khoảng giá, khuyến mãi, chiết khấu**, kể cả "giá chỉ từ...".
- **Số liệu về công ty** mà không có trong `src/site.js`: năm thành lập, số năm kinh nghiệm, số công nhân, công suất, số khách hàng, tên khách hàng, giải thưởng, chứng nhận.
- **Cam kết** về thời gian giao hàng, bảo hành, đổi trả, số lượng tối thiểu. Có thể viết "thời gian may phụ thuộc số lượng và mẫu, nhân viên sẽ báo cụ thể khi báo giá".
- **Khẳng định đạt tiêu chuẩn** cụ thể (TCVN, ISO, EN...) cho sản phẩm của công ty. Với đồ bảo hộ, chỉ nói chung rằng đơn vị cần kiểm tra yêu cầu an toàn của ngành mình.
- **Lời khuyên y tế, pháp lý** vượt quá kiến thức phổ thông về trang phục.
- Tên hoặc nhận xét về thương hiệu, xưởng may khác.
- Số liệu thị trường, nghiên cứu, thống kê không có nguồn kiểm chứng được.

Nếu một ý cần số liệu mà không chắc chắn, hãy viết theo hướng định tính ("thường", "phần lớn", "tùy loại vải") hoặc bỏ ý đó.

Thông tin công ty chỉ lấy từ `src/site.js`: tên, hotline, Zalo, email, giờ làm việc, địa chỉ 3 cửa hàng.

## 4. Chọn chủ đề

- Chủ đề **đã dùng** gồm:
  - các dòng đã đánh dấu `- [x]` trong `content/chu-de.md` trên nhánh `main` và trên mọi nhánh `bai-viet/*`;
  - giá trị `chu_de:` của mọi bài trong `content/tin-tuc/` trên nhánh `main`;
  - giá trị `chu_de:` của mọi bài trên các nhánh `bai-viet/*` còn trên GitHub (bài đang chờ duyệt).
- Lấy dòng `- [ ]` đầu tiên trong `content/chu-de.md` mà chưa dùng. Ghi nguyên văn chữ của dòng đó (bỏ `- [ ] `) vào khóa `chu_de:` ở đầu bài.
- **Không sửa `content/chu-de.md`** trong bài gửi duyệt, để các bài chờ duyệt không đụng nhau khi Merge. Việc đánh dấu `[x]` do người làm khi rảnh, không bắt buộc.
- Trước khi viết, đọc tiêu đề các bài đã có (và đang chờ duyệt) để không viết trùng ý.
- Nếu hết chủ đề, không tự viết bài. Thay vào đó, đề xuất 20 chủ đề mới trong phần mô tả yêu cầu duyệt.
- Bỏ một bài chờ duyệt mà muốn AI viết lại chủ đề đó: bấm **Close pull request**, rồi bấm **Delete branch**.

## 5. Kiểm tra trước khi gửi duyệt

1. Chạy `npm ci` rồi `npm run check`, tất cả phải đạt.
2. Đọc lại bài theo mục 3. Mọi câu có số liệu phải chắc chắn đúng hoặc bỏ đi.
3. Kiểm tra mọi liên kết nội bộ trỏ tới trang có thật.
