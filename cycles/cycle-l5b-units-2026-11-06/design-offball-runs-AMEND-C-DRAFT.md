# Thiết kế sửa L5b — AMEND-C: sửa lỗi đơn vị quy tắc (b) (2026-11-06)

- Cycle: `cycles/cycle-l5b-units-2026-11-06/` (chương trình 24h của ba, tới ~17:01 ngày 2026-11-07 +07).
- Trạng thái: **ĐỀ XUẤT, chờ re-QC** — re-QC có quyền bác hoặc đổi cơ chế trong khuôn khổ đã nêu (chỉ sửa lỗi đơn vị, giữ nguyên mọi cơ chế AMEND-B khác).
- Cơ sở: `cycles/cycle-l5-velocity-2026-11-06/DIAG-L5.md` (đã kiểm chứng, tái tạo PASS từng chữ số cả hai build) + AMEND-B (`design-offball-runs-AMEND-B-DRAFT.md`, re-QC PASS vòng 2) + snapshot L5 (`backups-l5/`).
- Engine hiện tại: pre-L4 sạch (L5 đã revert, suite 101/101). Bản nháp này KHÔNG sửa code, KHÔNG chạy sim.

## §0. Chuyện đã xảy ra — A/B L5 đo bản triển khai BỊ HỎNG, không phải thiết kế

DIAG-L5 §1 + §5 (số đo đã kiểm chứng):

| Đại lượng | L5-broken (đã đo) | PRE | Thiết kế AMEND-B |
|---|---|---|---|
| Mean lead, successful receives (exact-tick join) | **0,18 m** | 1,24 m | **4–17 m** fixed-point (xem dưới) |
| Receiver static trong flight (exact) | **100,0%** mọi runState | 62,5% | receiver phải chạy tới lead |
| NOT_REACHED / trận | 0/0/0 | 0/1/0 | ≤ 10, **có ý nghĩa** |
| reachDiscountCount (quy tắc (c)) | 0/0/0 | — | > 0 thỉnh thoảng (lead không tới được) |

Root cause duy nhất (DIAG-L5 §1): `jogSpeedMS` / `sprintSpeedMS` (`pass.ts:38-45`) trả về **m/tick** — đúng công thức displacement mỗi tick của `movePlayer` — nhưng `computeLeadPoint` nhân nó với thời gian tính bằng **giây**. Lead ngắn đúng 30 lần.

Bằng chứng định lượng (DIAG-L5 §1, lead dự đoán = exec × thời gian bay thực, từ `diag-l5-raw.json`):

| runState lúc kick | Lead đo được (L5-broken) | Lead nếu exec đúng m/s (×30) |
|---|---|---|
| sprint-run | 0,49 m | **8,86 m** |
| jog-run | 0,26 m | **4,33 m** |
| no-live-run | 0,82 m | **13,21 m** |

Dải thiết kế là **4–17 m (fixed-point, tùy hướng chạy)** cho ba nhóm trên — không phải cổng, mà là khoảng hồi quy cho test §4.2. Con số 4–13 m cũ là ước lượng TUYẾN TÍNH (`exec × tFlight`), không phải dải fixed-point: với receiver chạy ra xa carrier, `computeLeadPoint` trả `exec × t*` với `t*` tự phụ thuộc vào lead (hệ số `1/(1 − exec/20)`), nên lead hướng away dài hơn tuyến tính — xem §4.2.

Hệ quả: mọi kết luận A/B L5 về quy tắc (b)/(c) đều vô nghĩa — NOT_REACHED = 0 là hiển nhiên (lead 0,18 m đã nằm trong bán kính control 3,0 m ngay lúc kick, vNeed ≤ 0), quy tắc (c) chưa từng kích hoạt là hiển nhiên, quy tắc (a) có chạy (sprint-tick share 1,0) nhưng sprint về điểm cách 0,27 m — vô mục đích. Vòng này chỉ trả lời một câu hỏi: **AMEND-B như thiết kế làm được gì?** Tường giữ người (DIAG-L5 Q2) và GRF trio (velocity states / sticky actions / accel ramp) KHÔNG nằm trong vòng này — xem §7.

## §1. Quyết định: hướng (a) — helpers trả đúng m/s (×30 trong helper)

### 1.1. Hai hướng đã xét

| Hướng | Thay đổi | Điểm gọi production phải sửa |
|---|---|---|
| **(a) CHỌN: helper trả m/s thật** | 1 chỗ: `return (...) * TICKS_PER_SECOND` trong `jogSpeedMS`; `sprintSpeedMS` giữ nguyên (`jog × 1,8`) | **0** — cả hai điểm gọi đã muốn m/s (xem §1.2) |
| (b) KHÔNG chọn: giữ helper m/tick, ĐỔI TÊN (`jogSpeedPerTick`) + ×30 ở điểm gọi | Đổi tên 2 helper + mọi chỗ nhắc tên; thêm phép ×30 ở 2 điểm gọi trong `decide()` (hoặc 1 điểm chuyển đổi chung); cập nhật test helper | **2** (cả hai điểm gọi trong `decide()`), cộng đổi tên lan khắp file |

**Lý do chọn (a):** ít điểm gọi phải đổi nhất (0 so với 2), và quan trọng hơn — (a) diệt lời nói dối ở gốc: tên hàm `jogSpeedMS` cuối cùng cũng đúng với giá trị nó trả. Hướng (b) giữ lại một helper m/tick mà KHÔNG điểm gọi nào cần, rồi bắt mọi điểm gọi phải nhớ chuyển đổi — đúng là mẫu thiết kế đã sinh ra bug này. Một helper chỉ có điểm gọi muốn m/s thì helper đó phải trả m/s.

### 1.2. Bảng điểm gọi — đã kiểm kê toàn bộ (grep toàn repo, 2026-11-06)

| Điểm gọi | File:line (snapshot L5) | Muốn đơn vị gì | Ảnh hưởng của (a) |
|---|---|---|---|
| `mExecSpeedMS` → `computeLeadPoint(..., { execSpeedMS })` | `sim.ts:2002–2005` (khai báo; dùng ở 2007; `computeLeadPoint` gọi ở 2006–2010) (`decide()`) | **m/s** — doc của `execSpeedMS` ghi "(m/s, scalar)"; code nhân với `t` (giây) | **0 sửa** — helper trả m/s là đúng ngay |
| `vSprintMS` (tham số của hàm) → `unreachableLeadDiscount(..., sprintSpeedMS(...))` | `sim.ts:2043–2050` (`decide()`) | **m/s** — `vNeed` = mét / giây (`tFlight` tính bằng giây); so sánh `vNeed > vSprintMS` chỉ có nghĩa khi cùng m/s | **0 sửa** — helper trả m/s là đúng ngay |
| Unit test helper | `pass.test.ts:108–120` | m/s (sau khi sửa) | **Sửa giá trị kỳ vọng** (xem §4.1) — test này hiện khẳng định m/tick, tức chính nó mã hóa bug |
| `movePlayer` | `sim.ts:663` (snapshot) / `:502` (live) | m/tick (nội bộ) | **0 sửa** — `movePlayer` KHÔNG gọi helper, tự inline công thức; công thức giữ nguyên |
| `offball.ts` | — | — | **0** — không gọi helper |
| `offball-runs.test.ts` | dùng `computeLeadPoint` legacy (không `execSpeedMS`) | — | **0** — path legacy không đụng tới helper |
| `diag-l5.ts:369–373` (script chẩn đoán, artifact đông cứng) | nhân `jogSpeedMS(...) * 30` thủ công, comment ghi rõ helper trả m/TICK | — | **0 sửa** — artifact chẩn đoán đã đóng, không phải production; ghi nhận làm bằng chứng: chính script chẩn đoán cũng phải ×30 tay. `diag-l5.ts` import helper từ `scratch-l5d/src/pass.ts` (`diag-l5.ts:7`) nên sau fix nó vẫn nhất quán (helper lúc đó trả m/s thì ×30 tay sẽ sai — nhưng script đã đóng, không chạy lại; nếu chạy lại phải bỏ ×30) |
| `scratch-l5-instr/src/sim.ts` (bản sao instrumented của snapshot L5) | đúng 2 điểm gọi production (ternary `mExecSpeedMS` ở 2010–2011; `unreachableLeadDiscount` bắt đầu ở 2049) | **m/s** — cùng 2 điểm gọi như snapshot, chỉ lệch dòng do code instrument | **0 sửa** — theo helper |
| `scratch-l5d/src/sim.ts` (bản sao instrumented của snapshot L5 — bản `diag-l5.ts` chạy) | đúng 2 điểm gọi production (ternary `mExecSpeedMS` ở 2102–2103; `unreachableLeadDiscount` bắt đầu ở 2141) | **m/s** — cùng 2 điểm gọi như snapshot, chỉ lệch dòng do code instrument | **0 sửa** — theo helper |

**Kết luận kiểm kê: hướng (a) đổi đúng 1 dòng production (return trong `jogSpeedMS`) + giá trị kỳ vọng trong 1 test. Không có điểm gọi ẩn nào cần m/tick.**

### 1.3. Nội dung sửa chính xác (implementer làm theo)

1. `pass.ts`, thêm hằng đặt tên (không dùng số trần), và `sim.ts` constructor assert để tick rate đổi thì nổ to thay vì sai lặng (lựa chọn N4: hướng (a) — assert trong constructor; không chọn (b) truyền tick rate làm tham số vì mọi điểm dùng hiện tại đều là 30 cố định, thêm tham số chỉ để ngừa một thay đổi chưa có kế hoạch):
   ```ts
   /** Fixed timestep of the engine: 30 ticks/s (MatchConfig.ticksPerSecond).
    * Speeds in m/s are per-tick displacements × this constant. The value
    * is enforced by the Sim constructor (assert ticksPerSecond === 30,
    * next to the 11-player check) — if the tick rate ever becomes
    * configurable, these helpers must take it as a parameter instead.
    * (Sửa N4: comment cũ "assumes fixed 30 everywhere" là sai sự thật —
    * sim.ts đọc config.ticksPerSecond ở 16 chỗ; chỉ constructor assert
    * mới làm 30 thành bất biến thật.) */
   export const TICKS_PER_SECOND = 30;
   ```
   ```ts
   // Sim constructor, cạnh check 11 cầu thủ (live sim.ts:367):
   if (config.ticksPerSecond !== 30) {
     throw new Error("AMEND-C: TICKS_PER_SECOND assumes 30 ticks/s; pass.ts helpers (jogSpeedMS/sprintSpeedMS) hard-code it — make the tick rate a parameter before changing it");
   }
   ```
2. `pass.ts`, `jogSpeedMS` — sửa duy nhất return:
   ```ts
   export function jogSpeedMS(pace: number, energy: number, injured: boolean): number {
     const energyFactor = (0.55 + (0.45 * energy) / 100) * (injured ? 0.5 : 1);
     // Returns METRES PER SECOND: movePlayer's per-tick displacement × 30.
     // (DIAG-L5: the pre-fix version returned m/tick here, and
     // computeLeadPoint multiplied it by seconds — leads 30× too short.)
     return (0.073 + (pace / 20) * 0.102) * energyFactor * TICKS_PER_SECOND;
   }
   ```
   `sprintSpeedMS` giữ nguyên (`jogSpeedMS(...) * 1.8`).
3. `pass.test.ts:108–120` — viết lại giá trị kỳ vọng sang m/s (xem §4.1). Không sửa test lead (§4.2 đã dùng m/s từ đầu — chúng trở nên nhất quán mà không cần động vào).
4. **Không sửa gì khác trong `pass.ts` hay `sim.ts`.** Đặc biệt: `computeLeadPoint` (cả path legacy lẫn iterated), `taperPoint`, `unreachableLeadDiscount`, `movePlayer`, `assignEffort` (quy tắc (a)), tường line — giữ nguyên.

### 1.4. Vì sao bug này qua được cả draft, QC-1, QC-2 lẫn implement — và vòng này chặn lại bằng gì

- Tên hàm nói dối: `jogSpeedMS` — hậu tố "MS" khẳng định m/s trong khi giá trị là m/tick. Mọi người đọc tên, không đọc công thức.
- Comment trong test (`pass.test.ts:108-111`) GHI RÕ "Speeds are in m/tick here (movePlayer units)" — bug không bị giấu, nó được ghi lại rồi vẫn qua, vì không ai đối chiếu với điểm gọi cần m/s.
- **Bằng chứng mâu thuẫn nằm ngay trong cùng file test mà không ai thấy:** các test lead truyền `execSpeedMS: 4.485 / 8.073 / 9.45 / 8 / 5` — toàn giá trị m/s thật — trong khi test helper ngay trên khẳng định helper trả 0,1495 / 0,175 / 0,315. Hai nửa của cùng một file lệch nhau 30 lần.
- Chặn lại bằng luật §2 (đơn vị ở tên + comment + test), không bằng lời hứa cẩn thận hơn.

## §2. Luật đơn vị (bắt buộc từ vòng này — bài học DIAG-L5)

Áp cho mọi đại lượng tốc độ trong `pass.ts` / `sim.ts` từ nay:

1. **Tên phải nói đúng đơn vị.** Hàm trả m/s giữ hậu tố `MS`; hàm nào trả m/tick phải có `PerTick` trong tên. Cấm hàm tốc độ không có đơn vị trong tên hoặc trong dòng đầu của doc comment.
2. **Comment phải ghi đơn vị ở dòng đầu.** Mọi hàm tốc độ: dòng đầu doc comment ghi "Returns METRES PER SECOND" hoặc "Returns METRES PER TICK" — không để đơn vị nằm ở comment cuối hay chỉ trong test.
3. **Test phải khẳng định đơn vị bằng giá trị thực, không chỉ bằng "khớp công thức".** Mọi helper tốc độ phải có test với giá trị m/s đã biết từ thực tế (neo: comment của `movePlayer` — "jog ~4,5 m/s at pace 15 (~5,25 at pace 20), sprint ~8,1 at pace 15 (~9,45 at pace 20)"). Test "khớp công thức movePlayer" chỉ có giá trị khi nó so sánh **cùng đơn vị** — test cũ so sánh helper (m/tick) với công thức movePlayer (m/tick) và PASS trong khi bug vẫn sống, vì điểm gọi cần m/s không nằm trong test đó.
4. **Test lockstep hai chiều (§4.1):** `helper / TICKS_PER_SECOND` phải bằng **công thức displacement** của `movePlayer` trên cùng input (kiểm chứng công thức), VÀ `helper` phải bằng giá trị m/s đã biết (kiểm chứng đơn vị). Một chiều mà không có chiều kia là chưa đủ — L5 chỉ có chiều thứ nhất.

Đã kiểm tra, KHÔNG bị ảnh hưởng (ghi rõ để re-QC khỏi soát lại): `receiverReadiness(speedMS, lateralMS)` và `turnPenalty(passerSpeedMS, ...)` đã nhận đúng m/s từ trước — điểm gọi truyền `Math.hypot(target.vx, target.vy)` / `Math.hypot(c.vx, c.vy)`, mà `p.vx = dx * ticksPerSecond` (m/s thật). Chỉ `jog/sprintSpeedMS` nói dối.

## §3. Điểm xuất phát triển khai (re-apply, không thiết kế lại)

Engine hiện là pre-L4 sạch. Implementer khôi phục từ snapshot L5 (`backups-l5/`, md5 đã ghi trong `IMPLEMENT-L5.md` §1 + `backups-l5/MD5.txt`), rồi áp ĐÚNG §1.3 — không thiết kế lại gì khác. Snapshot đã chứa:

- AMEND-A Phần 1+2 (gate + taper) + AMEND-B quy tắc (a)/(b)/(c) + tường 2 lớp + counters.
- Fix taper `tc > 0` → `tc >= 0` (L5-fix1, đã kiểm chứng: d4-fields xanh sau fix) — giữ, vì đó là fix bug đã xác minh, không phải cơ chế L5.
- Hiệu chỉnh D1: `runCarrier === flight.passer` (thay cho `=== carrier` dead code trong draft §1.1) — giữ, đã có test sim-level chứng minh quy tắc (a) hoạt động.
- N10/N11/N12 (phụ lục "8 lần", cổng breakdown trượt khi không đo được, backstop chỉ áp khi nhánh run quyết định) — giữ.
- Guard goal-kick trong `restarts.test.ts` — đã giữ sau revert (cùng guard throw-in L4), không động vào.

Thứ tự: backup pre-L5b (cp trước, xác nhận, rồi mới edit — luật backup) → restore snapshot → áp §1.3 → chạy suite (§5).

## §4. Tests bắt buộc (implementer viết, re-QC soát)

### 4.1. Unit test kiểm tra thứ nguyên (BẮT BUỘC — test này phải FAIL trên code L5-broken)

Viết lại test `pass.test.ts:108` ("jogSpeedMS/sprintSpeedMS match the movePlayer formula") sang m/s. Giá trị neo từ công thức movePlayer (đã kiểm chứng bằng tay):

| Input | jog (m/s) | sprint (m/s) |
|---|---|---|
| pace 15, energy 100, không chấn thương | **4,485** | **8,073** (= 4,485 × 1,8) |
| pace 20, energy 100, không chấn thương | **5,25** | **9,45** |
| pace 15, energy 50 | 4,485 × 0,775 = **3,476** | 3,476 × 1,8 |
| pace 15, energy 100, chấn thương | 4,485 × 0,5 = **2,2425** | 2,2425 × 1,8 |

Yêu cầu thêm trong cùng test (luật §2.4):
- **Lockstep:** `jogSpeedMS(pace, energy, injured) / TICKS_PER_SECOND` bằng **công thức displacement** của `movePlayer` trên cùng input (0,1495 ở pace 15 / energy 100 — công thức `(0,073 + pace/20 × 0,102) × energyFactor`). Nói "công thức" chứ không nói "displacement của movePlayer": displacement thật còn bị kẹp bởi khoảng cách tới target và nhân `effortMult`, nên test chỉ assert giá trị công thức, không assert displacement thực tế.
- **Tỉ lệ sprint/jog:** `sprintSpeedMS(...) == jogSpeedMS(...) * 1.8` (giữ assertion cũ).
- **Không khẳng định m/tick ở đâu trong test này nữa** — test cũ assert 0,1495 / 0,175 / 0,315 phải bị XÓA, không được giữ song song (hai hệ đơn vị trong một test là đúng cách bug này sống sót).

### 4.2. Test hồi quy lead — dải fixed-point 4–17 m (BẮT BUỘC)

**Lựa chọn sửa B1 (QC vòng 1): hướng (a)** — chạy hàm đã sửa đơn vị trên đúng các ca tái tạo từ `diag-l5-raw.json` và đặt kỳ vọng theo output fixed-point thật. Không chọn (b)/(c): (b) nới dung sai ×/÷2 thì test vẫn assert một điểm sai (giá trị tuyến tính) với band rộng — band rộng che luôn lỗi fixed-point lần sau; (c) test dải thì mất khả năng bắt hồi quy theo ca (một ca lệch hẳn vẫn nằm trong dải chung). Chỉ (a) đặt kỳ vọng đúng hành vi hàm.

**Vì sao giá trị tuyến tính cũ sai:** `computeLeadPoint` không trả `exec × t_thực`; nó trả fixed point `exec × t*` với `t* = dist(carrier, lead)/20` tự phụ thuộc vào lead. Với receiver chạy thẳng ra xa carrier (hướng goalward), hệ số khuếch đại là `1/(1 − exec/20)` (snapshot test standing-receiver: exec 8,073 × 1,5 s = 12,11 m tuyến tính, hàm trả 20,31 m — tỉ lệ 1,677). **Không được dùng tỉ lệ 1,66/1,77/1,85 trong DIAG-L5 §1 làm hệ số fixed-point** — đó là tỉ lệ mean trên các flight của build hỏng, bị kéo bởi perturbation của target và outlier (median từng flight theo nhóm: 0,95 / 0,95 / 0,00 — sprint-run / jog-run / no-live-run; nhóm no-live có median 0,00 vì 61,8% flight có leadDist == 0); nó không phải hệ số của hàm.

**Tái tạo ca (script `scratch-b1/run-b1.ts` trong cycle này — chạy thật, không suy luận):** mỗi ca lấy từ `diag-l5-raw.json` (L5, toàn bộ flights, gộp 3 seed): exec = mean exec đúng đơn vị của nhóm (tính theo từng flight từ `recvPace`/`recvEnergy`; sprint-run ×1,8; no-live-run lấy jog floor); `d0 = 20 × meanTFlight + 2` (carrier→receiver lúc kick; +2 m là arrival radius — bóng resolve khi còn cách lead 2 m, nên d0 dài hơn `20 × tFlight` chừng đó; drag là hiệu ứng bậc hai, nằm trong dung sai ±30%). Hình học: carrier (20, 34), receiver (20+d0, 34). Hướng chạy KHÔNG có trong raw JSON (flightRows không mang vector vận tốc) nên chạy cả ba hướng và ghi rõ — ca chuẩn assert là hướng **away (+x, goalward)** (trường hợp M1 Attack/through-ball, cùng họ hình học với snapshot test standing-receiver); toward/sideways chỉ để ghi độ nhạy hướng, không phải kỳ vọng.

| Ca | exec (m/s) | d0 (m) | Lead kỳ vọng (away) | Toward | Sideways |
|---|---|---|---|---|---|
| sprint-run | 6,61 | 28,96 | **≈ 14,27 m** (±30%) | 7,18 m | 10,13 m |
| jog-run | 3,63 | 26,02 | **≈ 5,77 m** (±30%) | 3,99 m | 4,80 m |
| no-live-run | 3,85 (jog floor, AMEND-B §1.2 (b1)) | 68,84 | **≈ 16,38 m** (±30%) | 11,09 m | 13,50 m |

Kiểm chứng chéo: với exec canonical (pace 15, energy 100: 8,073/4,485/4,485) cùng d0 trên, away cho 19,57/7,50/19,89 m — cùng bậc độ lớn, kết luận không phụ thuộc lựa chọn exec. Sanity của script: helper sửa cho đúng 4,485/8,073/5,25; ca standing-receiver của snapshot cho lead x = 70,27 (snapshot test ≈ 70,31 — sai số dừng lặp 0,04 m).

Ghi chú ca no-live-run: exec là jog floor (không có run sống → tốc độ jog, theo AMEND-B §1.2 (b1)); lead 16,38 m đến từ thời gian bay dài của ca đó (t* = 4,26 s ≈ 128 ticks — bóng dài), không phải từ tốc độ sprint. Test hồi quy viết mỗi ca bằng input cụ thể (carrier/receiver/hướng chạy/exec như bảng trên), không hard-code số lead mà không có input. **Điểm bắt buộc: lead của cả ba ca (hướng away) phải nằm trong dải fixed-point 4–17 m (bậc mét, không phải bậc decimet).** Trên code L5-broken, test này phải FAIL (lead 0,26–0,82 m).

Các test lead hiện có trong snapshot (`execSpeedMS: 4.485 → lead ≈ 58,67`; `8.073 → lead ≈ 70,31`; toward-carrier; taper tại touchline) GIỮ NGUYÊN — chúng đã viết bằng m/s và sẽ PASS khi helper sửa đúng; chúng là bằng chứng thứ hai cho hướng (a): không cần sửa test lead nào.

### 4.3. Test sim-level — receiver trong flight phải di chuyển (BẮT BUỘC)

Tập flight (fixture MU–Arsenal, seed 42): mọi flight **SUCCESS** có live sprint run và thời gian bay dài (flightTicks ≥ 30 — đủ để di chuyển thấy được ở ~6,6 m/s). Assert:
- (i) **mean exactDisp trong tập ≥ 1 m** (join tick chính xác, không dùng snapshot 1s — xem §5.3 về lý do); và
- (ii) tỉ lệ static (exactDisp < 1 m) trong tập **< 50%**.

Baseline trên code hỏng (đo từ `diag-l5-raw.json`, seed 42): tập này có n = 189, static **100,0%**, mean exactDisp 0,36 m — nên cả (i) lẫn (ii) đều FAIL trên code hỏng. Tập bắt buộc là SUCCESS-only: nếu tính cả flight hỏng, tỉ lệ static trên code hỏng chỉ còn 84,5% (n = 245), và ngưỡng < 100% sẽ PASS trên code hỏng — vô nghĩa làm test. Ngưỡng (ii) là < 50% (không phải < 100%) vì < 100% chỉ cần một receiver di chuyển là qua, không bắt được hồi quy. (i) dùng mean (không phải từng receiver) vì receiver bị tường kẹp tại line có thể đứng tại target mà vẫn đúng cơ chế — mean vẫn bắt được chuyển động chung của tập.

## §5. Cổng (sanity mới + §7 giữ nguyên + đo lại)

### 5.1. Cổng sanity mới cho vòng này

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| Mean lead của successful receives | **> 1 m** | **CỨNG** (sanity) | **PROVISIONAL** — neo PRE mean 1,24 m (exact-tick join, DIAG-L5 §1). Cổng này là tripwire chống lỗi đơn vị tái phát, KHÔNG phải mục tiêu thiết kế (mục tiêu là dải fixed-point 4–17 m ở §4.2). Ngưỡng 1 m bắt lỗi 30× (0,18 m) với biên lớn, trong khi không siết quá (lead trung bình trộn cả chuyền ngắn — chuyền 5 m chỉ có lead ~1,1 m nên mean không thể đặt cao hơn) |
| NOT_REACHED / trận | ≤ 10 (giữ AMEND-B §5.3) | **CỨNG** — nay **có ý nghĩa trở lại** | §7/AMEND-B. Dưới fix, lead 4–17 m nên vNeed trở nên thực (DIAG-L4B: lớp AT_JOG cần 4,4–8,2 m/s, lớp EVEN_SPRINT cần 12–13,5 m/s) — NOT_REACHED sẽ có thể > 0, không còn 0-hiển-nhiên. Nếu trượt mà phần dư tập trung ở jog-run receivers thì lever sprint-theo-vNeed (AMEND-B §1.5) trở thành **BẮT BUỘC vòng sau**, không tự nới cổng |
| Breakdown NOT_REACHED theo runSpeed lúc kick | Báo tách sprint-run / jog-run / no-live-run | **CỨNG** (AMEND-B §5.3 + N11) | Không báo breakdown = cổng trượt, dừng vòng |
| `reachDiscountCount` | Báo kèm (watch) | Xem | Kỳ vọng > 0 thỉnh thoảng (quy tắc (c) nay có lead thật để discount — L5-broken là 0/0/0 hiển nhiên). Không phải cổng cứng — chỉ là tín hiệu (c) đang sống |

**Phương pháp đo mean lead (bắt buộc):** exact-tick join (tick kick / tick resolve chính xác) như DIAG-L5 — KHÔNG dùng ước lượng snapshot TARGET_RE. DIAG-L5 §1 đã chứng minh TARGET_RE trộn ~1 s chạy pre-kick vào (0,96 m vs 0,15 m exact) — dùng nó cho cổng này sẽ đo sai.

### 5.2. §7 GIỮ NGUYÊN toàn bộ (không nới, không siết)

stand ≤ 40,0% · recvStatic ≤ 49,4% · recvDisp median > 0 · goals 2,4 ± 0,5 · shots 25,6 ± 3 · save 68,8% ± 5pp · pass giảm ≤ 2pp (so với 77,2% đo 10 seed) · offsides ≤ 4,5/trận (quyết ở đo 10 seed) · 119 test snapshot (117 pass + 2 d3-gk đỏ) + test mới (§4) pass.

### 5.3. Kế hoạch đo lại A/B 3 seed (42, 1, 2) — cùng cấu hình L5

Dùng lại script đo L5 (`measure-l5-ab.ts` + `measure-l5-breakdown.ts`, scratch instrumented chỉ thêm log read-only; verify tái tạo đúng số live từng chữ số trước khi tin breakdown — phương pháp DIAG-L4B/DIAG-L5). Đối chiếu ba cột:

| Chỉ số | PRE (DIAG-L4B) | L5-broken (measure-l5-ab.json) | Cổng vòng này |
|---|---|---|---|
| Offsides / trận | 7/4/5 | 29/19/17 | Một chữ số mỗi seed (định hướng); §7 ≤ 4,5 quyết ở 10 seed |
| Throw-in / trận | 12/4/5 | 16/22/20 | [4,12], không seed nào = 0 |
| Pass% | 0,756 / 0,793 / 0,777 | 0,792 / 0,824 / 0,802 | Giảm ≤ 2pp so với PRE 10-seed |
| NOT_REACHED / trận | 0/1/0 | 0/0/0 (hiển nhiên) | ≤ 10, có ý nghĩa (§5.1) |
| Mean lead (successful) | 1,24 m | 0,18 m | > 1 m (§5.1) |
| recvStatic | 60,9% (3 seed) | 77,8% | ≤ 49,4% (§7) |
| Stand | 44,9% (3 seed) | 41,1% | ≤ 40,0% (§7) |
| Goals / shots / save | 2,4 / 25,6 / 68,8% | 2,0 / 33,7 / 73,9% | §7 |
| toGK + recycle (gộp) | 8 (4 + 4) | 0 | **TRIPWIRE** (điều tra, không dừng vòng — AMEND-B N9) |
| Through-ball completions | 115,7/trận (PRE) | 73/trận | > 0 |

Nền số (sửa N6): cột PRE dùng giá trị 3 seed cho recvStatic/stand (60,9%/44,9% theo DIAG-L5 §0) để nhất quán với cột L5-broken (3 seed); số 10 seed đã công bố là 59,4%/45,0%. Riêng goals/shots/save ở cột PRE (2,4/25,6/68,8%) vẫn là trung bình 10 seed đã công bố, cột L5-broken là trung bình 3 seed — so sánh định hướng, không phải cổng.

Luật dừng (như CYCLE.md): **trượt 1 cổng cứng trên 3 seed = dừng vòng** (không chạy 10 seed, không export, không deploy) → chẩn đoán + revert như L4/L5. Nếu A/B qua: export seed 8 + deploy live (CYCLE.md R3) → đo 10 seed quyết §7.

### 5.4. Cổng suite

Suite phải xanh trừ ngoại lệ đã biết (§6): 119 test snapshot (117 pass + 2 d3-gk đỏ) + test mới §4 (unit thứ nguyên + hồi quy lead + sim-level) pass; **2 test d3-gk vẫn đỏ được chấp nhận** với lý do đã ghi (tiền lệ L4/L5 — xem §6).

## §6. Ngoại lệ suite đã biết — 2 test d3-gk (không phải do vòng này)

`no toGK attempt from the final third` + `short own-third GK recycle survives` vẫn đỏ (toGK = 0) — nguyên nhân là Phần 3 GK recycle vẫn deferred (chết từ L3, AMEND-B không đụng cơ chế GK, vòng này cũng không). **Không sửa test, không nới cổng.** toGK+recycle giữ là TRIPWIRE ở A/B (§5.3). Phần 3 là việc của vòng sau, có số đo trong tay (QC-1: GK ≈ 0,52 < MC ≈ 0,75 nên GK không bao giờ thắng trong `scorePassTarget`).

## §7. Danh sách KHÔNG ĐỔI (như CYCLE.md)

- **Tường line:** giữ nguyên AMEND-B (kẹp target + backstop). Vấn đề giữ NGƯỜI (DIAG-L5 Q2: 30 RETREAT_SLOW + 22 JOINT_NEITHER + 12 LINE_DROP) là vòng sau — cần cơ chế giữ người hoặc line cập nhật liên tục, không phải kẹp target mạnh hơn.
- **GRF trio:** velocity states có ngưỡng + trễ, sticky actions, accel/decel ramp — vòng sau (đã xếp hàng từ so sánh GRF-VISUAL-COMPARE.md).
- **shouldClear:** không sửa rule (chỉ số hạ nguồn trong A/B, như AMEND-B §3).
- **Phần 3 GK recycle:** vẫn deferred (xem §6).
- **D3** (ban GK final-third + penalty), **D2** (flight cap), **offside 25%**, **through-ball gate**, **card/foul**, **shot/save**, **nhịp decide 90 tick**, **drain**, **`movePlayer`**, **path legacy của `computeLeadPoint`** (không `execSpeedMS` → hành vi cũ), **taper biên** (giữ fix `tc >= 0` từ L5-fix1).
- Mọi hằng số mới trong vòng này ghi PROVISIONAL kèm nguồn — vòng này chỉ có 1 hằng mới: cổng mean lead > 1 m (§5.1). `TICKS_PER_SECOND = 30` là tên gọi của bất biến do constructor `Sim` enforce (assert `ticksPerSecond === 30`), không phải hằng tuning.

## Phụ lục A — Bảng hằng số (mới / giữ)

| Hằng | Giá trị | Nguồn / trạng thái |
|---|---|---|
| Cổng sanity mean lead (successful receives) | > 1 m | **PROVISIONAL** — neo PRE mean 1,24 m (exact-tick join, DIAG-L5 §1); tripwire chống lỗi đơn vị, không phải mục tiêu thiết kế |
| `TICKS_PER_SECOND` | 30 | Bất biến do constructor `Sim` enforce (assert `ticksPerSecond === 30`, cạnh check 11 cầu thủ); đặt tên, không phải hằng tuning. Nếu tick rate đổi, helper phải nhận nó làm tham số |
| D_REACH | 0,50 | Giữ AMEND-B §1.4 (PROVISIONAL) |
| Lặp fixed-point | 8 lần / 0,1 m / 0,1 s | Giữ AMEND-B §1.2 (N1) |
| §7 toàn bộ | Giữ nguyên | Thiết kế gốc (§5.2) |

## Phụ lục B — Trạng thái chốt / chờ (đọc trước khi re-QC)

| Phần | Trạng thái | Ai chốt |
|---|---|---|
| AMEND-C (§1–§7) | **ĐỀ XUẤT, chờ re-QC** — re-QC có quyền bác hoặc đổi hướng (a)/(b) trong khuôn khổ đã nêu (chỉ sửa lỗi đơn vị) | Re-QC độc lập, rồi ba |
| Hướng (a) vs (b) | **(a) đã chọn trong nháp** — re-QC soát lại bảng kiểm kê §1.2 (nếu sót điểm gọi cần m/tick thì (a) sai và phải đổi sang (b)) | Re-QC |
| AMEND-B còn lại (a)/(b)/(c) + tường | Đã qua re-QC PASS vòng 2 — dùng làm điểm xuất phát, không thiết kế lại | Đã chốt quy trình (re-QC vòng 2) |
| AMEND-A Phần 3 (GK recycle) | Vẫn deferred | Ba / vòng sau |
| Tường giữ người (Q2) + GRF trio | Vòng sau — KHÔNG nằm trong AMEND-C | Ba / vòng sau |
| Luật đơn vị (§2) | Đề xuất trong nháp này — re-QC soát tính khả thi (đặc biệt: có helper tốc độ nào khác trong engine đang trả sai đơn vị mà §2 chưa bắt không?) | Re-QC |
