# QC ĐỘC LẬP — AUDIT-EP-GAPS-v3.md (scratch-qc-v3)

- Ngày QC: 2026-11-08 (tối, sau 21:46 +07). File audit: `audit-nao-soccer/AUDIT-EP-GAPS-v3.md` (355 dòng, 47.873 byte — đã xác minh `wc -l -c`).
- Phương pháp: kiểm chứng lại bằng grep/script trên disk, không tin lời audit. Mọi lệnh chạy từ `chatgpt-brain/` (trừ khi ghi rõ).
- **VERDICT: PASS — không có finding Chặn.** 1 finding Cần sửa (nhẹ, sai con số trong bảng cơ sở §0, không đổi substance finding nào) + 1 Khuyến nghị (diễn đạt phụ lục chưa chính xác). Audit được dùng làm đầu vào plan v3 sau khi sửa 2 điểm dưới (hoặc ghi chú đính chính kèm theo).

## 0. Số liệu đã xác nhận / sửa

| Hạng mục | Audit ghi | QC xác minh |
|---|---|---|
| Findings mới | 27 (8 Chặn / 13 Cần sửa / 6 Khuyến nghị) | **ĐÚNG** — `grep -c '^### V3-A-'` = 8, `V3-B-` = 13, `V3-C-` = 6; mọi finding đều có nhãn "Bằng chứng" (script kiểm tra 27/27) |
| Gap v2 homing | 83/83, 0 homeless (§6.1 66 + §6.2 17) | **ĐÚNG** — script Python (đã loại token `V3-*` trước khi đếm): §6.1 = 66 mã duy nhất, §6.2 = 17, hợp = 83, thiếu = 0, thừa = 0, giao nhau = 0; §6.3 homing đủ 27/27 findings mới |
| Measurement items | 39/39 còn consumer (§7) | **ĐÚNG về số lượng** — §7 liệt kê đúng 39 mục (M-01–M-37 trừ M-05/M-17 gốc, cộng M-05a/b, M-17a/b); 41 token M-* đều có trong `PLAN-BO-SUNG-v2.md`; spot-check consumer: M-02 → P0-4 + R-HARNESS, M-20 → D-3, M-37 → R-SPACE/R-THIRD (plan v2 §2/§4) |
| File audit | 355 dòng / 47.873 byte | **ĐÚNG** |

## 1. Kiểm chứng từng hạng mục được giao (1–12)

### (1) Đếm findings — ĐÚNG
8/13/6, tổng 27. Mỗi finding có nhãn "Bằng chứng" + trích file:dòng (kiểm bằng script: 27/27 có nhãn).

### (2) V3-A-01 (SP01–SP10 EP46 sai namespace) — ĐÚNG, bằng chứng đầy đủ
- `grep -c 'SP'` trên file EP46 = **0**; `grep -ci 'wing|habit|communication|velocity|swap|ball transfer'` = **0**.
- SP01–SP10 thật ở `REPLY-05:283–292`: SP01 Space Occupancy, SP08 Lane Availability, SP10 Dynamic Space Recalculation — khớp audit.
- 12 tên catalog ghi (Passing Velocity, Passing Priority, Passing Speed, Target Evaluation, Wing Swap, Ball Transfer, Pass Trajectory, Lane Geometry, Ball Contact Sequence, Possession Habit Formation, Information Exposure, Communication Contract): **0 hit toàn `nao-soccer-fulltext/`**.
- Catalog `:61` ghi đúng như audit trích (SP01–SP10 + "bảng thống kê WP50–WP54, SP51–SP53").
- EP02:101 trích "SP01–SP10" đúng nghĩa Space — khớp audit.

### (3) V3-A-02 (WP50–WP54 / SP51–SP53 mã ma) — ĐÚNG
`grep -r 'WP50|WP5[0-9]|SP51|SP5[0-9]' nao-soccer-fulltext/` = **0 hit**.

### (4) V3-B-02/03/04 (DL/TI/RE mã ma; RE collision) — ĐÚNG
- `REPLY-NEW-01`: DL-F01–F10 (10 mã), DL-T01–T18 (18 mã); PB-F01–F08, PB-T01–T12; MF-F01–F08, MF-T01–T14 — đủ khoảng, khớp audit.
- Mỗi grep `DL0[1-9]|DL10`, `TI0[1-9]|TI09`, `RE0[1-9]|RE08` trên file này trả đúng **1 dòng — dòng 5, chính là ghi chú header "ĐÍNH CHÍNH MÃ BẢNG"** khẳng định các mã đó KHÔNG tồn tại. Khẳng định "ngoài header ghi chú = 0" của audit là **đúng**.
- RE01–RE09 tồn tại ở `REPLY-05:626–634` với nghĩa Reaction Events (Ball released, Ball intercepted, …, Defensive line broken) — namespace collision thật.

### (5) Adjudication (a) TempoDirection — ĐÚNG
`EP45:60–63`: `type TempoDirection = | "ACCELERATE" | "DECELERATE" | "MAINTAIN"` — đúng 3 giá trị. `"RESET"` chỉ ở `TempoState` (`EP45:192`), `"RESETTING"` ở `:89`. Header EP45:6 đã ghi mâu thuẫn và giữ bản phần 2 — audit phân xử khớp thân file.

### (6) Adjudication (b) EP43 G3 — ĐÚNG
`EP43:315`: "G3: Mọi lỗi critical đều có thể tái hiện và truy nguyên đến module hoặc được đánh dấu unresolved có bằng chứng." — khớp audit trích nguyên văn. Header EP44 ghi nhận misquote ("File EP43 giữ nguyên theo bản trích trực tiếp") — khớp.

### (7) Homing §6 — ĐÚNG (xem bảng §0)
Lưu ý phương pháp: lần đếm đầu của QC bị sai do split chuỗi nhầm (§6.1 lấy nhầm nội dung §6.2) và token `V3-A-01` bị regex gap-code bắt nhầm thành `A-01`. Đã viết lại script (split đúng biên mục + strip token `V3-*` trước) — kết quả 66/17/83, 0 thiếu/thừa/giao nhau, §6.3 đủ 27/27. Audit đúng; lỗi đếm là của QC, đã sửa.

### (8) Measurement 39 mục — ĐÚNG về số lượng + consumer (spot-check)
§7 liệt kê đúng 39 mục; 41 token M-* đều có trong plan v2; consumer spot-check M-02/M-20/M-37 đúng như audit ghi. Lưu ý: "0 mục đã chạy xong (trừ M-01 mục 7 và M-02 pre-check)" là khẳng định phủ định — QC xác minh được M-01 mục 7 (định nghĩa lead ở `measure-l5c-lead.ts:4,69`: "leadDist = dist(receiver at kick, flight target = lead point)") và dữ liệu M-02 có trên disk (`soccertrack-data/` đủ 3 file), không tìm thấy artifact đo nào khác; chấp nhận khẳng định này với mức tin cậy cao, không tuyệt đối.

### (9) V3-A-03 / D-1 — ĐÚNG, audit KHÔNG tự quyết hướng P0
- `md5sum engine/src/sim.ts` = `d91d11b6b410e4e96d8c7f3628b3dd67` (v10) ✓; `IMPLEMENT-L8-v10.md:8` "VERDICT: STOP" ✓; `policy.json` outcome `"STOPPED"` ✓.
- Grep toàn file audit cho "park L8 / chọn phương án / nên chọn / đề xuất ba chọn": chỉ 1 hit — §0 dòng 16, câu "ĐANG CHỜ Danny — … không tự chọn phương án". Audit không chọn hướng nào.

### (10) V3-A-05 (MAPPING stale + neo re-grep) — ĐÚNG
- `MAPPING.md:18–26`: snapshot 2026-11-08 ~01:30, sim.ts `a3c0faf3…` (L8 v8), suite 139/141, "L8 đang implement" — stale thật. `grep -c 'EP[0-9]' MAPPING.md` = **0** ✓.
- Neo re-grep đúng: offside RNG `rng.chance(0.25)` ở `sim.ts:2614` (dòng `attackFrame(target) > 55 && ...`); `ANCHORS` ở `sim.ts:171`; `PASS_SPEED_M_S = 20` ở `pass.ts:13`; `energyFactor` ở `sim.ts:512`; `toGK` ở `sim.ts:2500` là dòng comment ("// from their own GK by geometry, and measured final-third toGK") ✓.

### (11) V3-B-10 (B20 MISSING) — ĐÚNG
`grep -ri 'backtest' engine/src/` = **0 hit** (kiểm từng file: 0). Learning-watcher không phải B20 (theo định nghĩa harness trong audit + `watcher.py` đo/ghi vòng lặp tri thức, không có scenario backtest/determinism 90'/state hash) — phân biệt đúng.

### (12) Overclaim / thiếu bằng chứng — KHÔNG có finding nào viết quá ở mức substance
- V3-A-04: mọi số v10 đã đối chiếu `IMPLEMENT-L8-v10.md` (stand 46,2% :128; offsides 19,67 :132; throw-in 26,67 :133; save 50% :11/:187; goals 2,0 / shots 14 / lead 6,61 :11) và `DIAG-L8-v10-REGRESSION.md` (G-L8-4 2,17s + arm→walk 3,13s + walk→fire 0,30s :15/:96–97; G-L8-4b 1,986 + residual −0,166 → +0,002 :16/:109/:121). Lưu ý: throw-in 26,67 được IMPLEMENT đánh "PASS" theo cổng tương đối L5c (≤59) nhưng vẫn trượt cổng tuyệt đối [4,12] — audit phân biệt đúng hai cổng, không viết quá.
- V3-A-06: FIFA plan `:9` ("P0 → … → P8. Không làm ngược thứ tự") và `:85` (EP55+ hoãn tới P0–P2 xong) đúng; plan v2 §0.2/§3.1 xếp R-HARNESS/R-ANALYTICS pha (a) thiết kế ngay — xung đột thứ tự là thật, audit ghi "cần chốt plan nào cầm lái" (nhờ ba quyết), không tự chọn. Đúng vai trò finding Chặn.
- V3-A-07: 0 file `RE-AUDIT-EP*.md` trong `audit-nao-soccer/` ✓; 0 `[...]` trong thân nội dung (xem QC-K-01 về diễn đạt phụ lục).
- V3-A-08 / V3-B-01 / V3-B-05 / V3-B-06 / V3-B-12 / V3-C-02 / V3-C-03 / V3-C-04 / V3-C-06: đã đối chiếu từng trích dẫn — EP46 §46.1–46.14 + PS-T01 (:338) – PS-T20 (:357) + 46.13 (:336) / 46.14 (:359); EP46:267 "D23–D30 Defensive Intelligence"; REPLY-NEW:520 "## 48.6. Defensive Numerical Recovery" + :536 kết nối D23–D30/DB01–DB20/C07/C08/EP39; EP49:645 "EP49 mở rộng D26, C08, C12, D30 và SP01–SP10"; C08/C12 ở REPLY-01:147,151; D23/D26/D30 ở REPLY-02:146,149,153; DB01–DB20 ở REPLY-05:244–263; watch state :264–265 lần 19 (21:34) "2 tin nhắn — KHÔNG CÓ GÌ MỚI"; tiêu đề EP01–EP47 khớp catalog 47/47 (script so H1 vs catalog, 0 lệch); EP45 đủ 45.1–45.14; EP48–EP54 đủ mục .1 (48.1–54.1) trong khi catalog vẫn ghi "48.2–48.10" (V3-B-12 đúng).
- V3-B-09: trích EP37:14 nguyên văn khớp ("…bằng cơ chế nhân quả. Không được đơn giản giảm khoảng cách lead hoặc tăng tốc receiver để ép chỉ số đạt ngưỡng.").
- V3-B-11: plan v2 QC-05 định nghĩa M-20 "đo lại 5 cổng FAIL L5c sau khi L8 qua cổng suite" + D-3 "chưa đủ bằng chứng" tới khi M-20 xong — khớp audit.
- V3-B-13: các trích §4/§5 plan v2 khớp nguyên văn (R-SPACE "B-43 (SP01–SP04, SP06–SP10, trừ SP05)" :176; R-LINE "(DL01–DL10)" :179; R-ROLES "B-46 (phần EP50 TI01–TI09)" :182; M-37 "tiền đề SP01–SP10" :122; §5 :212 tách R-SPACE/R-THIRD/R-WING/R-PHYSICS/R-MEMORY/R-COMM theo SP).
- Adjudication (c): hai bên bằng chứng đúng như audit ghi — khối "Phạm vi EP44:" chỉ ở text view (header EP44:6–7 ghi đầy đủ), EP47 outline dùng mẫu khối này thật. Kết luận "giữ nguyên, nghiêng phantom, chỉ mở lại khi có lần đọc live mới" là thận trọng đúng mức, không overclaim.
- md5 phụ lục đúng: DIAG `f1658d55…`, IMPLEMENT `0bd7c15e…`, DRAFT-L8 `67d80144…`.

## 2. Findings QC

### QC-B-01 — CẦN SỬA (nhẹ): §0 mục 1 ghi sai số file — "54 file EP + 7 file REPLY"
- **Bằng chứng:** `ls nao-soccer-fulltext/ | wc -l` = **55 file**; `ls EP*.md | wc -l` = 48 (47 file EP01–EP47 + 1 file `EP34-EP36-integration-contract.md`); `ls REPLY*.md | wc -l` = 7. `ls EP48* … EP54*` = không có file nào — EP48–EP54 **không có file riêng**, toàn văn nằm chung trong `REPLY-NEW-01-ep47-full-ep48-54.md`.
- **Sửa thành:** "(47 file EP01–EP47 + 1 file Integration contract EP34–EP36 + 7 file REPLY; EP48–EP54 nằm chung trong REPLY-NEW-01 — tổng 55 file)".
- **Ảnh hưởng:** không đổi substance finding nào — khẳng định "toàn văn EP01–EP54 về disk" vẫn đúng về nội dung; chỉ con số file trong bảng cơ sở là sai. Audit tự nó biết EP48–EP54 nằm trong REPLY-NEW-01 (mọi grep V3-B-02/03/04/05 đều trỏ file đó), nên đây là slip khi viết §0, không phải lỗi hiểu sai cấu trúc.

### QC-K-01 — KHUYẾN NGHỊ: Phụ lục mô tả số hit `[...]` chưa chính xác
- **Audit ghi:** "mỗi file còn đúng 1–2 hit, TẤT CẢ nằm trong ghi chú header lịch sử (dòng 5–6)".
- **Thực tế (grep toàn thư mục):** 55 hit — 45 hit ở dòng 4, 6 hit ở dòng 5, 2 hit ở dòng 6, cộng 1 hit ở `REPLY-05:759` và 1 hit ở `REPLY-NEW-01:1644`. Hai hit cuối đều là **ghi chú kết file** khẳng định "không có câu nào bị cắt [...] / [...] trong phần 3: KHÔNG CÓ" — tức là meta-note về `[...]`, không phải nội dung bị cắt.
- **Kết luận QC:** substance "0 `[...]` trong thân nội dung" là **ĐÚNG** (đã kiểm: 0 hit nào nằm trong thân nội dung EP). Chỉ cần sửa câu phụ lục thành: "55 hit, tất cả nằm trong ghi chú header (dòng 4–6) và ghi chú kết file (REPLY-05:759, REPLY-NEW-01:1644), 0 trong thân nội dung." Sửa ở lần bảo trì tới, không chặn dùng audit.

## 3. Kết luận
- **PASS — không có finding Chặn.** 27 findings của audit đều có bằng chứng file:dòng đã đối chiếu được trên disk; homing 83/83 và measurement 39/39 đúng; 3 adjudication (TempoDirection 3 giá trị; EP43 G3 giữ bản file EP43; khối "Phạm vi EP44:" giữ nguyên loại khỏi toàn văn) đều có bằng chứng sơ cấp đủ mạnh; audit không tự quyết hướng P0, không tự sửa catalog/engine, không ghi Done/green_bug_free.
- 2 điểm cần sửa trước/kèm khi dùng audit làm đầu vào plan v3: QC-B-01 (số file §0) và QC-K-01 (câu phụ lục về `[...]`).
- 3 findings quan trọng nhất của audit vẫn đứng sau QC: V3-A-01 (SP01–SP10 EP46 sai namespace — vô hiệu hoá tách vòng theo SP ở plan v2), V3-A-03 (D-1 mở lại sau P0 STOP), V3-A-06 (FIFA plan vs plan v2 — cần ba chốt plan nào cầm sequencing).
