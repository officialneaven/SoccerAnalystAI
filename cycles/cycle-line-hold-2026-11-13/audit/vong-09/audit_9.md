# Audit vòng 09 — QC độc lập fix docs-only cho QC8 (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Repo / branch / HEAD:** `~/workspace/SoccerAnalystAI`, `feat/line-hold-4231`, HEAD `79d457c`
  (fix commit `97f0b1e` + bookkeeping `79d457c`).
- **Đối tượng kiểm chứng:** fix docs-only (UNCOMMITTED, 2 file) cho 2 Khuyến nghị
  Q8-01 + Q8-02 của `audit/vong-08/audit_8.md` §3:
  `audit/vong-07/fixReport_7.md` và `IMPLEMENT-LINE-HOLD.md`.
- **QC vòng này:** độc lập, KHÔNG viết fix. Chỉ viết file này; không sửa file
  khác, không commit, không push, không deploy.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** tính lại toàn bộ từ `b21-fixed-sign.json` (18 hàng) +
  `ab-baseline.json` (10 seed) bằng script, không tin số của fixer, của QC8,
  hay của parent. Đối chiếu từng ô bảng (120 ô), từng câu đã sửa, từng chuỗi
  cũ phải biến mất.

### C15 — hai nguồn instruction

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  **md5 `a97ea92186d5745812e84744b34c8b77`** — trùng với md5 QC8 ghi.
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  **md5 `98de8ce905c281787ebf7922cecdebeb`** — trùng với md5 QC8 ghi.
- Cả hai không đổi từ QC8. Fix này chỉ chạm văn bản trình bày số liệu, không
  chạm nội dung nào do instruction điều chỉnh (công thức, đo lường, freeze,
  cổng QC) — nên vòng này xác minh bằng md5 thay vì đọc lại toàn bộ, theo
  đúng hướng dẫn của brief. Không mâu thuẫn, không chọn một bên.

## §1. Verdict — **PASS: 0 Chặn, 0 Cần sửa, 0 Khuyến nghị**

Cả hai findings của QC8 đều đã đóng đúng và đủ, bằng số liệu tự tính lại.
Không có finding mới. Không kết luận nào thay đổi. Có 1 observation (không
phải finding, không chặn PASS) về câu lịch sử ở IMPLEMENT §7:236 — xem §4.

## §2. Kiểm chứng từng cổng (tự tính lại)

### (i) Q8-01 — câu "giảm đơn điệu ở cả 3 seed" — PASS

**Đếm bước per-seed tự tính từ `b21-fixed-sign.json` (D9(a) literal):**

| seed | D9(a) theo gain 0,05 → 0,1 → 0,25 → 0,5 → 1,0 | bước giảm |
|------|--------------------------------------------------|-----------|
| 42 | 4,608 → 4,583 → 4,527 → 4,426 → 4,267 | 4/4 |
| 1 | 4,866 → **4,883** → 4,531 → **4,576** → 4,322 | 2/4 |
| 2 | 4,978 → 4,845 → 4,650 → 4,608 → 4,354 | 4/4 |
| **tổng** | | **10/12** |

- Seed 1 tăng 2 lần: +0,017 (+0,4%) ở 0,05→0,1 và +0,045 (+1,0%) ở
  0,25→0,5 — khớp đúng con số fixer ghi.
- Pooled (trung bình 3 seed): 4,817 → 4,770 → 4,569 → 4,537 → 4,314 —
  **giảm đơn điệu thật**, khớp bảng fixReport_7.
- D9(b) pooled: 70,4% → 70,3% → 69,1% → 68,5% → 67,4% — giảm đơn điệu thật.
- **Số bước đúng là 12, không phải 15.** Mỗi seed có 5 mức gain = 4 bước
  liên tiếp × 3 seed = 12 bước. Con số "13/15" trong chính audit_8.md
  (§3 Q8-01: "13/15 cặp per-seed liên tiếp giảm") là **sai** — lỗi của QC8,
  không phải của fixer. Fixer đã dùng đúng **10/12** (ghi chú trong §4).

**Văn bản đã sửa — kiểm cả 3 vị trí bắt buộc:**

| vị trí | nội dung mới | kiểm |
|--------|--------------|------|
| fixReport_7 §B-21 (:124) | "pooled giảm đơn điệu; per-seed (a) giảm ở **10/12 bước liên tiếp** (seed 42 và seed 2 giảm cả 4 bước; seed 1 tăng nhẹ 2 lần: 4,866 → 4,883 (+0,017, +0,4%) và 4,531 → 4,576 (+0,045, +1,0%), mức nhiễu)" | khớp số tự tính |
| fixReport_7 §"Quyết gain" (:151) | "(a) và (b) pooled đều giảm đơn điệu theo gain (per-seed (a) giảm 10/12 bước, seed 1 tăng nhẹ 2 lần ở mức nhiễu — xem trên)" | khớp |
| IMPLEMENT §7.1 (:246) | "pooled giảm đơn điệu (per-seed (a) giảm 10/12 bước, seed 1 tăng nhẹ 2 lần ở mức nhiễu — xem fixReport_7 mục B-21)" | khớp |

**Chuỗi cũ đã biến mất:** grep "giảm đơn điệu ở cả 3 seed" = **0 kết quả**
trong cả hai file; grep "13/15" = **0 kết quả** trong cả hai file.
Không còn câu sai nào trong các mục re-run.

### (ii) Q8-02 — bảng play đầy đủ + câu "tất cả trong băng" — PASS

**Band tự tính lại từ `ab-baseline.json` (min-max trên 10 seed):**
goals [1,4], shots [7,17], offsides [8,18], fouls [8,15], passes [634,691],
passFailed [381,441], corners [0,1], saves [0,5] — **trùng khít** với band
QC8 tính và với band ghi trong fixReport_7 / IMPLEMENT §6.1.

**Kiểm toàn bộ bảng 8 metric × 5 gain × 3 seed = 120 ô** (đối chiếu từng ô
với `b21-fixed-sign.json`): **0 ô sai số.** Kiểm in đậm (out-of-band):
**0 ô lệch** — mọi ô ngoài băng đều in đậm, không ô trong băng nào bị in
đậm nhầm.

**Danh sách mọi ô ngoài băng tự tính được (19 ô, gồm 3 ô goals 0):**

| gain | ô ngoài băng |
|------|--------------|
| 0,05 | seed 42 fouls 6 (−2); seed 42 passFailed 457 (+16); seed 2 goals 0 (0-0) |
| 0,1 | seed 42 passFailed 451 (+10); seed 2 shots 18 (+1); seed 2 offsides 7 (−1) |
| 0,25 | seed 42 passes 706 (+15, ~2%); seed 1 goals 0 (0-0) |
| 0,5 | seed 42 fouls 5 (−3), corners 3 (+2); seed 1 fouls 16 (+1), corners 3 (+2); seed 2 shots 20 (+3), offsides 6 (−2) |
| 1,0 | seed 1 goals 5 (+1), shots 26 (+9); seed 2 offsides 20 (+2), passes 631 (−3), goals 0 (0-0) |

Danh sách này **trùng khít từng ô** với danh sách fixer in trong fixReport_7
§B-21 (so theo tập hợp: missing = ∅, extra = ∅) — kể cả các ô QC8 chưa
liệt kê (g=0,5 corners 3 ×2, fouls 16; g=1,0 goals 5). Ba ô goals 0 được
xử lý theo quy ước 0-0 (không tính là tín hiệu), nhất quán ở cả 3 gain
có 0-0 (0,05 / 0,25 / 1,0), và quy ước được ghi rõ trong file.

**Câu sai đã biến mất:** grep "tất cả trong băng" = **0 kết quả** trong cả
hai file. Câu g=0,05 đã sửa thành liệt kê đúng: "seed 42 fouls 6 (−2 dưới
băng), passFailed 457 (+16 trên băng); seed 2 goals 0 (trận 0-0 — không
tính là tín hiệu)" — khớp số tự tính.

**Lưu ý phương pháp có mặt:** "băng là min-max trên 10 seed baseline đối
chiếu với 3 seed/gain, nên một ô lệch vài % (passes +2%, passFailed +16
trên ~440, fouls ±2) là bằng chứng yếu; chỉ các lệch lớn mới gánh kết
luận — shots 26 (+53%), corners 3 (gấp 3 băng max), goals 5, offsides 20"
— đúng như QC8 yêu cầu, và các con số kiểm chứng đều khớp (shots 26 =
+53% trên băng max 17; corners 3 = 3× băng max 1).

**Kiểm chéo các con số dẫn xuất trong §"Quyết gain":** −5,1% (D9(a)
4,817→4,569: tự tính 5,1% ✓); −1,3pp (D9(b) 70,4→69,1 ✓); "chỉ 2 ô
lệch nhẹ" ở g=0,25 (passes 706 + goals 0 — đúng 2 ô ngoài băng ở gain
này, goals 0 đã ghi là không tín hiệu ✓).

### (iii) Không kết luận nào thay đổi — PASS

- Gain được chọn vẫn **g_pull = 0,25** (fixReport_7 §"Quyết gain" + IMPLEMENT
  §7.1 :246) — không đổi.
- Argmin theo luật design vẫn **g=1,0** (D9(a) 4,314 m) — không đổi.
- Mặc định shipped trong code vẫn **GIỮ 0** trong vòng này; flip sang 0,25
  vẫn là follow-up một dòng sau T3 + QC — không đổi.
- Tuyên bố "pooled giảm đơn điệu" vẫn đứng (tự tính: 5/5 mức giảm).
- Tuyên bố "lực kéo restoring hoạt động đúng lời văn" vẫn đứng trên pooled;
  per-seed 10/12 bước giảm, 2 lần tăng ở mức nhiễu (+0,4% / +1,0%).

### (iv) Phạm vi sửa của fixer — PASS

- `git diff --stat` trên 2 file: fixReport_7.md +31/−, IMPLEMENT-LINE-HOLD.md
  1 dòng sửa — **chỉ chữ, không code, không test, không sim artifact**.
- `git diff --name-only` còn liệt kê 10 file khác đã sửa trong working tree
  (restarts.test.ts, viewer-3d/*, DIAG-SHOT-DROP.md, IMPLEMENT-P1/ORBIT,
  FC27 queue, knowledge-update-state, run-sim-export-full-l5c.ts) — nhưng
  **không file nào trong số đó do fixer chạm**: mtime của chúng là
  2026-11-13 01:45–14:09 UTC, trong khi 2 file của fixer đều có mtime
  2026-11-13 19:40 UTC (02:40 +07 14/11, đúng phiên fixer). Đây là các
  thay đổi đã có từ trước trong working tree (recal floor >4 đang park,
  shape overlay viewer, v.v.) — fixer không đụng tới.
- Diff của 2 file đúng nội dung Q8-01/Q8-02, không sửa thêm chỗ nào khác
  trong hai file đó (đọc toàn bộ diff: 1 hunk IMPLEMENT + 3 hunk fixReport,
  tất cả đều thuộc §B-21 / §"Quyết gain" / §7.1).

## §3. Findings

**Không có finding nào.** 0 Chặn, 0 Cần sửa, 0 Khuyến nghị.

## §4. Observations (không phải finding — ghi lại để vòng sau / parent xử lý)

1. **Q9-OBS-01 — IMPLEMENT §7:236, câu lịch sử của lần chạy v1 (dấu sai),
   vẫn mang lỗi cùng lớp với Q8-01.** Câu viết: "Đây không phải nhiễu
   (đơn điệu trên cả 3 seed, mọi chỉ số cùng chiều)". Kiểm lại từ
   `b21.json` (lần chạy v1): per-seed meanAbsE seed 42 là 4,822 → **4,718**
   → 4,794 → 5,207 → 5,349 → 5,748 — **giảm ở bước đầu**, không đơn điệu;
   seed 1 và seed 2 thì đơn điệu tăng. (Pooled v1 thì đơn điệu tăng thật:
   4,781 → 5,793; pctIncreased đơn điệu tăng ở cả 3 seed — nên kết luận
   operative "Đây không phải nhiễu" vẫn đứng, chỉ phần biện minh per-seed
   là nói quá.)
   **Đánh giá:** KHÔNG fail vòng này vì nó — §7 là mục lịch sử của lần
   chạy v1 đã bị supersede, bảng per-seed v1 in ngay phía trên câu đó
   (:232) nên người đọc tự thấy seed 42 giảm, và kết luận của lần chạy
   HIỆN TẠI nằm ở §7.1 (:246) đã sửa đúng. Nó không làm lệch bất cứ quyết
   định nào của lần chạy hiện tại. **Đề xuất (không chặn):** thêm chú thích
   một dòng vào :236, ví dụ "(pooled đơn điệu; per-seed seed 42 giảm nhẹ
   4,822→4,718 ở g=0,05 — xem bảng trên)", hoặc sửa "(đơn điệu trên cả 3
   seed, …)" thành "(pooled đơn điệu, …)". Parent quyết có sửa hay để
   nguyên làm lịch sử — vòng này không ép.
2. **Lỗi đếm của chính QC8 (ghi lại, không phải finding của fix):**
   audit_8.md §3 Q8-01 viết "13/15 cặp per-seed liên tiếp giảm" — sai.
   Đúng là 10/12 (5 gain = 4 bước × 3 seed). Fixer đã bắt đúng lỗi này và
   dùng 10/12. Audit_8.md là file của vòng 8, không thuộc phạm vi sửa của
   vòng này; parent có thể ghi chú đính chính nếu muốn — không bắt buộc,
   vì audit_9 này đã ghi lại số đúng.

## §5. Files đã tự kiểm trên disk

- `cycles/cycle-line-hold-2026-11-13/audit/vong-08/audit_8.md` §3 (Q8-01, Q8-02)
- `cycles/cycle-line-hold-2026-11-13/audit/vong-07/fixReport_7.md` (toàn bộ diff vs HEAD + grep chuỗi cũ/mới)
- `cycles/cycle-line-hold-2026-11-13/IMPLEMENT-LINE-HOLD.md` (diff vs HEAD + §7 :225–246 + grep)
- `cycles/cycle-line-hold-2026-11-13/b21-fixed-sign.json` (18 hàng — tính lại D9 pooled/per-seed, 120 ô bảng play, 19 ô ngoài băng)
- `cycles/cycle-line-hold-2026-11-13/ab-baseline.json` (10 hàng — tính lại band 8 metric)
- `cycles/cycle-line-hold-2026-11-13/b21.json` (lần chạy v1 — chỉ dùng cho observation §4.1)
- `git diff`, `git diff --stat`, `git status --porcelain`, mtime các file đã sửa
- md5 `~/workspace/instruction/AGENTS.md` + `~/workspace/instructions-repo/AGENTS.md` (C15)

## §6. Giới hạn của vòng này

- Không chạy lại B-21, A/B hay suite (fix chỉ đổi chữ; các số đã có trong
  JSON đã commit + đã được QC8 re-run suite 213/210/3). Kiểm chứng bằng
  tính lại toàn bộ từ JSON trên disk.
- Không đánh giá lại quyết định gain hay các finding QC7 — chỉ kiểm 2
  findings QC8 giao cho vòng sửa docs-only này + mục mở §7:236 mà fixer
  đã flag.
