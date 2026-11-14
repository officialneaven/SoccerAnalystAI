# Harness RL — báo cáo watcher (2026-11-13 19:48 +07)

**Verdict tổng: THÔNG** — mọi condition đều pass.

## Conditions watcher

| Mã | Condition | Verdict |
|---|---|---|
| C1 | Mọi EP đều có file toàn văn hoặc ghi rõ outline-only | ✅ PASS |
| C2 | Mọi gap code đều có nhà (homed) | ✅ PASS |
| C3 | Mọi measurement đều có consumer | ✅ PASS |
| C4 | Tiêu đề catalog khớp tiêu đề thật trên trang | ✅ PASS |
| C5 | Reply-map đúng (6=EP01, 7=EP02–EP18, 8=EP19–EP28, 9=EP29–EP33, 10=EP34–EP44, 11=EP45–EP47) + tổng số tin | ✅ PASS |
| C6 | Không có measurement mồ côi | ✅ PASS |
| C7 | Không file toàn văn ĐANG LẤY DỞ quá hạn mà không có task chạy | ✅ PASS |

## Cổng (gates) — baseline hiện tại

Vòng baseline: **L5c** (A/B 3 seed). Cổng cứng: **11/16 pass**. Composite lỗi chuẩn hoá: **0.564** (thấp = tốt).

| Vòng | Composite | Cổng cứng pass | Reward vs vòng trước |
|---|---|---|---|
| PRE (10 seed, 10 cổng đo được) | 0.12 | 6/10 | — (baseline) |
| L5b (3 seed, 16 cổng đo được) | 1.072 | 4/16 | Δcomposite -0.952, Δpass -2 |
| L5c (3 seed, 16 cổng đo được) | 0.564 | 11/16 | Δcomposite +0.508, Δpass +7 |

Cổng cứng còn trượt ở L5c: Offsides/trận (14.33 vs ≤ 4,5); Throw-in/trận (59.0 vs [4, 12]); Save% (locked) (63.3 vs [63,8%, 73,8%]); Mean lead (successful) (6.31 vs ≤ 6,15m); Offside RETREAT_SLOW / 3 seed (19 vs ≤ 5).
Reward L5b→L5c dương nhưng vòng vẫn DỪNG theo luật (cổng cứng trượt).
Ghi chú: RS L5b dùng số DIAG 18 (script đo 20, lệch ±2 ở biên — IMPLEMENT-L5c.md:182-183); nếu dùng 20 thì composite L5b 1,072→~1,097, reward L5b→L5c +0,508→~+0,533.

## Bước train hiện tại

- **P1 — FIFA plan P1 — Perception B3 + M1 anchor fix**: in_progress — coordinator đang chạy (từ 2026-11-09 00:21 +07). Reward: —.
- Bước tiếp theo đề xuất: **P1 — Perception (scan + mental map)** (chỉ khi P0 pass).

## EP coverage

- Đủ: 54/54. Đang trích: 0/54. Chưa có file: 0/54.
- [...] cần backfill: 0 chỗ đã đếm được.
- MAPPING: KEEP 5 · REFACTOR 15 · REPLACE 0 · MISSING 4 · BLANK 0 (tổng 24 module). MISSING: B3, B6, B7, B20.

## Todo còn lại (từ tasks.json)

- [in_progress] T01: FIFA P0 — unblock + trust (L8 pivot b, M1, 3 test nền)
- [blocked] T03: Đo lại các cổng mở L5c (throw-in, mean lead, NOT_REACHED breakdown)
- [blocked] T04: Deploy full engine L5c
- [blocked] T05: Plan v2: quyết định D-2–D-9
- [in_progress] T06: Watch cron chatgpt-brain-watch-30m (đoạn Não Soccer (1))
- [in_progress] T07: Harness RL + dashboard (hệ này)
- [pending] T08: [...] backfill: các chỗ toàn văn bị khung xem cắt ngắn
- [pending] T09: Re-audit v3 (sau khi P0-1a xong)
- [pending] T10: Sửa catalog: '18 tin' → '20 tin (10 người dùng + 10 ChatGPT)'
- [pending] T11: Sửa BRAIN-SUMMARY: tiêu đề EP33 cũ 'Full-Match Scenario Orchestration'
- [pending] T12: Sửa tiêu đề H1 cũ 'ĐANG LẤY DỞ, PHẦN 1' ở REPLY-05 và REPLY-06
- [blocked] T13: Quyết: có tạm dừng đưa EP55+ vào hàng đợi triển khai không
- [blocked] T14: Q3 camera: pan-theo-bóng hay fixed-wide
- [pending] T15: Sửa header EP29: trả lời 9 chứa EP29–EP44 (không phải EP29–EP47)

## Cron đề xuất (CHƯA tạo — cần ba duyệt)

- Mỗi 30 phút (cùng nhịp với watch cron chatgpt-brain-watch-30m): `python3 ~/workspace/SoccerAnalystAI/learning-watcher/watcher.py`.
- Watcher chỉ ghi state.json / report.md / dashboard — không sửa code, không deploy.
