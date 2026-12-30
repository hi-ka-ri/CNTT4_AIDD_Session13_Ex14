# Bộ Review Chung Cho Dự Án Đặt Phòng Họp

Phiên bản: `1.1`  
Áp dụng cho: `starter-booking-app` và các nhánh/dự án mở rộng của nhóm.  
Yêu cầu công cụ: Chỉ dùng công cụ miễn phí có sẵn trong máy (`git`, `node >= 22.13`, `node --test`, trình duyệt / `curl`). Không bắt buộc công cụ trả phí.

## Lời giao chuẩn (1 câu)

Người dùng trong nhóm chỉ cần mở một **hội thoại mới** tại thư mục dự án (hoặc nhánh cần kiểm) và gửi đúng một câu sau:

> Thực hiện code review dự án hiện tại theo đúng phạm vi, checklist, mẫu báo cáo và điều không được làm trong `docs/reviews/review-checklist.md`.

---

## 1. Phạm vi review (Scope)

### Trong phạm vi
- Mã nguồn backend: `server/` (`server/index.js`, `server/db.js`, các module API nếu có).
- Mã nguồn frontend: `src/` (`App.jsx`, `BookingForm.jsx`, `RoomsView.jsx`, `MyBookingsView.jsx`, `DateField.jsx`, `date.js`, `styles.css`, và các component mới nếu có).
- Kiểm thử tự động: `tests/` (chạy `node --test` để kiểm tra hiện trạng test, không sửa test).
- Quy tắc sản phẩm & giao diện: đối chiếu với `AGENTS.md`.

### Ngoài phạm vi
- Thư mục tạo tự động hoặc dữ liệu tạm: `node_modules/`, `dist/`, `server/data.db`, `evidence/`.
- Định dạng phong cách cá nhân không ảnh hưởng chức năng, khả năng đọc hoặc khả năng bảo trì (ví dụ: dấu nháy đơn/kép, khoảng trắng trang trí).
- Không cài thêm thư viện ngoài hoặc dùng công cụ phân tích trả phí.

---

## 2. Checklist kiểm tra

### A. Tuân thủ quy tắc sản phẩm & giao diện (`AGENTS.md`)
- [ ] **A1. Điều hướng 3 màn hình & màu chủ đạo:** Thanh trên cùng hiển thị `Đặt phòng họp` và đủ 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; màu chủ đạo `#b3121b` dùng đúng cho thương hiệu, mục đang chọn và nút chính.
- [ ] **A2. Định dạng ngày hiển thị vs. API:** Giao diện hiển thị ngày dạng `DD/MM/YYYY` (bộ lọc, thẻ phòng, thẻ lịch, hộp thoại), trong khi API nhận/trả `YYYY-MM-DD`.
- [ ] **A3. Bố cục thẻ & responsive:** Danh sách phòng và lịch dùng dạng thẻ (card) xem tốt trên điện thoại, không dùng `<table>`.
- [ ] **A4. Luồng hủy lịch & xác nhận:** Hủy lịch chỉ đổi trạng thái thành `Đã hủy` (không xóa bản ghi), nút `Hủy lịch` chỉ hiện khi trạng thái `Đã đặt`, có hộp thoại xác nhận bằng tiếng Việt trước khi hủy.
- [ ] **A5. Giới hạn phạm vi sản phẩm:** Không tự ý thêm màn đăng nhập, không thêm chức năng quản lý (thêm/sửa/xóa) phòng họp, không chép dữ liệu giả từ mockup vào ứng dụng.

### B. Dữ liệu đầu vào, kiểm tra hợp lệ & xử lý lỗi
- [ ] **B1. Kiểm tra đầu vào API:** Các endpoint `POST`/`PATCH` kiểm tra đầy đủ trường bắt buộc, chuỗi chỉ có khoảng trắng, ngày không tồn tại (ví dụ `2030-02-31`), khung giờ ngược/bằng nhau, và phòng không tồn tại.
- [ ] **B2. Xử lý JSON lỗi & mã trạng thái HTTP:** Gửi JSON hỏng hoặc thiếu trường trả về `400` kèm thông báo lỗi tiếng Việt; không tồn tại trả về `404`; xung đột nghiệp vụ trả về `409`; server vẫn sống sau yêu cầu lỗi.
- [ ] **B3. Chuẩn hóa dữ liệu trước khi lưu & truy vấn:** Chuỗi đầu vào (tiêu đề, người đặt) được cắt khoảng trắng thừa nhất quán giữa frontend và backend để tránh lệch kết quả lọc/hiển thị.
- [ ] **B4. Xử lý lỗi phía giao diện (Frontend):** Mọi lời gọi `fetch` kiểm tra `response.ok`, bắt lỗi trong `.catch`/`try-catch`, hiển thị thông báo rõ ràng cho người dùng và không làm kẹt hộp thoại/trạng thái tải.
- [ ] **B5. Kiểm tra nghiêm ngặt enum/cờ boolean & giới hạn kích thước dữ liệu:** Tham số dạng tập giá trị cố định (enum như `scope`) và cờ boolean (như `repeatWeekly`, `skipConflicts`) phải kiểm tra đúng kiểu và đúng tập giá trị hợp lệ, trả về `400` khi sai thay vì âm thầm fallback sang giá trị mặc định hoặc ép kiểu truthy/falsy lỏng (ví dụ chuỗi `"false"` bị coi là `true`). Các endpoint đọc body phải giới hạn dung lượng request (`413` / ngắt sớm) và giới hạn độ dài hợp lý cho trường văn bản trước khi lưu CSDL.

### C. Nghiệp vụ đặt phòng, lặp tuần, hủy & đổi giờ
- [ ] **C1. Kiểm tra trùng lịch:** Không cho đặt hoặc đổi giờ đè lên lịch `booked` khác cùng phòng và cùng ngày; cho phép khung giờ nối tiếp (`10:00` nối `10:00`) và khác phòng; khung giờ sau khi hủy phải đặt lại được.
- [ ] **C2. Lịch lặp hằng tuần:** Kiểm tra số tuần là số nguyên từ `2` đến `12`, xử lý trùng một phần (`partialConflict`, `skipConflicts`), chèn nguyên tử (transaction) khi tạo chuỗi.
- [ ] **C3. Quy tắc thời gian quá khứ/đang diễn ra:** Không cho hủy hoặc đổi giờ lịch đã bắt đầu hoặc đã qua theo giờ Việt Nam (UTC+7); hủy `following` chỉ hủy các buổi chưa bắt đầu.
- [ ] **C4. Đồng bộ trạng thái UI:** Sau khi đặt, hủy, đổi giờ hoặc đổi bộ lọc (kể cả khi xóa trống ô ngày/ô lọc), giao diện cập nhật đúng và không giữ trạng thái cũ gây hiểu nhầm.

### D. An toàn cơ bản & kiểm thử
- [ ] **D1. An toàn truy vấn & tệp tĩnh:** Tất cả truy vấn SQL dùng tham số hóa (parameterized queries), không nối chuỗi trực tiếp với input; phục vụ tệp tĩnh chặn path traversal (`..`).
- [ ] **D2. Không lộ thông tin nhạy cảm:** Không hardcode mật khẩu, token, khóa API trong mã nguồn hoặc cấu hình.
- [ ] **D3. Trạng thái kiểm thử tự động:** Chạy `node --test` (hoặc ghi rõ nếu không chạy được) và kiểm tra xem các trường hợp biên quan trọng đã có test bao phủ chưa.

---

## 3. Mẫu báo cáo bắt buộc

Agent phải xuất báo cáo theo đúng cấu trúc sau. Mức độ ưu tiên dùng một trong 3 mức: `Cao`, `Trung bình`, `Thấp`.

```markdown
# Biên bản review

- **Dự án / Nhánh:** <tên dự án hoặc nhánh git hiện tại>
- **Phạm vi review:** <các thư mục/tệp đã đọc>
- **Ngày review:** <YYYY-MM-DD>
- **Kết quả chạy test (`node --test`):** <tổng số pass/fail hoặc ghi rõ chưa chạy>

## Danh sách phát hiện

| # | Phát hiện | Vị trí (tệp:dòng) | Mức agent xếp | Cách tái hiện | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|---|---|
| 1 | <Mô tả ngắn gọn lỗi/rủi ro và tác động> | `<tệp>:<dòng>` | <Cao / Trung bình / Thấp> | <Bước thực hiện hoặc lệnh cụ thể để tái hiện> | | | |

_Ghi chú cho người kiểm (agent không điền): Phân loại gồm `đã xác nhận` / `đúng nhưng đã biết` / `tùy bối cảnh` / `chưa kiểm` / `sai`._

## Tóm tắt nhanh
- Số phát hiện theo mức: Cao: `<n>`, Trung bình: `<n>`, Thấp: `<n>`.
- Nhận xét ngắn về độ bao phủ test và điểm cần người kiểm ưu tiên xác minh trước.
```

---

## 4. Điều không được làm (Constraints)

1. **Không sửa mã nguồn ứng dụng hoặc test** trong lúc review (chỉ đọc, chạy kiểm thử hiện có và báo cáo).
2. **Không tự điền vào 3 cột của người kiểm** (`Đã kiểm bằng cách nào`, `Phân loại`, `Quyết định và lý do`) — bắt buộc để trống hoàn toàn.
3. **Không báo phát hiện thiếu cách tái hiện hoặc thiếu vị trí tệp:dòng.** Mỗi dòng trong bảng phải cho phép người kiểm tự kiểm chứng được.
4. **Không bịa kết quả lệnh hoặc kết quả test.** Nếu không chạy được lệnh nào, phải ghi rõ `chưa chạy` kèm lý do.
5. **Không yêu cầu công cụ trả phí** hay dịch vụ ngoài để hoàn thành review.
6. **Không tự ý bỏ qua hoặc sửa đổi quy tắc trong `AGENTS.md`.**

---

## 5. Lịch sử cập nhật

- **v1.1 (2026-12-30):** Bổ sung mục **B5** sau khi kiểm thử thủ công phát hiện bộ v1.0 bỏ sót lỗi chấp nhận âm thầm giá trị `scope` sai ở `PATCH /cancel`, lỗi ép kiểu truthy với chuỗi `"false"` ở cờ boolean (`repeatWeekly`, `skipConflicts`), và thiếu giới hạn kích thước request body / độ dài trường văn bản.
- **v1.0 (2026-12-30):** Phiên bản khởi tạo gồm Phạm vi, Checklist A–D, Mẫu báo cáo và Điều không được làm.
