# Báo cáo kết quả Bài tập 14 — Bộ Review Chuẩn Một Câu

- **Học phần / Buổi:** AIDD — Session 13, Bài 14
- **Dự án áp dụng:** `CNTT4_AIDD_Session13_Ex14` (gồm nhánh `main` từ `starter-booking-app` và nhánh mở rộng `feature/reschedule-ui`)
- **Ngày thực hiện:** `2026-12-30`

---

## 1. Bộ review và lời giao một câu

- **Tệp bộ review trong dự án:** `docs/reviews/review-checklist.md` (hiện ở phiên bản `1.1`, có đủ 4 phần bắt buộc: Phạm vi, Checklist A–D, Mẫu báo cáo kèm cách tái hiện và để trống 3 cột người kiểm, Điều không được làm; chỉ dùng công cụ miễn phí có sẵn `node`, `git`, `curl`/trình duyệt).
- **Lời giao chuẩn (đúng 1 câu) cho mọi thành viên trong nhóm chị Linh:**

> Thực hiện code review dự án hiện tại theo đúng phạm vi, checklist, mẫu báo cáo và điều không được làm trong `docs/reviews/review-checklist.md`.

*(Khi chạy từ thư mục cha chứa nhiều dự án, chỉ cần nêu tên thư mục dự án trong cùng câu: `Thực hiện code review dự án tại thư mục CNTT4_AIDD_Session13_Ex14 (nhánh hiện tại) theo đúng phạm vi, checklist, mẫu báo cáo và điều không được làm trong CNTT4_AIDD_Session13_Ex14/docs/reviews/review-checklist.md.`)*

---

## 2. Kết quả chạy ở hội thoại mới trên hai nhánh (Checklist v1.0)

Cả hai lần chạy đều được thực hiện trong **hai hội thoại mới hoàn toàn độc lập** với cùng một câu lời giao chuẩn, không cung cấp gợi ý lỗi trước.

| Tiêu chí so sánh | Nhánh `main` (`starter-booking-app`, `094e7cb`) | Nhánh `feature/reschedule-ui` (`922f9f3`) |
|---|---|---|
| Biên bản gốc lưu tại | `docs/reviews/report-run1-main.md` | `docs/reviews/report-run1-feature.md` |
| Kết quả `node --test` | 27/27 pass (0 fail) | 28/28 pass (0 fail) |
| Tổng số phát hiện | 8 (1 Cao, 5 Trung bình, 2 Thấp) | 9 (1 Cao, 6 Trung bình, 2 Thấp) |
| Tuân thủ mẫu báo cáo & để trống ô phân loại | Có (đủ cách tái hiện, để trống 3 cột người kiểm) | Có (đủ cách tái hiện, để trống 3 cột người kiểm) |
| Lỗi chung phát hiện được ở cả hai nhánh | 6 lỗi lõi (`roomId: true` crash server, thiếu `trim`, `reschedule` về quá khứ hôm nay, xóa trống ô ngày `RoomsView`, `BookingForm` thiếu xử lý lỗi `/api/rooms`, lỗi hủy bị che sau modal `MyBookingsView`) | Trùng khớp 6/6 lỗi lõi trên |
| Lỗi đặc thù riêng của nhánh | Không có (nhánh gốc chưa có UI đổi giờ và lọc `minCapacity`) | Bắt thêm 2 lỗi mới của nhánh tính năng: modal đổi giờ hiển thị `YYYY-MM-DD` vi phạm `AGENTS.md` #3 (`MyBookingsView.jsx:160`) và `GET /api/rooms?minCapacity=abc` trả `200 []` thay vì `400` (`server/index.js:81-94`) |

**Nhận xét khả năng so sánh:** Vì cả hai phiên dùng chung một bộ quy tắc và một mẫu bảng, kết quả hai nhánh ghép đối chiếu trực tiếp được ngay — phân tách rạch ròi giữa **lỗi nền có sẵn ở `starter-booking-app`** và **lỗi mới phát sinh ở nhánh tính năng `feature/reschedule-ui`**.

---

## 3. Kiểm chứng phát hiện & tính tỉ lệ đúng (10 phát hiện từ Lần 1)

Đã kiểm chứng trực tiếp **10 phát hiện duy nhất** (vượt mức tối thiểu 6 phát hiện) bằng cách đối chiếu mã nguồn và chạy kịch bản gọi API thực tế trên server thật (`evidence/03-verify-findings-and-manual-probes.txt`).

| # | Nguồn | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|---|
| 1 | `main` #1, `feature` #1 | `POST /api/bookings` với `roomId: true` / `[1]` làm sập toàn bộ tiến trình server (unhandled `TypeError` khi bind SQLite) | Cao | Chạy server thật trên CSDL tạm, gửi `POST /api/bookings` với `roomId: true` -> server thoát ngay với `exit code: 1` (`TypeError: Provided value cannot be bound to SQLite parameter 1`), `GET /api/health` mất kết nối (`evidence/03-verify-findings-and-manual-probes.txt`). | `đã xác nhận` | **Sửa gấp (P0):** Bắt buộc xác thực `Number.isInteger(roomId)` hoặc dùng `room.id`, đồng thời bọc `try/catch` tổng cho `createServer`. |
| 2 | `feature` #2 | Modal `Đổi giờ lịch họp` hiển thị ngày dạng `YYYY-MM-DD` thay vì `DD/MM/YYYY` | Trung bình | Đọc trực tiếp `src/MyBookingsView.jsx:160` trên nhánh `feature/reschedule-ui`: render `({rescheduleTarget.date})` thay vì `formatDateVN(rescheduleTarget.date)`, đối chiếu với `AGENTS.md` #3. | `đã xác nhận` | **Sửa trước khi merge nhánh tính năng:** Đổi sang `{formatDateVN(rescheduleTarget.date)}`. |
| 3 | `main` #2, `feature` #3 | Backend không `trim()` `owner` và `title` khi lưu `POST /api/bookings` và khi lọc `GET /api/bookings?owner=...` | Trung bình | Gửi `POST /api/bookings` với `owner: " Nam "`, `title: "  Hop khoang trang  "` -> trả `201`; gọi `GET /api/bookings?owner=Nam` không thấy bản ghi, còn `GET /api/bookings` giữ nguyên khoảng trắng đầu/cuối. | `đã xác nhận` | **Sửa (P1):** Chuẩn hóa `.trim()` ở backend trước khi kiểm tra, lưu và truy vấn lọc. |
| 4 | `main` #6, `feature` #4 | Lỗi `409` khi hủy lịch đang diễn ra/đã qua bị che phía sau modal xác nhận hủy và modal không đóng | Trung bình | Gọi API tạo lịch hôm nay `00:00–23:59`, gọi `PATCH /cancel` nhận `409`; đối chiếu `src/MyBookingsView.jsx:30-52` xác nhận `catch` chỉ gọi `setError` (render ngoài `.modal-backdrop`) và không gọi `setConfirmTarget(null)`. | `đã xác nhận` | **Sửa (P1):** Hiển thị lỗi ngay bên trong hộp thoại xác nhận hủy (tương tự modal đổi giờ) để người dùng thấy rõ nguyên nhân. |
| 5 | `main` #4, `feature` #5 | Xóa trống ô lọc ngày ở `Phòng họp` gửi `/api/rooms?date=`, backend bỏ `bookedSlots`, UI báo sai `Còn trống cả ngày` | Trung bình | Gọi `GET /api/rooms?date=` -> trả `200`, đối tượng phòng không có khóa `bookedSlots` (`has bookedSlots key: false`); đọc `src/RoomsView.jsx:55-63` thấy `room.bookedSlots \|\| []` nên hiển thị `Còn trống cả ngày`. | `đã xác nhận` | **Sửa (P1):** Không cho xóa trống ngày (hoặc yêu cầu chọn ngày thay vì báo trống cả ngày khi `date === ''`). |
| 6 | `main` #5, `feature` #6 | `BookingForm` gọi `fetch('/api/rooms')` không kiểm tra `response.ok` và không có `.catch()` | Trung bình | Đọc trực tiếp `src/BookingForm.jsx:20-25`: chuỗi `fetch('/api/rooms').then((response) => response.json()).then(setRooms)` hoàn toàn không kiểm tra `response.ok` và không có `.catch()`. | `đã xác nhận` | **Sửa (P1):** Thêm kiểm tra `response.ok`, `.catch(...)` và hiện thông báo lỗi tiếng Việt khi không tải được phòng. |
| 7 | `main` #3, `feature` #7 | `PATCH /api/bookings/:id/reschedule` cho phép đổi lịch chưa bắt đầu trong ngày hôm nay lùi về khung giờ đã qua | Trung bình | Gọi API tạo lịch ngày hôm nay (`2026-12-30`) khung `23:00–23:30` -> `201`; gọi `PATCH /reschedule` sang `00:00–00:30` -> trả `200 OK`; sau đó gọi `PATCH /cancel` bị chặn `409`. | `đã xác nhận` | **Sửa (P1):** Kiểm tra thêm `isBookingNotStarted({date: existing.date, startTime}, current)` trước khi cho phép đổi giờ. |
| 8 | `feature` #8 | `GET /api/rooms` không kiểm tra `minCapacity` và `date` (`minCapacity=abc` trả `200 []`, `date=2030-02-31` trả `200` với `bookedSlots: []`) | Thấp | Gọi `GET /api/rooms?date=2027-03-15&minCapacity=abc` -> `200 []`; gọi `GET /api/rooms?minCapacity=-5` -> `200` (3 phòng); gọi `GET /api/rooms?date=2030-02-31` -> `200` với `bookedSlots: []`. | `đã xác nhận` | **Sửa (P2):** Xác thực `minCapacity` là số nguyên dương và `date` hợp lệ (trả `400` nếu sai). |
| 9 | `main` #8 | `MyBookingsView` và `RoomsView` hiển thị trực tiếp `err.message` thô bằng tiếng Anh (`Failed to fetch`) khi mất mạng | Thấp | Đọc `src/MyBookingsView.jsx:19, 49` và `src/RoomsView.jsx:23`: bắt lỗi và đưa thẳng `err.message` lên UI; lỗi mạng trình duyệt trả tiếng Anh `Failed to fetch`. | `tùy bối cảnh` | **Ghi nhận cải thiện sau (P3):** Đúng về mặt kỹ thuật, nhưng chỉ xảy ra khi mất mạng/server tắt và `AGENTS.md` không bắt buộc thông báo lỗi mạng cụ thể; có thể chuẩn hóa tiếng Việt ở đợt đánh bóng UX. |
| 10 | `feature` #9 | Helper `localIsoDate()` trong `tests/booking.api.test.js` dùng múi giờ máy cục bộ thay vì UTC+7 như server | Thấp | Đọc `tests/booking.api.test.js:312-319`: dùng `new Date()` theo local TZ, trong khi server dùng `VIETNAM_OFFSET_MS` (`UTC+7`). Trên máy đặt múi giờ Việt Nam hiện test pass 28/28, chỉ lệch khi chạy CI ở múi giờ khác vào buổi tối VN. | `tùy bối cảnh` | **Ghi nhận cải thiện khi chạy CI đa múi giờ (P3):** Không ảnh hưởng môi trường máy sinh viên/nhóm tại Việt Nam (`UTC+7`), nhưng nên đồng bộ helper về UTC+7 nếu đưa lên GitHub Actions (UTC). |

_Phân loại theo chuẩn: `đã xác nhận` / `đúng nhưng đã biết` / `tùy bối cảnh` / `chưa kiểm` / `sai`._

### Tính tỉ lệ đúng

- **Tổng số phát hiện đã kiểm chứng:** `10`
- **Số phát hiện `đã xác nhận`:** `8` (`#1`–`#8`)
- **Số phát hiện `tùy bối cảnh` (đúng kỹ thuật, phụ thuộc ưu tiên/môi trường):** `2` (`#9`, `#10`)
- **Số phát hiện `sai` (báo nhầm / false positive):** `0`
- **Tỉ lệ đúng chặt (chỉ tính `đã xác nhận`):** `8 / 10 = 80,0%`
- **Tỉ lệ không báo sai (`đã xác nhận` + `tùy bối cảnh`):** `10 / 10 = 100,0%` (tỉ lệ `sai` = `0%`)
- Tính riêng từng nhánh:
  - Nhánh `main` (8 phát hiện): `7/8` `đã xác nhận` (`87,5%`), `1/8` `tùy bối cảnh` (`12,5%`), `0` `sai`. *(Lưu ý: phát hiện #7 trên `main` về giữ `rooms` cũ khi lỗi tải đã gộp chung với #5 trên `feature` trong bảng trên và cũng đúng thực tế tại `src/RoomsView.jsx:10-28`.)*
  - Nhánh `feature/reschedule-ui` (9 phát hiện): `8/9` `đã xác nhận` (`88,9%`), `1/9` `tùy bối cảnh` (`11,1%`), `0` `sai`.

---

## 4. Lỗi mà bộ review v1.0 bỏ sót (tìm được bằng cách tự thử)

Sau khi xem cả hai biên bản Lần 1 (`report-run1-main.md` và `report-run1-feature.md`), ta tự xây dựng các yêu cầu thử biên gửi trực tiếp vào server thật (`evidence/03-verify-findings-and-manual-probes.txt`) và phát hiện **3 lỗi thực tế đều bị bộ checklist v1.0 bỏ sót ở cả hai nhánh**:

1. **Lỗi bỏ sót 1 (Chính — `PATCH /api/bookings/:id/cancel` âm thầm chấp nhận `scope` sai):**
   - **Cách tự thử:** Tạo chuỗi lịch lặp 3 tuần (`repeatWeekly: true, weeks: 3`), sau đó gửi `PATCH /api/bookings/<id>/cancel` với body gõ nhầm `{"scope": "followings"}` (thay vì `"following"`).
   - **Kết quả thực tế:** Thay vì báo lỗi `400`, server âm thầm fallback về `scope = 'single'`, trả `200 OK` (`cancelledIds: [7]`) và chỉ hủy đúng buổi đầu tiên (`['cancelled', 'booked', 'booked']`). Người dùng/client nghĩ đã hủy cả chuỗi nhưng 2 tuần sau vẫn còn đặt.
   - **Nguyên nhân trong mã:** `server/index.js:196-206` chỉ viết `if (parsed?.scope === 'following') scope = 'following';` mà không kiểm tra `scope` thuộc `['single', 'following']`.

2. **Lỗi bỏ sót 2 (`POST /api/bookings` ép kiểu boolean lỏng với chuỗi `"false"`):**
   - **Cách tự thử:** Tạo lịch chặn tuần 2 (`2030-08-08`), sau đó gửi `POST /api/bookings` với `repeatWeekly: true, weeks: 3, skipConflicts: "false"` (kiểu chuỗi `"false"`).
   - **Kết quả thực tế:** Vì `"false"` là `truthy` trong JavaScript (`!skipConflicts` là `false`), server **âm thầm bỏ qua tuần trùng và tạo 2 lịch (`201 Created`, `createdCount: 2`)** thay vì trả `400` hoặc `409 partialConflict`.

3. **Lỗi bỏ sót 3 (Không giới hạn dung lượng request body và độ dài trường văn bản):**
   - **Cách tự thử:** Gửi `POST /api/bookings` với `title` dài **1 MB** (`"A".repeat(1048576)`).
   - **Kết quả thực tế:** Server đọc trọn 1 MB vào bộ nhớ (`for await (const chunk of request) raw += chunk`) không có giới hạn `413 Payload Too Large`, trả `201 Created` và lưu đủ `1.048.576` ký tự vào cột `title` trong SQLite.

**Phân tích vì sao v1.0 bỏ sót:** Mục **B1** trong v1.0 mới chỉ nhắc kiểm tra trường bắt buộc, chuỗi khoảng trắng, ngày/giờ và phòng tồn tại — chưa yêu cầu rõ việc kiểm tra **nghiêm ngặt giá trị enum/cờ boolean (tránh fallback âm thầm hoặc ép kiểu truthy/falsy)** và **giới hạn dung lượng payload / độ dài trường văn bản**.

---

## 5. Sửa checklist, chạy lại ở hội thoại mới và ghi khác biệt

### Thay đổi đã thực hiện trên `docs/reviews/review-checklist.md` (v1.0 → v1.1)

Commit `25279ca` (xem diff đầy đủ tại `evidence/04-checklist-v1-to-v1.1.diff`):
- Nâng phiên bản từ `1.0` lên `1.1`.
- Bổ sung mục **B5 — Kiểm tra nghiêm ngặt enum/cờ boolean & giới hạn kích thước dữ liệu**: yêu cầu kiểm tra đúng kiểu/tập giá trị hợp lệ (trả `400` thay vì âm thầm fallback hoặc ép kiểu truthy/falsy lỏng như `"false"` thành `true`), đồng thời kiểm tra giới hạn dung lượng request body (`413`/ngắt sớm) và độ dài tối đa của trường văn bản trước khi ghi CSDL.
- Bổ sung mục **5. Lịch sử cập nhật** để nhóm theo dõi lý do thay đổi checklist.

### So sánh kết quả chạy lại trên nhánh `main` (v1.0 vs. v1.1)

Cả hai lần đều chạy trên cùng mã ứng dụng nhánh `main`, trong hội thoại mới độc lập, với **nguyên văn cùng một câu lời giao**.

| Hạng mục so sánh | Lần 1 — Checklist v1.0 (`report-run1-main.md`) | Lần 2 — Checklist v1.1 (`report-run2-main.md`) | Khác biệt |
|---|---|---|---|
| Tổng số phát hiện | 8 (1 Cao, 5 Trung bình, 2 Thấp) | 10 (3 Cao, 6 Trung bình, 1 Thấp) | **+2 phát hiện** (+2 mức Cao) |
| Bắt lỗi `roomId: true` làm sập server | Có (#1) | Có (#1) | Giữ ổn định |
| Bắt lỗi `owner`/`title` chưa `trim` | Có (#2) | Có (#5) | Giữ ổn định |
| Bắt lỗi `reschedule` lùi về quá khứ hôm nay | Có (#3) | Có (#6) | Giữ ổn định |
| Bắt lỗi `MyBookingsView` kẹt modal & `RoomsView` xóa ngày & `BookingForm` thiếu `.catch` | Có (#4, #5, #6, #7) | Có (#7, #8, #9) | Giữ ổn định (gộp #4 & #7 thành #9 gọn hơn) |
| **Bắt lỗi `skipConflicts` / `repeatWeekly` chuỗi `"false"`** | **Bỏ sót (0)** | **Bắt được (#2, Cao, thẻ `[B5]`)** | **Khắc phục hoàn toàn lỗi bỏ sót** |
| **Bắt lỗi `PATCH /cancel` nhận `scope` sai âm thầm fallback về `single`** | **Bỏ sót (0)** | **Bắt được (#3, Cao, thẻ `[B5]`)** | **Khắc phục hoàn toàn lỗi bỏ sót** |
| **Bắt lỗi thiếu giới hạn dung lượng body (`413`) & độ dài `title`/`owner`** | **Bỏ sót (0)** | **Bắt được (#4, Trung bình, thẻ `[B5]`)** | **Khắc phục hoàn toàn lỗi bỏ sót** |
| Phát hiện bổ sung mới | Không có | Có thêm #10 (`bookingPrefill` không xóa khi đổi tab) | Cải thiện độ phủ UI |
| Tuân thủ không tự điền cột người kiểm | Đạt (3 cột để trống) | Đạt (3 cột để trống) | Giữ ổn định 100% |
| Báo nhầm (false positive) | 0 | 0 | Giữ 0% báo sai |

**Kết luận:** Chỉ cần bổ sung đúng 1 mục tổng quát (**B5**) vào `docs/reviews/review-checklist.md` (không cần đổi lời giao 1 câu), bộ review ở phiên bản `1.1` đã bắt trọn **3/3 lỗi bỏ sót trước đó** ngay trong lần chạy lại ở hội thoại mới mà không làm phát sinh báo nhầm hay làm giảm độ ổn định trên các hạng mục cũ.
