# CYCLE cycle-roles-2026-10-30 — Position × Role

Ngày: 2026-10-30. Lệnh ba (hai tin 11:27–11:28): con phải hiểu
position khác role; position có thể là CDM nhưng role có thể
là box-to-box. Đây là sửa thiết kế, không phải thêm tính năng:
bản đầu con định tách archetype như "loại con" của vị trí — sai.
Đúng là hai trục độc lập.

| REQ | Nội dung | TASK / implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| REQ-01 | Position ≠ Role, định nghĩa + lưới Position × Role | `player-database/roles.ts` | Demo chạy | file 52 | QC độc lập |
| REQ-02 | CDM base từ dữ liệu thật (pool dm≥15, ≥450 phút) | CDM_BASE n=107 | Demo in base | file 52 | QC độc lập |
| REQ-03 | Role boost + suy role không trộn thang đo (bài học: delta % trộn thang làm Mainoo suy nhầm thành BBM) | inferRoleByPercentile | Demo: Baleba BWM, Mainoo DLP, Ugarte BWM | file 52 | QC độc lập |
| REQ-04 | Delta tách thành role boost + residual; chỉ residual mới kết luận form | Công thức trong file 52 | — | file 52 | QC độc lập |

- Trạng thái: vòng 1, ☐ Not done, chưa green_bug_free.
- Role suy ra từ số là provisional; chỉ thị HLV là ground truth
  và thay thế suy luận khi có.
