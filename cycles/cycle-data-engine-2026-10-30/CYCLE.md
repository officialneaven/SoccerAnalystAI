# CYCLE cycle-data-engine-2026-10-30 — Data engine thống nhất

Ngày: 2026-10-30. Lệnh ba: xây thành 1 engine xử lý số liệu
mạnh, sau này áp dụng vào 3D match engine. Đây là lệnh chạy
chính thức sau "tạm hài lòng" — rebuild không còn tạm hoãn.

## Ma trận REQ → TASK → implementation → TEST → evidence → gate

| REQ | Nội dung | TASK / implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| REQ-01 | Một engine duy nhất, một đầu vào, chạy full tầng L0→L7 cho team, player, event | `player-database/data-engine.ts` + `runEngine()` | Demo + test tự động | file 51 + output JSON | QC độc lập |
| REQ-02 | Không trộn quần thể (QC B1 file 49); thiếu = BLANK lan xuống tầng dưới, không fill 0 | Percentile cùng pool; blank-propagation trong mọi tầng | Test blank + test pool | test output | QC độc lập |
| REQ-03 | Kiểm tra cân bằng tổng trước khi tính (luật pipeline file 46) | `validateTeamTotals`: G=GA, Sh=ShFaced, else báo lỗi | Test tổng lệch | test output | QC độc lập |
| REQ-04 | Thiết kế để 3D match engine dùng sau: contract event log rõ ràng, engine không I/O | Contract trong file 51; engine chỉ nhận plain data | Demo event log | file 51 | QC độc lập |
| REQ-05 | Không trình bày provisional như chính thức; công thức điểm rơi vẫn chờ ba | W/λ/threshold gắn provisional; peak chỉ tính khi đủ điểm | Grep file 51 + code | file 51 | QC độc lập |

- Trạng thái: vòng 1, ☐ Not done, chưa green_bug_free.
- Các module cũ (loadbalancer, propagate, phase-conditional,
  decisive, challenge, matrix-layers, progressive) KHÔNG bị xóa:
  engine thống nhất gọi lại logic của chúng qua import hoặc
  công thức đã QC, không viết lại công thức riêng (luật atomic).
