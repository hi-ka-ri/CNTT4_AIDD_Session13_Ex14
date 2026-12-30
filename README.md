# CNTT4_AIDD_Session13_Ex14

Bài tập 14 (Session 13 — Review & Refactor): Thiết kế bộ review chuẩn một câu cho nhóm (áp dụng chung cho `starter-booking-app` và dự án/nhánh mở rộng), chạy thử nghiệm độc lập trên hai nhánh ở hội thoại mới, kiểm chứng độ chính xác, tìm lỗi bỏ sót bằng cách tự thử, cập nhật checklist và đo sự khác biệt.

## Cấu trúc nộp bài

- `docs/reviews/review-checklist.md` — Bộ review dùng chung (Phạm vi, Checklist A–D gồm mục B5 cập nhật v1.1, Mẫu báo cáo có ô phân loại để trống, Điều không được làm, và lời giao 1 câu chuẩn).
- `docs/reviews/report-run1-main.md` — Biên bản gốc do agent xuất ở hội thoại mới (v1.0) trên nhánh `main` (`starter-booking-app`).
- `docs/reviews/report-run1-feature.md` — Biên bản gốc do agent xuất ở hội thoại mới (v1.0) trên nhánh `feature/reschedule-ui`.
- `docs/reviews/report-run2-main.md` — Biên bản gốc do agent xuất ở hội thoại mới sau khi nâng cấp checklist lên v1.1 trên nhánh `main`.
- `answers.md` — Báo cáo tổng hợp: lời giao 1 câu, bảng kiểm chứng 10 phát hiện & tỉ lệ đúng, 3 lỗi bỏ sót tìm được khi tự thử, và bảng so sánh trước/sau khi sửa checklist.
- `ai-log.md` — Nhật ký giao việc (theo mẫu `templates/ai-log.md`).
- `evidence/` — Nhật ký chạy test, kịch bản kiểm chứng thực tế trên server, bằng chứng crash & lỗi bỏ sót, và `git diff` checklist v1.0 → v1.1.

## Các nhánh trong kho lưu trữ

- `main`: Mã gốc từ `starter-booking-app` + bộ review chuẩn (v1.0 → v1.1) và toàn bộ tài liệu nộp bài.
- `feature/reschedule-ui`: Nhánh tính năng mở rộng (thêm hộp thoại đổi giờ họp trong `MyBookingsView.jsx` và bộ lọc sức chứa `minCapacity` trong `RoomsView.jsx` + `server/index.js`) dùng làm đối tượng review thứ hai.

## Chạy nhanh kiểm thử

```bash
node --test
```
