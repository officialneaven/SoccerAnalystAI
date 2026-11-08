# QC ĐỘC LẬP — DRAFT L8 accel ramp v4 (vòng 4, HẸP)

- Ngày QC: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng: `DRAFT-L8.md` **v4** (md5 `f444f4d942e963e64aa6c6826f223b4f`, 431 dòng).
- Checklist: `QC-DRAFT-L8-3.md` (md5 `240d93bb1e49a72de35b4085057c27da`, verdict FAIL — 1 Chặn / 2 Cần sửa / 5 Khuyến nghị).
- Đối chiếu: `FIX-QC-L8-3.md` (md5 `90b2457b455c4244335f4dff554cca16`, 213 dòng) + `sim-g-l8-4b-v4.py` (md5 `b8e2b1e14133d061ba21f03fef63edd8`).
- Nền (chỉ tra khi cần): `QC-DRAFT-L8-2.md`, `FIX-QC-L8-2.md`, `BASELINE-L8.md`; code `engine/src/sim.ts`, `engine/src/pass.ts`, `engine/src/offball.ts`.
- Phạm vi: **chỉ 8 điểm v4 theo QC vòng 3** (C-3-01 + M3-01 + M3-02 + R3-01→05). Không review lại toàn draft, không viết draft, không sửa draft.
- Trạng thái: ☐ Not done — QC vòng 4, không sửa draft, không tuyên bố `green_bug_free`.
- **Verdict: PASS — 0 Chặn / 1 Cần sửa mới (M4-01) / 3 Khuyến nghị mới (R4-01→03) / 1 ghi chú nhỏ.** Cả 8 điểm QC3 đã áp đúng về mặt chữ (số liệu kiểm chứng độc lập khớp từng chữ số); phần còn lại duy nhất là M3-01 áp chưa đủ ở nửa target-change/run-gating (thành M4-01, xem §2) — cần đóng ở v5 trước khi implement, nhưng không đổi cổng/band/cơ chế nào nên không thành Chặn.

## Phương pháp QC vòng 4 (không tin lời fix report suông)

1. **Mô phỏng độc lập viết lại từ đầu** (file scratch `/tmp/qc4-independent.py`, viết lại từ draft §4.2, không dùng code `sim-g-l8-4b-v4.py`): cùng cơ chế — `vAllow = √(2·4·dist)`, `vWantEff = min(vWant, vAllow)`, tăng tốc về `vTop` (τ_acc = 1,35) rồi clip, giảm tốc về `vWantEff` (TAU_DEC = 0,25), dt = 1/30, deadband sprint 5% `vTop`, ghi `vCurr` sau ramp/trước displacement ở tick đầu `dist < 1,0` — chạy lại toàn bộ bảng FIX §2.1/§2.2 + đọc B + R3-01/R3-03/R3-05 + mở rộng: lưới bao phủ band, ablation không-vAllow, lag ở ca đuôi.
2. **Chạy lại script của fix report** (`python3 sim-g-l8-4b-v4.py`) để đối chiếu output với FIX §2 — khớp toàn bộ (xem §4).
3. **Grep toàn draft v4** cho: dòng tương đương ABRAKE, `decide()` `:1880/:1881/:1882`, `prevDist` (mọi vị trí), band `[2,0, 4,2]`/`[2,0, 3,5]`, T-L8-06a/06b, T-L8-03a, các chuỗi stale (`nằm giữa`, `0,15–0,28`, `0,12–0,23`, `~2,9–3,1` dạng khẳng định hiện hành).
4. **Đọc lại code engine tại mọi dòng draft trích và mọi dòng liên quan tới M3-01:** `sim.ts` :1882 (`decide()`), :1570–1572 (comment backstop), :1578–1580 (backstop), :552–600 (`currentRun` + `issue()`), :696–745 (`movePlayer`), :1243 (run target), :1557 (caller), :1704 (carrier), :931/:1063/:1190/:1591 (`adjustedAnchor`); `offball.ts` :16 + :288–299 (`RUN_HORIZON_M`, `runTarget`); grep toàn `engine/src/` cho `runStartDist|approachDist` (0 kết quả).

---

## §1. Bảng verify 8 điểm

| Mã | Kết quả | Bằng chứng xác minh (độc lập) |
|---|---|---|
| **C-3-01** | **ĐÃ ÁP ĐÚNG** | Kỳ vọng viết lại thành dải theo tiếp cận/effort ở đủ 4 chỗ (§5 ABRAKE, §9.1 G-L8-4b, §9.3, §11 metric mới): "~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài); walk ~2,0". Mô phỏng độc lập của QC4 khớp bảng QC3/FIX **từng chữ số ở mọi ca**: từ đứng yên 2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61/sprint 3,86; 20 m jog 3,57/sprint 4,00; walk 2,00; đang chạy jog 5–20 m → 3,59–3,64; sprint 5–20 m → 3,88–4,10 (xem §4). Lag từ đứng yên: 2 m → 0,15; 5 m → 0,86; 10 m jog 0,88/sprint 1,09; 20 m jog 0,90/sprint 1,18 — dải "~0,9–1,2 m/s ở tiếp cận dài" đúng (5 m jog 0,86 làm tròn 0,9). Band mới **[2,0, 4,2] (PROVISIONAL)** có ở §9.1 + §9.3 + §11; bao được **mọi ca mô phỏng không-đuôi** (max 4,10 — biên trên dư 0,10; min 2,00 — walk nằm đúng biên dưới, bao hàm). Đuôi sprint đang chạy tiếp cận ngắn 2–3 m ghi 4,59–5,41 (QC4 mô phỏng lại đúng 2 số này) nằm ngoài band, draft xử lý bằng tách riêng đuôi (§9.1) — xem R4-01 về độ chặt của cách xử lý. **Dòng tương đương ABRAKE ∈ [2,0, 6,1] đã xoá sạch dạng khẳng định:** grep `ABRAKE ∈` chỉ còn 3 chỗ, cả 3 đều là câu "BỊ XOÁ" mô tả chính việc xoá (changelog v3→v4, §5, §9.1); không còn khẳng định tương đương nào sống. Dải tương đương sau trừ lag tính lại đúng: [0,24, 5,45] ≈ "~[0,2, 5,5]" (ghi 2,0 lag 1,3 → ABRAKE 0,24; ghi 4,2 lag 0,9 → 5,45). A/B phải báo phân phối: có ở §9.1 ("trước khi kết luận pass/fail G-L8-4b"), §9.3, §11 ("script tổng hợp median + phân phối theo effort/khoảng cách tiếp cận") — nhưng **chỉ ở dạng yêu cầu báo cáo của script đo, không phải TEST-ID có tiêu chí pass/fail**, và chiều "khoảng cách tiếp cận" chưa có cách thu thập nào được định nghĩa (xem M4-01). |
| **M3-01** | **ÁP CHƯA ĐỦ** (phần dist + §4.1 đúng; phần target-change/run-gating chưa đủ → M4-01) | **Phần đã áp đúng:** `prevDist` = **dist đầu tick** (biến `dist` §4.2 bước 2), "không tính lại sau displacement" — có ở §4.2 bước 2, §9.1 G-L8-4b, §11 metric mới (3 chỗ nhất quán); `prevDist` đã có trong danh sách state §4.1 (dòng 130: debug-only, init = dist tick đầu run, reset cùng run mới); cập nhật cuối `movePlayer` sau khi hook xét xong; reset cùng run mới + không ghi ở tick đổi run — có ở §4.2, §9.1, §11. **Đọc B đã được dùng làm bằng chứng loại đúng:** mô phỏng độc lập của QC4 (viết lại từ đầu) cho `None` **25/25 ca** như FIX §2.3; chứng minh đúng trong tiền đề của nó (target cố định giữa hai tick thì `prevDist` cuối tick trước bằng đúng `dist` đầu tick này nên `prevDist ≥ 1,0 và dist < 1,0` không thể đồng thời đúng). **Phần chưa đủ:** quy tắc "hook chỉ xét khi run không đổi giữa hai tick liên tiếp" không có quy tắc phát hiện "run mới" nào (không state, không call site, không trường run-identity nào được nêu tên), và đối chiếu code cho thấy tiền đề "target cố định" của nó **không đúng với chế độ chạy chủ đạo của engine** (xem M4-01 §2). |
| **M3-02** | **ĐÃ ÁP ĐÚNG** | Điều kiện cùng-tick có ở cả §8 REQ-L8-06 và §11 T-L8-06b, đúng từng chữ: "setup backstop snap ở tick N, gọi `decide()` ngay trong tick N, trước `movePlayer` tiếp theo". Điều kiện này **phân biệt được test pass tầm thường**: không có nó, test có thể setup snap rồi gọi decide ở tick sau — lúc đó `movePlayer` tiếp theo đã ghi đè `vx` bằng displacement mới (hướng chạy thật) nên lead đúng ngay cả khi không có fix; có điều kiện này, decide ở tick N đọc `vx` còn nhiễm snap nếu fix vắng mặt → test fail đúng. (Lưu ý: `decide()` thật chỉ chạy mỗi 90 tick trong engine — test phải gọi trực tiếp; draft không ghi cơ chế gọi này, nhưng đó là chi tiết harness, không làm yếu điều kiện.) |
| **R3-01** | **ĐÃ ÁP ĐÚNG** | Ghi chú xấp xỉ có chủ ý trong §6, đúng số đã tính lại độc lập: guard 5,1136 → **5,11**; thật dist 2 m 4,7363 → **4,74**, lệch 0,3773 → **~0,38** (FIX ghi 0,38, QC3 ghi 0,37 do làm tròn — FIX đúng); thật dist 1 m 3,8522 → **3,85**, lệch 1,2613 → **1,26 m/s ≈ 1,3 m lead**. Ngưỡng "dist ≲ 2,5 m ở jog" đúng: `vAllow < 4,5 ⟺ √(8·dist) < 4,5 ⟺ dist < 2,53 m`. Ghi rõ "theo dõi qua NOT_REACHED ở A/B; không sửa công thức trong v4" ✓. |
| **R3-02** | **ĐÃ ÁP ĐÚNG** | Ghi chú implementer trong §4.5: cập nhật comment `sim.ts:1570–1571` khi sửa code + "đã kiểm: khôi phục `preVx` không làm sai `vCurr` tick sau snap". Comment thật trên disk khớp nguyên văn câu trích. Ghi chú nhỏ (không lập finding riêng): comment thật dài **3 dòng `:1570–1572`**, không phải `:1570–1571` như draft (và như QC3/FIX đã ghi) — dòng 1572 là "// actually reached."; trích dẫn lệch 1 dòng ở cuối, nội dung trích đúng, vô hại. |
| **R3-03** | **ĐÃ ÁP ĐÚNG** | Câu §5 đã sửa đúng: "1,10 s thấp hơn số đã-trừ-bias-hệ-thống (1,13 s) 0,03 s" (1,13 − 1,10 = 0,03 ✓); "Chênh 0,03–0,09 s τ tương đương chênh ~0,07 s t_to_jog" — tính lại độc lập: jog 1,2/0,816 − 1,13/0,816 = **0,086 s**; sprint 3,0/2,020 − 2,93/2,020 = **0,035 s** → 0,03–0,09 ✓; tương đương t_to_jog 0,086 × 0,816 = **0,070 s** ✓. Grep: không còn "nằm giữa" / "0,15–0,28" / "0,12–0,23" ở phần thân (chỉ còn hàng changelog v3→v4 mô tả chính việc sửa này — lịch sử, không phải khẳng định). |
| **R3-04** | **ĐÃ ÁP ĐÚNG** | §11 T-L8-06a ca biên 1 nay ghi "→ không NaN, bằng `rampedAvgSpeed(vTop, vTop, τ, T)` = vTop", đồng bộ với §8 ✓ (cùng câu có ở cả hai chỗ). |
| **R3-05** | **ĐÃ ÁP ĐÚNG** | Assert chốt tốc độ đo **7–8 m/s** ở cả §8 REQ-L8-03 và §11 T-L8-03a ("`TURN_RATE ≤ ~70 °/s` ở sprint, đo ở 7–8 m/s"). Tính lại độc lập: TURN_RATE = 300/(1+v/2) → 6,5 m/s: **70,6** °/s (180° = 2,55 s); 7 m/s: **66,7** (2,70 s); 8,07 m/s: **59,6** (3,02 s) — đo ở 6,5 m/s thì v2 đúng vẫn trượt assert, chốt 7–8 m/s là cần thiết ✓. |
| **Ghi chú nhỏ QC3** | **ĐÃ ÁP ĐÚNG** | `decide()` ghi `:1882` ở cả §3 và §4.5; verify trên disk: `this.decide(tick);` đúng dòng **1882** (`sim.ts`), định nghĩa `private decide` ở :1889, sau movement loop trong cùng `step()` ✓. Grep `:1880`/`:1881` chỉ còn hàng changelog v3→v4 mô tả chính việc sửa này — không còn số sai nào ở phần thân. |

**Tổng: 7/8 ĐÃ ÁP ĐÚNG; M3-01 ÁP CHƯA ĐỦ (phần target-change). Không còn `~2,9–3,1` dạng khẳng định hiện hành nào** (mọi lần xuất hiện của "2,9–3,1" đều là changelog/lịch sử hoặc câu "v3 ghi … là SAI").

---

## §2. Findings MỚI trong v4

### Cần sửa

#### M4-01 — Run-gating của M3-01 vẫn chưa thi hành được: không có quy tắc phát hiện "run mới", và "khoảng cách tiếp cận" (chiều diagnostic mà C-3-01 bắt buộc) không có cách thu thập nào được định nghĩa

- **File/mục:** `DRAFT-L8.md` §4.1, §4.2 bước 2, §9.1 G-L8-4b, §11 (metric mới).
- **Bằng chứng — (a) không có quy tắc phát hiện "run mới":** `movePlayer(p, tx, ty)` (`sim.ts:696`) chỉ nhận target `(tx, ty)` — không nhận run identity. Run identity sống trên player (`p.runKind/runCarrier/runPossSide/runStartX/runStartY/runCapM/runDirX/runDirY`, set trong `issue()` ở `currentRun`, `sim.ts:571–590`) nhưng draft **không nêu tên trường nào, không thêm state `prevRun*` nào vào §4.1, không chỉ call site nào** (trong `movePlayer` so sánh signature, hay reset trong `issue()`, hay ở caller vòng lặp) thực hiện việc "reset cùng run mới / không ghi ở tick đổi run". Implementer phải tự bịa cơ chế này.
- **Bằng chứng — (b) "target không đổi" không đúng với chế độ chạy chủ đạo:** `runTarget` (`offball.ts:288–299`) trả về `position + dir × RUN_HORIZON_M`, với `RUN_HORIZON_M = 10` (`offball.ts:16`: "movement target = position + dir × horizon, re-issued every tick") — target của run là **củ cà rốt di động, tính lại mỗi tick**, `dist` tới target ≈ 10 m hằng số trong suốt run (trừ khi bị clamp biên sân / wall-clamp). Run kết thúc theo cap khoảng cách (`dist(p, runStart) < runCapM`, `sim.ts:566`), không phải theo "tới đích". Hệ quả: hai cách đọc hợp lý của quy tắc v4 cho **hai quần thể đo khác nhau** — đọc "target bằng nhau thì mới cùng run" → mọi tick run đều là "run mới" → hook **không bao giờ ghi cho run** (chỉ ghi cho movement target cố định); đọc "run identity bằng nhau" (so `runKind/runCarrier/runStartX/runStartY`) → hook có ghi cho run, nhưng **chỉ ở các ca target bị clamp biên/wall** (vì chỉ ở đó `dist` mới co về < 1,0 m). Draft không chọn cách nào — spec không xác định được phép đo của chính nó. (Bảng kỳ vọng §9.1/§9.3 — tiếp cận 2–20 m tới target cố định — là đúng cho movement target cố định, nhưng đó không phải là run theo nghĩa của engine.)
- **Bằng chứng — (c) movement không-run không được định nghĩa:** phần lớn tick `movePlayer` không thuộc run nào — anchor drift (target = `adjustedAnchor`, cố định theo từng tick; call sites `sim.ts:931/:1063/:1190/:1591`), defending (mark target di động), GK, carrier rê bóng tới điểm cố định `(gx, PITCH_WIDTH/2)` (`sim.ts:1704`). Draft không nói hook có áp cho các chế độ này không, "run mới" nghĩa là gì ở đó (anchor drift không có `runKind` — `runKind = null` ở cả hai tick thì có tính là "không đổi" không?), và prevDist so sánh xuyên chế độ (drift → press → drift, target đổi hẳn) có bị loại không. Quần thể ghi thực tế nhiều khả năng **do anchor drift chi phối** (walk 59,7% số tick — comment `sim.ts:787`), không phải run — draft không mô tả quần thể này ở đâu.
- **Bằng chứng — (d) chiều "khoảng cách tiếp cận" không thu thập được:** grep toàn `engine/src/` cho `runStartDist|approachDist` = **0 kết quả**; §4.1 chỉ thêm `prevDist`. `prevDist` tại tick ghi ≈ 1,0 theo cấu trúc điều kiện nên **không thể suy ra khoảng cách tiếp cận** từ nó; effort thì lấy được (`p.effort` có sẵn ở tick ghi), nhưng khoảng cách tiếp cận thì không: với run, "tiếp cận" theo nghĩa sim (dist ban đầu tới target cố định) **không phải một đại lượng của engine** (target cà rốt luôn cách 10 m; `runCapM` là cap quãng đường run, không phải khoảng cách tới target); với anchor drift, nó là dist lúc bắt đầu drift — không được lưu ở đâu. Vậy yêu cầu "A/B báo phân phối theo effort + khoảng cách tiếp cận" (§9.1/§9.3/§11) — chính là biện pháp giảm nhẹ mà QC3 đòi cho mix ẩn số — **không thi hành được từ state draft đã định nghĩa**. Ranh giới bucket ("tiếp cận ≤ 3 m" / "jog dài") cũng chưa được định nghĩa thành đại lượng engine.
- **Lưu ý liên quan (làm rõ, không phải lỗi chứng minh đọc B):** chứng minh đọc B `None` 25/25 ca là đúng **trong tiền đề target cố định giữa hai tick** — mà tiền đề đó chính là thứ run-gating phải bảo đảm; run-gating chưa thi hành được nên tiền đề chưa được bảo đảm. Không phải lỗi logic của chứng minh, mà là vòng tròn cần đóng bằng M4-01.
- **Cách sửa (v5, nhỏ, không đổi cổng/band/cơ chế):** (1) Nêu tên cơ chế phát hiện run mới — ví dụ: snapshot signature `(runKind, runCarrier, runPossSide, runStartX, runStartY)` vào state debug-only mới trong §4.1 (hoặc reset `prevDist` trong `issue()` của `currentRun`), và ghi rõ hook so sánh signature nào. (2) Ghi rõ hook áp cho **mọi** lần gọi `movePlayer` hay chỉ movement target cố định; định nghĩa "episode" cho movement không-run (anchor drift: các tick liên tiếp cùng anchor target; defending: theo mark target; carrier/GK: ghi rõ gồm/loại). (3) Thêm field debug-only ghi **khoảng cách tiếp cận** tại thời điểm episode bắt đầu (dist lúc run/drift bắt đầu) vào §4.1 + ghi vào bản ghi debug cùng `vCurr`/`effort`, kèm ranh giới bucket (ví dụ ≤ 3 m / 3–10 m / > 10 m, hoặc lưới 2/3/5/10/20 m của sim) ở §9.1/§11. (4) Ghi rõ quần thể ghi kỳ vọng gồm những chế độ nào (anchor drift có phải nguồn chính không) để A/B khỏi ngạc nhiên khi median lệch về walk.

### Khuyến nghị

#### R4-01 — Quy tắc đuôi sprint ("không dùng một ca đuôi để kết luận fail median") chưa đủ chặt: không có ngưỡng tỉ lệ đuôi, và câu "một ca" là vô nghĩa với cổng median

- **Bằng chứng:** cổng G-L8-4b là **median** — một ca đơn lẻ về mặt toán học không thể lật median trừ khi n ≤ 2, nên câu "không dùng một ca đuôi để kết luận fail median" gần như rỗng; câu hỏi thật là **tỉ lệ đuôi**: nếu ca sprint-đang-chạy tiếp cận ngắn 2–3 m chỉ là 1–2% số ghi thì tách riêng là đúng; nếu chúng là 30–40% (target tái gán liên tục đưa sprinter vào đích 2–3 m — tức `vAllow`/ABRAKE không kịp phanh sprinter, một vấn đề thiết kế thật chứ không phải nhiễu đo) thì median tổng thể vượt 4,2 là tín hiệu thật, không phải đuôi. Draft không đặt ngưỡng nào, không yêu cầu báo tỉ lệ đuôi.
- **Bổ sung từ mô phỏng QC4 (số mới, FIX không nêu):** lag ở ca đuôi lớn hơn nhiều dải lag draft trích: sprint đang chạy 2 m → lag **2,74** m/s; 3 m → **1,86** (so với "~0,9–1,2 ở tiếp cận dài" — dải đó đúng cho ca từ-đứng-yên, nhưng diagnostic đuôi nên ghi rõ lag đuôi 1,9–2,7).
- **Cách xử lý:** §9.1/§11 yêu cầu A/B báo `n_tail/n_total` của bucket sprint-đang-chạy tiếp cận 2–3 m, kèm quy tắc: đuôi chỉ được tách khỏi median khi tỉ lệ nhỏ (ví dụ < 10% — ngưỡng do parent/architect chốt, không tự đặt cứng trong QC này); nếu tỉ lệ ≥ ngưỡng đó, hoặc median của phần không-đuôi vẫn trượt, thì cổng fail / cần chẩn đoán, không được gạt đi bằng nhãn "đuôi". (Phụ thuộc M4-01: bucket đuôi cần chiều "khoảng cách tiếp cận" đã được định nghĩa.)

#### R4-02 — T-L8-02b (ablation tắt vAllow) chưa chốt scenario: band nới rộng đã rút biên phân biệt của ablation từ 1,0 xuống 0,3 m/s ở ca jog, và ablation trượt/trúng tùy mix tiếp cận

- **Bằng chứng (mô phỏng không-vAllow độc lập của QC4 — `vWantEff = vWant`, còn lại giữ nguyên cơ chế):** jog từ đứng yên 2 m → **3,14** (TRONG band [2,0, 4,2]!); 5 m → **4,5**; 20 m → **4,5**; sprint 2 m → 3,14; 5 m → **5,14**; 20 m → **7,52**; walk → 2,00 (không phân biệt, như có vAllow). Với band cũ [2,0, 3,5], jog dài không-vAllow 4,5 trượt với biên 1,0; với band mới 4,2, biên chỉ còn **0,3**. Nếu ablation chạy trên mix nhiều tiếp cận ngắn (2 m) hoặc walk, nó pass tầm thường ngay cả khi tắt vAllow.
- **Cách xử lý:** chốt scenario ablation ở §8/§11 (ví dụ: tiếp cận ≥ 5 m, jog/sprint, từ đứng yên và đang chạy) + ghi giá trị kỳ vọng khi tắt vAllow (jog ≥ 5 m → ~4,5; sprint 5 m → ~5,1, 20 m → ~7,5) để test không thể pass tầm thường trên tiếp cận ngắn. Không đổi band hay cơ chế.

#### R4-03 — Báo cáo A/B cần dải kỳ vọng theo effort (checkable), không chỉ phân phối gộp: median gộp có thể pass trong khi cơ chế theo effort sai, và walk không bao giờ phân biệt được vAllow

- **Bằng chứng:** walk ghi 2,00 **cả khi có và không có vAllow** (vWant = 2,0 bind — `vAllow` tại dist ghi ~2,7 > 2,0 nên không bao giờ bind với walk); walk nằm đúng biên dưới band. Nếu mix ghi thực tế do anchor drift chi phối và walk chiếm đa số, median gộp ≈ 2,0 và **pass bất kể ABRAKE đúng/sai** — cổng rỗng theo chiều dưới. Biện pháp giảm nhẹ duy nhất là phân phối theo effort — nhưng §9.1/§9.3/§11 chỉ yêu cầu "báo phân phối", không đặt dải kỳ vọng checkable nào theo effort.
- **Cách xử lý:** thêm vào §9.1/§9.3 (và checklist báo cáo A/B ở §11) các dải kỳ vọng theo effort lấy từ sim: sprint dài ~3,9–4,1; jog dài ~3,6; tiếp cận ≤ 3 m ~2,9–3,2; walk ~2,0 — kèm `n` từng bucket; nếu median một bucket effort lệch khỏi dải của nó (ví dụ sprint dài median 2,5 trong khi median gộp vẫn trong band) thì ghi rõ là lệch cần chẩn đoán, không kết luận pass chỉ bằng median gộp. (Phụ thuộc M4-01 về cách thu thập chiều tiếp cận.)

### Ghi chú nhỏ (không lập finding riêng)

- Comment backstop thật là 3 dòng `sim.ts:1570–1572`, draft ghi `:1570–1571` (R3-02) — lệch 1 dòng ở cuối, nội dung trích nguyên văn, vô hại; sửa kèm v5.
- Số dây chuyền v4 trong changelog đầu file đã kiểm lại toàn bộ và đúng (2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61/sprint 3,86; 20 m jog 3,57/sprint 4,00; walk 2,00; jog đang chạy 5–20 m → 3,59–3,64; sprint đang chạy 5–20 m → 3,88–4,10; lag ~0,9–1,2; đọc B None 25/25; guard 5,11 vs thật 4,74/3,85; spread τ 0,03–0,09; TURN_RATE 70,6/66,7/59,6).

---

## §3. Trả lời trực tiếp các câu hỏi kiểm tra của task

| Câu hỏi | Trả lời |
|---|---|
| Các số C-3-01 có khớp QC3 từng chữ số không? | **Có — toàn bộ.** Mô phỏng độc lập viết lại từ đầu khớp bảng QC3/FIX ở mọi ca QC3 đã nêu (2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61/sprint 3,86; 20 m jog 3,57/sprint 4,00; walk 2,00; lag ~0,9–1,2 ở tiếp cận dài). |
| Band [2,0, 4,2] có bao được các ca mô phỏng không? | **Có, với mọi ca không-đuôi:** max 4,10 (sprint đang chạy 5 m), biên trên dư 0,10; min 2,00 (walk, đúng biên dưới, bao hàm). Đuôi sprint đang chạy 2–3 m (4,59–5,41) nằm ngoài — đúng như draft nói. |
| Cách xử lý đuôi + "không dùng một ca đuôi để kết luận fail median" có đủ chặt không? | **Chưa đủ chặt — xem R4-01.** Câu "một ca" rỗng với cổng median; thiếu ngưỡng tỉ lệ đuôi và thiếu yêu cầu báo `n_tail/n_total`; lag đuôi thật (1,86–2,74) lớn hơn dải lag draft trích. Đây là khuyến nghị, không phải che fail: tách đuôi là đúng hướng, chỉ thiếu quy tắc khi nào đuôi ngừng là đuôi. |
| Dòng tương đương ABRAKE đã xoá sạch chưa? | **Đã xoá sạch dạng khẳng định.** Grep `ABRAKE ∈` chỉ còn 3 lần nhắc "BỊ XOÁ" (changelog, §5, §9.1); không còn khẳng định tương đương nào sống. Dải thay thế ~[0,2, 5,5] tính lại đúng ([0,24, 5,45]). |
| Band [2,0, 4,2] PROVISIONAL có thành cổng rỗng không? | **Chưa rỗng, nhưng biên phân biệt mỏng và lệch về phía dưới.** Chiều trên: không-vAllow jog dài 4,5 vẫn trượt (biên 0,3, mỏng hơn trước — xem R4-02); sprint không-vAllow trượt rõ (5,1–7,5). Chiều dưới: walk = 2,00 đúng biên dưới và không bao giờ phân biệt vAllow — nếu mix walk chiếm đa số thì median pass bất kể ABRAKE (xem R4-03). Cổng chỉ không rỗng nhờ phân phối theo effort + ablation T-L8-02b — cả hai đều cần M4-01/R4-02/R4-03 siết lại. |
| A/B báo phân phối có thành metric/test cụ thể trong §11 không? | **Một nửa.** Có trong §11 dạng yêu cầu deliverable của script đo ("script tổng hợp median + phân phối theo effort/khoảng cách tiếp cận") và trong §9.1 dạng điều kiện tiên quyết ("trước khi kết luận pass/fail") — nhưng **không phải TEST-ID có tiêu chí pass/fail**, không có quy tắc "thiếu phân phối thì verdict vô hiệu" ở §9.4, và chiều "khoảng cách tiếp cận" không thu thập được từ state đã định nghĩa (xem M4-01). |
| `prevDist` debug-only có rò rỉ vào logic chơi không? | **Không rò rỉ theo spec.** Grep toàn draft: `prevDist` chỉ xuất hiện ở §4.1 (khai báo), §4.2 bước 2 (định nghĩa + cập nhật), §9.1 + §11 (điều kiện ghi hook) — chỉ được đọc bởi điều kiện ghi, không ảnh hưởng `vCurr`/`vWantEff`/displacement. Rủi ro thực tế là ngược lại: spec run-gating mơ hồ tới mức quần thể ghi không xác định (xem M4-01), chứ không phải rò rỉ logic. |
| Target-change đã xử lý đủ chưa (M3-01)? | **Chưa đủ — xem M4-01.** Phần "dist nào" đã đóng; phần "run đổi thì sao" mới chỉ có câu khẳng định, chưa có cơ chế phát hiện, chưa bao movement không-run, và target của run trong engine là cà rốt di động (10 m, tính lại mỗi tick) nên "target không đổi" không thể là tiêu chí theo nghĩa đen. |

---

## §4. Bằng chứng mô phỏng độc lập (QC4 viết lại từ đầu — không dùng code fix report)

Script scratch `/tmp/qc4-independent.py` (cơ chế §4.2 viết lại: ramp/clip/decel/deadband/hook/doc A/doc B; hằng số vTop = 8,07, τ_acc = 1,35, TAU_DEC = 0,25, ABRAKE = 4,0, dt = 1/30). Chạy lại script fix report (`python3 sim-g-l8-4b-v4.py`) cho output khớp FIX §2 toàn bộ — hai nguồn độc lập đồng thuận.

| Tiếp cận | jog (đứng yên) | sprint (đứng yên) | walk | jog (đang chạy) | sprint (đang chạy) |
|---|---|---|---|---|---|
| 2 m | 2,87 | 2,87 | 2,00 | 3,61 | **5,41** (đuôi) |
| 3 m | 3,23 | 3,23 | 2,00 | 3,68 | **4,59** (đuôi) |
| 5 m | 3,56 | 3,56 | 2,00 | 3,59 | 4,10 |
| 10 m | 3,61 | 3,86 | 2,00 | 3,64 | 4,02 |
| 20 m | 3,57 | 4,00 | 2,00 | 3,59 | 3,88 |

- Đọc B (`prevDist` = dist sau displacement): `None` **25/25 ca** (độc lập với FIX §2.3).
- Lag tại tick ghi (từ đứng yên): 2 m → 0,15; 3 m → 0,54; 5 m → 0,86; 10 m jog 0,88/sprint 1,09; 20 m jog 0,90/sprint 1,18. Lag đuôi (đang chạy): sprint 2 m → **2,74**; 3 m → **1,86** (số mới của QC4).
- R3-01: guard 5,1136; thật 4,7363 (lệch 0,3773); thật 3,8522 (lệch 1,2613).
- R3-03: spread τ jog 0,0858 / sprint 0,0346; tương đương t_to_jog 0,0700.
- R3-05: TURN_RATE 70,6 / 66,7 / 59,6 °/s ở 6,5 / 7 / 8,07 m/s; 180° = 2,55 / 2,70 / 3,02 s.
- ABRAKE tương đương: ghi 2,0 lag 1,3 → 0,24; ghi 4,2 lag 0,9 → 5,45.
- Ablation không-vAllow (mở rộng của QC4): jog 2 m → 3,14 (trong band!); jog 5 m → 4,5; jog 20 m → 4,5; sprint 2 m → 3,14; sprint 5 m → 5,14; sprint 20 m → 7,52; walk → 2,00.
- Code đối chiếu: `RUN_HORIZON_M = 10` (`offball.ts:16`); `runTarget` trả `pos + dir × 10`, clamp biên (`offball.ts:296–297`); `this.decide(tick);` ở `sim.ts:1882`; comment backstop `sim.ts:1570–1572`; grep `runStartDist|approachDist` toàn `engine/src/` = 0 kết quả; anchor targets qua `adjustedAnchor` ở `sim.ts:931/:1063/:1190/:1591`; carrier target `(gx, PITCH_WIDTH/2)` ở `sim.ts:1704`.

## §5. Đếm findings vòng 4

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn (mới) | **0** | — |
| Cần sửa (mới) | **1** | M4-01 (run-gating + thu thập khoảng cách tiếp cận chưa thi hành được) |
| Khuyến nghị (mới) | **3** | R4-01 (ngưỡng tỉ lệ đuôi), R4-02 (chốt scenario ablation T-L8-02b), R4-03 (dải kỳ vọng theo effort cho báo cáo A/B) |
| Ghi chú nhỏ | **1** | Comment backstop `:1570–1571` → `:1570–1572` |
| QC3: ĐÃ ÁP ĐÚNG | 7/8 | C-3-01, M3-02, R3-01, R3-02, R3-03, R3-04, R3-05 (+ ghi chú `decide()` :1882) |
| QC3: ÁP CHƯA ĐỦ | 1/8 | M3-01 (phần target-change → M4-01) |

## Verdict: PASS (0 Chặn) — đóng M4-01 ở v5 rồi mới implement

Draft L8 v4 đã áp đúng 7/8 điểm QC3 — kiểm chứng độc lập bằng mô phỏng viết lại từ đầu (khớp FIX từng chữ số ở mọi ca), tính lại số học, và đọc code tại từng dòng trích: kỳ vọng G-L8-4b thành dải theo tiếp cận/effort đúng số mô phỏng; band [2,0, 4,2] bao được mọi ca không-đuôi (max 4,10); dòng tương đương ABRAKE đã xoá sạch dạng khẳng định; điều kiện cùng-tick T-L8-06b phân biệt được test pass tầm thường; ghi chú coupling §6 đúng số (5,11/4,74/3,85, lệch 0,38/1,26); câu §5 đúng số spread τ (0,086/0,035); T-L8-06a đủ "= vTop"; assert TURN_RATE chốt 7–8 m/s; `decide()` đúng `:1882` trên disk.

**Nhưng M3-01 chưa đóng hẳn:** nửa "dist nào" đã đóng (dist đầu tick + §4.1 + chứng minh đọc B `None` 25/25 tái tạo độc lập), nửa "target-change" mới chỉ có câu khẳng định "hook chỉ xét khi run không đổi" mà **không có cơ chế phát hiện run mới nào** (không state, không call site, không trường run-identity được nêu tên), trong khi code cho thấy target của run là củ cà rốt 10 m tính lại mỗi tick (`offball.ts:16`, `:296–297`) — hai cách đọc hợp lý cho hai quần thể đo khác nhau — và chiều diagnostic "khoảng cách tiếp cận" mà C-3-01 bắt buộc **không thu thập được** từ state draft đã định nghĩa (grep `runStartDist|approachDist` = 0; `prevDist` tại tick ghi ≈ 1,0 theo cấu trúc). Đây là **M4-01 (Cần sửa)** — không phải Chặn vì: không đổi cổng/band/cơ chế hay số hiệu chuẩn nào; hook vẫn ghi được median; cách sửa nhỏ và cơ học (nêu tên signature run + thêm field khoảng cách tiếp cận + định nghĩa episode cho movement không-run).

**Điều kiện tiếp theo:** sửa v5 hẹp 1 mục M4-01 (+ 3 khuyến nghị R4-01→03 kèm) rồi **re-QC hẹp chỉ M4-01** trước khi implement — không cần QC lại toàn draft. Không implement v4 nguyên trạng với run-gating/approach-capture để implementer tự bịa: phép đo mà verdict A/B dựa vào sẽ khác nhau tùy cách bịa. Không tuyên bố `green_bug_free`.

---
*QC độc lập vòng 4 (hẹp 8 điểm v4 theo QC vòng 3), 2026-11-07. Không sửa DRAFT-L8.md, FIX-QC-L8-3.md hay bất kỳ file nào khác ngoài báo cáo này.*
