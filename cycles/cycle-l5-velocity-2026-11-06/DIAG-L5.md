# DIAG-L5 — Chẩn đoán A/B thất bại của L5 (đo lường only)

- Cycle: `cycles/cycle-l5-velocity-2026-11-06/` (AMEND-B: quy tắc (a) flight effort theo runSpeed, (b) lead chiếu bằng vận tốc thi hành + lặp fixed-point tối đa 8 lần, (c) discount 0,50 khi lead không tới được ngay cả ở sprint, tường line 2 lớp).
- Ngày: 2026-11-06. Trạng thái: **chẩn đoán only — không phải cổng §7, không revert, không sửa engine**.
- Cấu hình đo giống hệt A/B: MU–Arsenal 4-2-3-1, 5400s, 30 tick/s, seeds 42/1/2.
- Phương pháp: như DIAG-L4B — build scratch instrumented (chỉ thêm log read-only, không đổi logic, không gọi RNG), **tái tạo số live từng chữ số trước khi tin bất kỳ phân rã nào** (cả L5 và PRE).
- Engine live không đụng: sau khi xong, `engine/src/sim.ts` md5 `b5e40380720e03ce980ef7fb86f8a774` (đúng md5 lúc bắt đầu task), mtime 2026-11-06 08:21, code attackRunGate/wall còn nguyên.

## §0. Tái tạo — PASS

| Build | Đối chiếu | Kết quả |
|---|---|---|
| L5 (scratch-l5d) | `measure-l5-ab.json` từng seed: goals, shots, passes, passFail, passPct, offsides, throwIn, notReached, clearance, clearP12, through, toGK, ownSucc, oobLead, reachDiscountCount, wallTargetClampCount, wallBackstopCount, lockedSave, saves | **PASS từng chữ số, cả 3 seed** |
| L5 aggregates | fracRecvStatic 0,778 (live 0,778), recvDisp median 0,2 / mean 0,94 (live 0,2/0,94), stand 0,411 (live 0,411) | PASS |
| PRE (scratch-pred) | Bảng DIAG-L4B từng seed: offsides 7/4/5, throwIn 12/4/5, passPct 0,756/0,793/0,777, passes 830/867/814, passFail 268/226/234, goals 0/2/2, shots 19/27/24, NOT_REACHED 0/1/0, clearance 14/4/5 | **PASS từng chữ số, cả 3 seed** |
| PRE aggregates (fresh, cùng phương pháp snapshot) | stand 0,449, fracRecvStatic 0,609, recvDisp median 0 / mean 1,21, n=2511 (số 45,0%/59,4% đã công bố là trung bình 10 seed, không phải 3 seed này) | ghi nhận |

Hai build scratch tái tạo đúng số live → mọi phân rã dưới đây được tin. (Trong lúc làm, chính cổng tái tạo đã bắt 1 lỗi script đo của con: key `passes` bị mảng chi tiết che mất trong object trả về — đã sửa tên thành `passRows` rồi chạy lại; số sim không đổi.)

## §1. Q1 — recvStatic tệ hơn PRE trong khi stand chung cải thiện

**Kết quả headline (chỉ tính pass THÀNH CÔNG, join snapshot bằng tick kick/resolve CHÍNH XÁC):**

| Build | n | snapStatic (<1m) | exactStatic (<1m, vị trí chính xác) | mean recvDisp (exact) | mean leadDist |
|---|---|---|---|---|---|
| L5 | 2555 | **100,0%** (mọi runState) | **100,0%** | **0,18 m** | **0,18 m** |
| PRE | 2511 | 72,6% | 62,5% | 1,19 m | 1,24 m |

Phân rã L5 theo runState lúc kick (SUCCESS): sprint-run n=962 (37,7%) mean lead 0,27m / mean exactDisp 0,27m; jog-run n=1380 (54,0%) 0,13m / 0,13m; no-live-run n=213 (8,3%) 0,04m / 0,04m — **static 100% ở mọi nhóm**. Theo role: Attack 2199 (lead 0,18m), Progress 274 (0,18m), BuildUp 81 (0,05m). Theo lead bucket: **toàn bộ 2555 pass thành công có lead <1m**. Wall-clamped-at-kick (n=879) vs không kẹp (n=1676): static 100% cả hai, mean lead 0,19m vs 0,17m — **tường không ảnh hưởng tới chuyển động của receiver trong flight**.

Phân rã PRE theo lead bucket cho thấy cơ chế đúng ra phải xảy ra: lead <1m → static 99,9% (mean disp 0,07m); lead 1–3m → static 34,1% (disp 1,91m); 3–5m → 27,1% (3,58m); 5–10m → 1,0% (6,62m). Lead càng xa, receiver càng phải chạy. Dưới L5, lead không còn xa nữa.

**LeadDist (TOÀN BỘ flights, không chỉ SUCCESS):** L5 sprint-run median 0,26m / p90 0,69m / max 7,57m; jog-run median 0,13m / p90 0,30m; PRE median 0,04m / p90 4,06m / max 15,63m / mean 1,41m. Lead L5 tăng theo flightTicks (sprint-run: 0,10m ở flight <15 ticks → 1,13m ở flight 60–200 ticks) — đúng dạng lead = vận tốc × thời gian, nhưng với vận tốc nhỏ hơn ~30 lần so với thiết kế.

### Cơ chế đã rõ — LỖI ĐƠN VỊ trong quy tắc (b) (root cause duy nhất của Q1)

`jogSpeedMS` / `sprintSpeedMS` (`engine/src/pass.ts:38-45`) trả về **m/tick, không phải m/s**:

```ts
export function jogSpeedMS(pace, energy, injured): number {
  const energyFactor = (0.55 + (0.45 * energy) / 100) * (injured ? 0.5 : 1);
  return (0.073 + (pace / 20) * 0.102) * energyFactor;   // <-- m/tick
}
export function sprintSpeedMS(...): number { return jogSpeedMS(...) * 1.8; }  // m/tick
```

Đây là đúng công thức của `movePlayer` (`sim.ts:675`): `speed = (0.073 + pace/20 × 0.102) × energyFactor × effortMult` là **giới hạn displacement mỗi tick**; vận tốc m/s = displacement × 30 (`p.vx = dx * ticksPerSecond`). Comment trong movePlayer ghi "jog ~4,5 m/s at pace 15" — đó là giá trị SAU khi ×30 (0,1495 m/tick × 30 = 4,49 m/s). Tên hàm "MS" + comment "SAME formula as movePlayer" đã đánh lừa cả draft AMEND-B, cả QC-1/QC-2, cả implement: `computeLeadPoint` lấy `exec` (m/tick) nhân với `t` (giây) → lead ngắn hơn thiết kế đúng **30 lần**.

Kiểm chứng định lượng (từ `diag-l5-raw.json`, lead dự đoán = exec(m/tick) × thời gian bay thực):

| runState (L5) | lead dự đoán (đơn vị sai) | lead đo được | tỉ lệ | lead nếu exec đúng m/s (×30) |
|---|---|---|---|---|
| sprint-run | 0,30 m | 0,49 m | 1,66 | 8,86 m |
| jog-run | 0,14 m | 0,26 m | 1,77 | 4,33 m |
| no-live-run | 0,44 m | 0,82 m | 1,85 | 13,21 m |

Dự đoán và đo được cùng bậc độ lớn (sai số hệ số ~1,7 — chênh lệch t0 lúc tính lead vs thời gian bay thực tế, **chưa phân rã chi tiết, ghi là BLANK**); còn nếu exec đúng m/s thì lead phải là 4–13m, tức 30 lần lead đo được. **Kết luận: lead nằm ngay dưới chân receiver (trung bình 0,18m) nên receiver không có nơi nào để chạy tới — đứng yên trong flight là hệ quả tất yếu, không phải do receiver "lười".** Vòng tự củng cố của L4 (đứng yên → lead ≈ vị trí hiện tại → không cần chạy) đã bị L5 làm tệ hơn: lead còn ngắn hơn PRE (0,18m vs 1,24m).

Lưu ý về số 77,8% đã công bố: probe riêng (`probe-kick-est.ts`, seed 42, L5) cho thấy ước lượng kickTick của phương pháp TARGET_RE là **không chệch trung bình** (sai số trung bình +3,7 ticks = 0,12s; 739/822 trong ±10 ticks), NHƯNG snapshot là 1s/lần và tick kick trùng tick snapshot, nên ước lượng lệch trước kick dù chỉ 1 tick cũng kéo snapshot "lúc kick" về sớm cả 1 giây — đúng vào lúc receiver còn đang chạy pre-kick. Kết quả: TARGET_RE đo recvDisp trung bình 0,96m / static 76,9%, trong khi join tick chính xác đo 0,15m / static **100%**. **Số 77,8% đã công bố vẫn đúng theo định nghĩa TARGET_RE, nhưng nó trộn ~1s chạy pre-kick vào "di chuyển lúc nhận bóng"; chuyển động THỰC trong flight dưới L5 là ~0 (0,18m trung bình, 100% static).** Cả hai số đều được giữ, với định nghĩa ghi rõ — không sửa số cũ.

## §2. Q2 — offsides 29/19/17 dù tường kẹp ~205k target + ~4,7k backstop/trận

Tổng: L5 **65 flags** (29/19/17) vs PRE 16 (7/4/5). Role L5: Attack 58, Progress 6, Press 1. Branch lúc flag: retreat 30, goalward 28, Progress 6, m2 1. Số lần vượt line (crossing tracker): L5 **37.359** (trong flight 1.153) vs PRE 628 (trong flight 147) — tường kẹp target SÁT line nên runner tụ lại đúng line, line nhích là flip qua lại liên tục; flag chỉ nổ ở decide tick (25% catch) trên target lúc kick nên chỉ 65.

**Bộ phân loại v2 (đã sửa trong lúc chẩn đoán — bản đầu trong `diag-l5.ts` sai dấu lineDrop VÀ dùng run lúc flag thay vì run lúc vượt line, độ lệch identity 24,38m; bản sửa dùng run lúc vượt line + identity đúng, độ lệch 0,000m):**

Đẳng thức (đại số chính xác): `dFlag = runnerMove − lineDrop − dIssue`, với dIssue = slIssue − attackXIssue (dương = còn onside lúc issue), runnerMove = attackXFlag − attackXIssue, lineDrop = slFlag − slIssue (ÂM = line tụt về phía khung thành đội mình). Run dùng để phân rã là run đang live **lúc receiver vượt line** (tìm trong prevRuns + liveRun theo lastCrossing.tick), không phải run lúc flag (thường là run retreat phát sau khi đã vượt).

| Class (L5, n=65) | n | Đặc điểm đo được |
|---|---|---|
| **RETREAT_SLOW** | 30 (Attack 30) | Branch lúc flag là retreat; receiver đã vượt line ở run trước, run retreat không kéo về kịp. backstopSinceIssue = 0. |
| **JOINT_NEITHER** | 22 (Attack 22) | Không bên nào nhích nhiều (runnerMove median 0,19m; lineDrop median −0,15m) → flag đến từ dIssue: run được phát khi receiver chỉ còn ≲0,3m trong line, **bước đầu tiên (0,14–0,39m) đã vượt line** — cùng cơ chế sub-tick như E1_CAP_OVERSHOOT của L4, nhưng không còn cap-overshoot. clampedAtIssue = 0. |
| **LINE_DROP** | 12 (Progress 6, Attack 5, Press 1) | Line tụt median −1,72m giữa issue và flag, receiver thậm chí lùi lại (runnerMove median −0,58m), dIssue median 0,63m. Tường kẹp theo secondLast **lúc issue**; hậu vệ lùi sâu sau đó kéo line về, receiver đứng yên cũng thành việt vị. backstopSinceIssue = 7, clampedAtIssue = 6. |
| **JOINT_BOTH** | 1 | runnerMove 0,78m + lineDrop −2,13m, dIssue 2,80m. |
| **FLIGHT_CROSS** | 0 | Không flag nào có lần vượt line gần nhất trong flight (≤120 ticks). |
| **ALREADY_BEYOND** | 0 | Không flag nào có dIssue < 0 ở run lúc vượt line. |

PRE (16 flags): toàn bộ NO_LIVE_RUN, toàn Attack; lần vượt gần nhất 0–56 ticks trước flag, margin 0,02–0,20m — receiver trôi qua line sát nút ngay trước kick (cơ chế cũ, không có run).

**Kết luận Q2: tường KHÔNG hỏng trong flight (0 FLIGHT_CROSS) — nó hỏng ở ba chỗ khác.** Tường bảo đảm **target** onside lúc issue; flag xét **người** lúc kick — hai đại lượng khác nhau, hai thời điểm khác nhau: (a) retreat không cứu được lần vượt của run trước (30/65); (b) run phát khi receiver cách line có vài chục cm — bước đầu tiên vượt (22/65); (c) line tự tụt ~1,7m sau issue (12/65). Wall counters (~205k clamps + ~4,7k backstops/trận) chứng tỏ tường bắn liên tục nhưng bắn vào target, không giữ được người.

## §3. Q3 — shots 33,7 vs PRE 25,6

| | L5 | PRE |
|---|---|---|
| Shot launches (events 'shot') | 101 (101) | 69 (70 — 1 event không có bản ghi diagShots, lệch hòa 1, không trọng yếu) |
| Theo loại | box 73, long 15, other 11, penalty 2 | box 46, long 7, other 15, penalty 1 |
| Theo role sút | Attack 93, Progress 7, BuildUp 1 | Attack 66, Progress 3 |
| Sau through-ball (≤90 ticks) | **2** | 1 |
| Sau pass khác (≤90 ticks) | 48 | 23 |
| Khác (dribble/carry/loose/restart/receipt cũ) | 51 | 45 |
| Theo khoảng cách | <16m 77, 16–30m 24 | <16m 52, 16–30m 17 |
| Decide trong tầm box-shot (đã sút) | 1783 (73; **4,1%**) | 1255 (46; 3,7%) |
| Decide chỉ trong tầm long-shot (đã sút) | 856 (15) | 648 (7) |
| Decide ngoài tầm (đã sút) | 2343 (0) | 3207 (0) |
| Pass thành công/trận; pass% gộp | 851,7; 0,806 | 837,0; 0,775 |
| Through-ball/trận | 73,0 | **115,7** |

**Kết luận Q3: sút tăng KHÔNG phải do through-ball (chỉ 2/101 cú sút theo sau through-ball trong 90 ticks, dù through-ball 73/trận — và through-ball còn GIẢM so với PRE 115,7) và KHÔNG phải do tỉ lệ sút cao hơn (4,1% vs 3,7% mỗi decide trong tầm box — box roll 0,04 không hề bị động). Sút tăng vì đội vào box nhiều hơn 42% (1783 vs 1255 decide trong tầm), trong khi tổng decide còn ít hơn (4982 vs 5110) và decide ngoài tầm giảm mạnh (2343 vs 3207). Đây là hệ quả của pass% tăng (0,806 vs 0,775) + runner đẩy đội hình lên cao (tường kẹp họ sát line) — tức là hệ quả của Q1/Q4, không phải cơ chế sút riêng.**

## §4. Q4 — throw-in 16/22/20, clearance toàn clearP12; phân rã shouldClear theo nguồn possession

| | L5 | PRE | L4 (tham chiếu, DIAG-L4) |
|---|---|---|---|
| shouldClear evals / TRUE | 3229 / **58** | 3261 / **21** | — / 182 |
| Clearance events | 58 (TRUE = events ✓) | 23 (21 TRUE + 2 corner-cleared ✓) | 186 |
| Throw-in/trận | 19,3 (16/22/20) | 7,0 (12/4/5) | 60,7 (74/63/49) |

Phân rã joint (phương pháp DIAG-L4B):

| P(...) | L5 | PRE | L4 |
|---|---|---|---|
| P(defender ∧ ownThird) | 0,111 (357/3229) | 0,081 (265/3261) | 0,160 vs 0,081 (1,98×) |
| P(notTaker \| prev) | 0,826 | 0,947 | (phanh) |
| P(hasNear \| prev) | 1,000 | 1,000 | — |
| P(pressed \| prev) | 0,824 | 0,817 | (phanh) |
| P(shaky \| prev) | **0,239** | **0,102** | 0,664 vs 0,102 (6,5×) |
| P(TRUE \| đủ 5) | 1,000 | 1,000 | (đồng nhất — TRUE ⟺ đủ 5 điều kiện) |

Shaky (passProb < 0,80): L5 545/3229 (16,9%) vs PRE 391/3261 (12,0%). Shaky do **passDist, không do pressure**: mean passDist của shaky 53,2m (PRE 49,4m) vs non-shaky 21,7m (22,0m); targetPressure của shaky THẤP hơn non-shaky (0,39 vs 0,44; PRE 0,39 vs 0,57). Runner kéo target tốt nhất ra xa → passProb thấp → shaky — đúng chữ ký của L4, nhưng yếu hơn (shaky 2,3× thay vì 6,5×).

Theo nguồn possession (AMEND-B §3 đã hẹn): **100% TRUE là turnover** (L5 58/58, PRE 21/21); restart 0, other 0. TRUE theo lý do gain: first-touch-lost 20, failed-pass 19, tackle-won 9, intercepted 8, loose-ball-won 2 (L5); PRE: 10/4/4/3. Tỉ lệ TRUE trong turnover evals: L5 58/2460 = 2,4% vs PRE 21/2912 = 0,7%.

**Kết luận Q4: câu hỏi p12 được trả lời một phần — defender own-third evals tăng 265 → 357 (1,35×, thấp hơn L4 1,98×) và tỉ lệ shaky trong đó tăng 10,2% → 23,9%; clearance 58 vs PRE 21 (2,8×) vs L4 186 (8,7×). L5 nằm giữa PRE và L4, cùng cơ chế (runner → target xa → shaky), nhưng đã yếu đi. Throw-in ≈ clearance 1:1 (mỗi clearance bay ra touchline → throw-in).** Restart evals tăng 487 vs 157 (3,1× — do throw-in nhiều hơn → nhiều tình huống sau restart hơn) nhưng TRUE sau restart = 0 ở cả hai build — restart không trực tiếp gây clearance; chuỗi nhân quả restart → turnover → clearance theo từng sequence chưa được trace, ghi BLANK.

## §5. Q5 — kiểm chứng các số đạt

- **Flight outcomes:** L5 n=3171: SUCCESS 2555, INTERCEPTED 110, CONTROL_LOST 199, KICK_FAILED 302, OOB 4, UNRESOLVED_AT_FT 1, **NOT_REACHED 0 = event stream 0** ✓. PRE n=3240: NOT_REACHED **1** = event stream 1 ✓.
- **vNeed với vận tốc ĐÚNG (×30):** vNeed = (leadDist − 3,0)/tFlight so với vJog/vSprint thật (~4,5 / ~8,1 m/s ở pace 15). **0 flight cần hơn jog ở cả hai build; 0 flight cần hơn sprint.** NOT_REACHED = 0 là **hiển nhiên (vacuous), không phải thành quả của (a)+(b)**: lead trung bình 0,18m đã nằm trong bán kính control 3,0m ngay lúc kick → vNeed ≤ 0 → không gì có thể không tới được. (Bản tính đầu trong log dùng vận tốc m/tick làm m/s cũng ra 0 — cùng kết quả, sai lý do; đã sửa và chạy lại.)
- **Quy tắc (a) có kích hoạt nhưng vô mục đích:** sprint-run flights có sprint-tick share trong flight = **1,0** (jog-run và no-live-run = 0) — receiver đúng là sprint suốt flight, nhưng sprint về một điểm cách 0,27m. (Ghi chú D1: điều kiện gốc trong draft §1.1, `runCarrier === carrier`, là dead code trong flight vì `carrier` luôn null lúc bay; bản implement dùng `runCarrier === flight.passer` — test sim-level chứng minh quy tắc (a) hoạt động.)
- **Quy tắc (c) chưa từng kích hoạt là nhất quán VÀ hiển nhiên:** reachDiscountCount = 0 (0/0/0 từng seed); không lead nào không tới được ngay cả ở sprint (lead max 7,57m L5 / 15,63m PRE nhưng thời gian bay đủ dài nên vNeed vẫn dưới jog). (c) không có gì để discount.
- **Save 0,739 là small-n:** L5 saves/goals từng seed 4/3, 7/2, 6/1 → gộp 17/6 = 0,739 trên **23 sự kiện on-target trong 3 trận**; PRE 10/0, 5/2, 2/2 → 17/4 = 0,810 trên 21 sự kiện. Lệch khỏi band 0,688±0,05 chỉ 0,1 điểm phần trăm — một sự kiện đổi chiều là đủ lật. Đây là nhiễu, không phải cơ chế.

## §6. Kết luận chung

**Một root cause duy nhất giải thích cả Q1 lẫn Q5: lỗi đơn vị trong quy tắc (b).** `jogSpeedMS`/`sprintSpeedMS` trả về m/tick nhưng được dùng như m/s trong `computeLeadPoint` → lead ngắn 30 lần → receiver đứng yên trong flight (Q1: exactDisp 0,18m, static 100%) VÀ không gì có thể không tới được (Q5: NOT_REACHED = 0 hiển nhiên, quy tắc (c) hiển nhiên không kích). Quy tắc (a) kích hoạt đúng (sprint share 1,0) nhưng sprint về điểm ngay dưới chân — vô mục đích. Ba quy tắc (a)/(b)/(c) không phải ba cơ chế độc lập: (b) sai làm (a) và (c) cùng trở nên hiển nhiên.

**Tường line (Q2) là vấn đề riêng, không dính lỗi đơn vị:** nó kẹp target chứ không giữ được người — 30 RETREAT_SLOW + 22 JOINT_NEITHER (bước đầu tiên vượt line) + 12 LINE_DROP (line tụt 1,7m sau issue); 0 lỗi trong flight. Sửa tường cần cơ chế giữ NGƯỜI (hoặc line cập nhật liên tục), không phải kẹp target mạnh hơn — hướng sửa thuộc vòng sau, không quyết ở đây.

**Shots (Q3) và clearance (Q4) đều là hệ quả, không phải cơ chế độc lập:** sút tăng vì vào box nhiều hơn (+42% decide trong tầm) nhờ pass% + đội hình đẩy cao; clearance tăng vì runner kéo target xa → shaky (cùng chữ ký L4, yếu hơn: 58 vs 186).

**Cái L5 đã chứng minh được (dương tính):** wiring của quy tắc (a) hoạt động (sprint share 1,0); taper hoạt động (oobLead 0); tường bắn liên tục (~205k clamps + ~4,7k backstops/trận) mà suite vẫn 117/119; pass% tăng +3,1pp trên 3 seed này (0,806 vs 0,775) mà không sinh NOT_REACHED (dù là hiển nhiên). Không có gì trong số này cứu được vòng — A/B trượt 6 cổng vẫn đứng.

## §7. Giới hạn + BLANK

- 3 seed, 1 fixture (MU–Arsenal 4-2-3-1), chẩn đoán only, không phải cổng §7.
- Hệ số ~1,7 giữa lead dự đoán (exec × thời gian bay) và lead đo được: chưa phân rã (giả thuyết: t0 lúc tính lead vs thời gian bay thực tế khác nhau; không phải kết luận).
- Progress flags (6) chỉ phân tới LINE_DROP, chưa phân rã sâu hơn theo sub-mechanism.
- Chuỗi nhân quả restart → turnover → clearance chưa trace theo từng sequence (chỉ có split theo nguồn).
- 1 event 'shot' của PRE (70 events vs 69 launches) chưa đối chiếu được.
- Hướng sửa (×30 cho exec, hay đổi helper về m/s thật; cơ chế giữ người cho tường) thuộc về thiết kế vòng sau — chẩn đoán này không quyết, không implement.

## Files

- `cycles/cycle-l5-velocity-2026-11-06/DIAG-L5.md` (file này)
- `cycles/cycle-l5-velocity-2026-11-06/diag-l5.ts` — script đo + phân rã (chạy: `node diag-l5.ts`, ~50s)
- `cycles/cycle-l5-velocity-2026-11-06/diag-l5.log` — output đầy đủ (tái tạo + Q1–Q5)
- `cycles/cycle-l5-velocity-2026-11-06/diag-l5-raw.json` (15,35 MB, md5 `b63ce1baa898e87f3c1f1adb8e4f609a`) — dữ liệu thô: headline từng seed, flightRows (join snapshot), diag arrays (clearEvals, offFlags, crossings, shots, decides, sl 1/s)
- `cycles/cycle-l5-velocity-2026-11-06/instrument-diag-l5.py` — patcher instrumentation (exact-match, fail nếu anchor ≠ 1)
- `cycles/cycle-l5-velocity-2026-11-06/scratch-l5d/` — bản L5 instrumented (sim.ts md5 gốc `b5e40380…` + 36 patch)
- `cycles/cycle-l5-velocity-2026-11-06/scratch-pred/` — bản PRE instrumented (sim.ts md5 gốc `46e3a691…` + 29 patch)
- `cycles/cycle-l5-velocity-2026-11-06/probe-kick-est.ts` — probe kiểm chứng ước lượng kickTick của TARGET_RE (seed 42)
- Diffs scratch-vs-gốc đã soát: chỉ có dòng instrumentation thêm vào + 4 dòng đổi có chủ ý (3 call site `issue()` thêm arg `branch`, 1 dòng wall clamp thêm `diagClampTick`, comment dribble dịch xuống, `shouldClear` tách thành const + if — cùng boolean); **0 dòng mới gọi RNG**.
