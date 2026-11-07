# QC vòng 1 — AMEND-E (L6) — Deterministic Offside + Offside-Aware Runs + Run Delay

- **Nháp:** `cycles/cycle-l6-offside-2026-11-06/design-offball-runs-AMEND-E-DRAFT.md` (48.116 byte, §0–§7 + Phụ lục A/B)
- **QC:** độc lập, chỉ kiểm chứng — không sửa nháp, không sửa code, không chạy sim production
- **Ngày:** 2026-11-06 (đêm)
- **Verdict: FAIL — 2 finding chặn (B1, B2) + 8 finding không chặn (N1–N8)**

## 0. Phương pháp (tính lại từ nguồn, không tin lời nháp)

- **Số đo:** chạy lại `compute-delay.py` trên `cycles/cycle-l5c-diag-2026-11-06/diag-l5b-raw.json` (reproduce chính xác mọi số); viết thêm script độc lập đếm lại phân phối |d| của cờ, crossings margin, và chuỗi `slHome30/slAway30` (kiểm chứng claim nhiễm).
- **Code thật:** đọc `engine/src/sim.ts` (currentRun ~546–670, movement loop ~1115–1500, decide/offside ~2090–2130, flight branch ~1316, launchFlight, receipt ~2621, takeBall/corner-clear/GK ~3203/3409/3592, constructors ~418/423), `engine/src/pass.ts` (computeLeadPoint, jogSpeedMS/sprintSpeedMS), `engine/src/offball.ts` (attackRunGate, m1Direction, secondLastAttackX, wallClampTargetX/wallBackstopX).
- **Chẩn đoán gốc:** đọc lại DIAG-L5b.md Q3 + DIAG-L5.md Q2; đối chiếu AMEND-D (408 dòng) §2.2/§2.6/§7/T3.
- **Nguồn cơ chế FC 27 / lineage:** chỉ dùng làm hướng (không phải số load-bearing) — không xác minh lại cơ chế game EA/Konami; mọi số load-bearing đều từ DIAG-L5/L5b + raw JSON, đã tính lại.

## 1. Đã xác minh ĐÚNG (không finding)

- **Số đo mới (tính lại chính xác):** 48 cờ; d cờ median −0,134m, mean −1,680m, min −11,797m, max −0,024m; |d| < 0,55m: 33/48; |d| < 1,0m: 33/48; |d| < 1,5m: 34/48; role Attack 44 / Progress 4; runKind m1 46 / m2 2; crossings 30.658, margin median 0,110m, p90 0,150m, p99 0,220m, max 0,380m; margin < 0,32m: 30.626 (99,9%); duringFlight True 1.347 (4,4%); theo nhánh goalward 27.102 / Progress 2.344 / lateral 262 / retreat 115 / m2 276 / không run 559.
- **DELAY_M = 1,0m:** 0,55 + 0,38 = 0,93 → làm tròn LÊN 1,0m — đúng chiều biên an toàn.
- **DIAG-L5b Q3:** JN 21 / RS 18 / LD 5 / JB 3 / AB 1 / FLIGHT_CROSS 0 / RUNNER 0; dIssue JN median 0,23m; RS dIssue median −9,96m; wall 159.812 target clamps + 3.670 backstops/trận.
- **AMEND-D nền:** M_GATE 0,55m (0,39 + 0,15 = 0,54 → làm tròn LÊN); gate `d ≥ 0,55` goalward cap min(10, d); `0 ≤ d < 0,55` lateral; retreat không đổi; JN ≤ 3; RS ≤ 5; mean lead ≤ 6,15m + sprint-run ≤ 10,1m; T3 AMEND-D là unit test attackRunGate (đúng như nháp nói).
- **Cờ ở kick trong decide():** `sim.ts:2124` — `if (attackFrame(target) > 55 && attackFrame(target) > secondLast && !offsideExemptDelivery && this.rng.chance(0.25))`, comment Round 4/5 nguyên văn đúng như nháp trích ("catch = attacker-mistiming rate… future run-timing mechanism would replace this proxy"). Decide mỗi **90 tick** (`sim.ts ~1771`) — đính chính "không phải 15 tick" ĐÚNG.
- **Flight branch:** `sim.ts ~1316` — `tx = flight.targetX; ty = flight.targetY; flightFired = true; runDecided = false;` + comment "the flight target is NEVER wall-clamped". `launchFlight` set `this.carrier = null`. Trong flight, carrier null → nhánh run bị bỏ qua, `currentRun` trả null → run state ĐÓNG BĂNG (không hết hạn giữa flight — lo ngại mid-flight expiry đã được giải quyết, không phải finding).
- **Receipt → carrier:** receipt luôn set `this.carrier = target` (sim.ts:2621; takeBall ~3592; corner-clear ~3203; GK catch ~3409). `receiptTick: -100000` ở cả hai constructor (~418/423).
- **currentRun:** invalidate ~550; live-run check `dist(...) < p.runCapM` ~556; `issue()` closure ~565 (set runDirX/Y qua reflectAtEdge, runStartX/Y, runCapM, runKind, runSpeed, runCarrier, runPossSide — CHƯA có `runStartTick`); M2 guard `lineOk` ~600; M1 Attack gate call ~631; Progress/BuildUp ~640–655. `m1Direction` Progress = norm(dir, flank) → attackComp ≈ 0,707 ✓; flank lateral = touchline gần nhất ✓; `secondLastAttackX` = frames[1] ?? 0 ✓.
- **Công thức cap Progress (§3.3):** capM = min(10, (d − DELAY_M)/attackComp) — đúng: attack displacement = capM × attackComp ≤ d − DELAY_M; attackComp tính từ hướng thật (pre-reflection) nên luôn ≈ 0,707, không chia cho 0.
- **D1:** 48/0,25/3 ≈ 64 tình huống/trận — số học đúng, nháp ghi rõ là SUY LUẬN, D1 đo số thật ✓.
- **D2:** ≤ 13/3 seed ≈ 4,3/trận — khớp §7 ≤ 4,5/trận ✓; tách D2 khỏi A/B là đúng.
- **§3.4 độ lệch khỏi brief (non-target chỉ release A):** đồng ý với lý do của nháp — cong vào trong flight đặt non-target Ở vạch chờ kick tiếp theo (≤90 tick), đúng phơi mình §3 đang gỡ. QC không bác độ lệch này.
- **§2.7/§3.7 logic:** T5 cập nhật T3 AMEND-D là đúng (gate đổi ngưỡng); lateral return leg có attackComp = 0 nên không set return leg mới — không lặp vô hạn ✓.
- **Nhiễm slHome30/slAway30:** xác minh độc lập từ raw JSON — min diff −25,90m; median diff âm ≈ −1,63m — claim "không dùng làm nguồn cho DELAY_M" ĐÚNG.
- **Nhất quán tên field:** spaceAwareFlank, runStartTick, runReturnLeg, offsideSituationCount, DELAY_M, CROSS_MAX_M dùng nhất quán khắp nháp; không mượn triggered run bấm tay / VAR / animation chạy cong.

---

## 2. Finding chặn (B)

### B1 — Cổng theo lớp đặt trên số CỜ (mẫu 25%) nhưng đo trên số TÌNH HUỐNG (100%) — thiếu phép chuyển đổi ×4, chưa chờ D1, và D2 không khớp tổng các lớp

**Vị trí:** §2.7 (JOINT_NEITHER ≤ 2, "Từ 21"); §3.7 dòng 246 (LINE_DROP ≤ 2, "Từ 5"); §5.2 dòng 282–283 (JOINT_NEITHER ≤ 2, LINE_DROP ≤ 2; RETREAT_SLOW ≤ 5 giữ AMEND-D §2.6); §5.3 dòng 289 (D2 ≤ 13/3 seed).

**Bằng chứng tính lại:**

- 48 cờ trên L5b là mẫu 25% (`rng.chance(0.25)` ở sim.ts:2124, đã xác minh). Số tình huống kỳ vọng = 48/0,25 = **192/3 seed (64/trận)** — chính §1.4 của nháp cũng nói vậy.
- Theo lớp, số tình huống kỳ vọng (trung bình nhị thức = cờ/0,25): JN 21 → **84**; RS 18 → **72**; LD 5 → **20**; JB 3 → **12**; AB 1 → **4**.
- Cổng yêu cầu: JN ≤ 2 (giảm 97,6% từ 84), RS ≤ 5 (giảm 93% từ 72), LD ≤ 2 (giảm 90% từ 20). Nhưng lý do cổng chỉ trích số cờ ("Từ 21", "Từ 5", "AMEND-D đã nhắm ≤ 3") — mà **≤ 3 của AMEND-D cũng là cổng CỜ** (AMEND-D giữ RNG; "offside 25%" nằm trong KHÔNG ĐỔI của nó). Trên build deterministic, một cơ chế đạt đúng cổng AMEND-D (3 cờ) tương đương ~12 tình huống — nháp không hề chuyển đổi.
- **D2 không khớp tổng các lớp:** cổng theo lớp cộng lại 2+2+5 = 9, chỉ còn ngân sách 4 cho JB+AB — trong khi JB+AB có baseline tình huống kỳ vọng ~12+4 = **16**, và nháp KHÔNG đặt cổng cho hai lớp này, KHÔNG phân tích chúng giảm bao nhiêu. Nếu JB+AB giữ nguyên baseline, D2 (≤ 13) đã không thể đạt ngay cả khi cả ba cổng theo lớp đều pass.
- **Cổng đặt TRƯỚC D1:** D1 (đo baseline tình huống thật sau AMEND-D, trong lúc implement) chưa tồn tại — nhưng cổng đã chốt trên số cờ L5b. Cổng không neo vào đại lượng mà nó đo.

**Đây là cùng lỗi với AMEND-C QC-1 B1** (cổng/test không neo vào kỳ vọng đo được → vòng fail trên code đúng). D2 có fallback thiết kế (dừng → AMEND-E1), nhưng cổng theo lớp là cổng A/B — nếu chúng không đạt được trên code đúng, vòng bị phán fail dù cơ chế chạy đúng.

**Sửa (chọn một):**
(a) Ghi các cổng theo lớp là **tạm (provisional) chờ D1**, suy ra lại từ phân phối lớp đo được ở D1; hoặc
(b) đưa phép chuyển đổi ngay bây giờ (×4 + hiệu ứng AMEND-D + độ phủ của cơ chế L6 từng lớp) và chứng minh cổng đạt được; và
(c) đặt cổng cho JB/AB hoặc chứng minh chúng giảm đủ để D2 (≤ 13) nhất quán với tổng các cổng theo lớp.

### B2 — Bảng §2.5 (dòng 161) và §3.5 (dòng 231) chỉ SAI vị trí áp `spaceAwareFlank`: "sim.ts movement loop (~1185)"

**Vị trí:** dòng 161 (§2.5) và dòng 231 (§3.5). Mâu thuẫn nội bộ với §2.2 dòng 129 (đúng) và §2.5 dòng 160 / §3.5 dòng 230 (đúng).

**Bằng chứng từ code thật:**

- Trong movement loop (~1186), code chỉ thấy `const run = this.currentRun(p, ax, ay)` → `run.dirX/run.dirY`. **Không có đối tượng gate nào ở đó** — `attackRunGate` được gọi bên trong `currentRun` (nhánh Attack, ~631), và `gate.dirY` được tiêu thụ bởi `issue()` (~565–580) rồi lưu thành `p.runDirX/runDirY` đã reflect.
- Phép thay `dirY = spaceAwareFlank(...) thay gate.dirY` chỉ có thể xảy ra trong `currentRun`, sau lệnh gọi gate và trước `issue()`. §2.2 dòng 129 nói đúng ("Áp dụng ở `currentRun` (caller)"), §2.5 dòng 160 (return leg ở currentRun ~550–560) và §3.5 dòng 230 (Progress ~645) cũng chỉ đúng chỗ — chỉ hai dòng bảng 161 và 231 chỉ sai.
- Bảng "Thay đổi code cụ thể" là spec chính implementer làm theo; làm theo đúng chữ hai dòng này sẽ tới một chỗ không có đối tượng cần sửa.

**Sửa:** đổi cả hai dòng thành `sim.ts currentRun, nhánh Attack (~631–640), sau attackRunGate, trước issue()` (trường hợp lateral do delay §3.2 dòng 209 dùng cùng điểm này).

---

## 3. Finding không chặn (N)

### N1 — §3.1 (dòng 188) và §3.8 (dòng 254): "15 cờ sâu > 1,5m" — thực tế là 14

**Bằng chứng tính lại từ diag-l5b-raw.json:** |d| ≥ 1,5m = **14**; |d| ≥ 1,0m = 15; đúng một cờ có 1,0 ≤ |d| < 1,5. Số "15" là số đếm ≥ 1,0m bị gán nhãn > 1,5m. Thêm nữa, "lớp retreat sâu" gộp độ sâu với lớp RETREAT_SLOW — entry cờ không mang field lớp (lớp chỉ có trong phân tích của DIAG-L5b); độ sâu ≠ lớp.

**Ảnh hưởng thiết kế:** không có (tập ngoài phạm vi của delay vẫn là các cờ sâu, dù là 14 hay 15). **Sửa:** ghi "14 cờ có |d| ≥ 1,5m" ở cả hai chỗ; không gán độ sâu thành tên lớp.

### N2 — §2.4 (dòng 148–149): ba vấn đề trong return leg (guard chết, lệch phạm vi set/consume với Progress, vòng đời field)

**(a) Guard nhận bóng là dead logic.** Điều kiện set gồm `p.receiptTick < p.runStartTick` ("không nhận bóng trong lúc chạy"). Nhưng mọi lần nhận bóng đều biến runner thành carrier (đã xác minh: receipt set `this.carrier = target`), và carrier thì run bị invalidate trước khi `currentRun` được gọi (`p.runCarrier !== carrier` → `runKind = null` ở ~550; movement loop cũng null run của carrier). Một run đã nhận bóng **không bao giờ tới được điểm đánh giá hết cap** — nên điều kiện này luôn đúng một cách hiển nhiên (vacuously true) tại điểm đánh giá. Ca thứ hai của T4 (dòng 169: "runner NHẬN bóng trong lúc chạy → KHÔNG có return leg") vì vậy pass tầm thường trên CẢ code sửa lẫn code nền — vô giá trị theo chính quy tắc §4 của nháp ("test không phân biệt được code hỏng/code khỏe thì phải viết lại").

**Sửa:** bỏ guard, ghi rõ lý do (nhận bóng → thành carrier → invalidate); hoặc giữ làm guard phòng thủ với giải thích đúng; viết lại ca T4 thành assert đường invalidate thật (run bị null khi nhận bóng; không set returnLeg sau receipt).

**(b) Lệch phạm vi set/consume với run Progress.** Điều kiện set (dòng 148) chỉ kiểm tra kind = m1 + hướng đã lưu goalward (`p.runDirX × attackDir > 0`). Một run Progress m1 có dirX = dir/√2 > 0 → goalward theo kiểm tra này → set flag. Nhưng dòng 149 nói Progress/BuildUp KHÔNG bị override ở khâu consume. Hai khả năng đều sai: hoặc flag nổ sai cho runner Progress (trái dòng 149), hoặc flag tồn đọng (nếu kiểm tra consume chỉ nằm trong nhánh Attack). Phụ lục dòng 350 nói "return leg chỉ cho run M1 Attack goalward" — nhưng điều kiện set không kiểm tra role.

**Sửa:** gate điều kiện set thêm `p.teamRole === "Attack"` tại điểm hết cap (cộng với kind + hướng), hoặc quy định flag bị clear khi issue bất kỳ run không phải Attack nào.

**(c) Vòng đời field.** Set + consume xảy ra trong CÙNG một lần gọi `currentRun` (đã xác minh: hết cap rơi xuyên xuống M2/M1 và issue trong cùng invocation; dòng 160 gộp cả hai ở ~550–560). Field bền vững là thừa (biến local là đủ); nếu giữ field thì phải quy định clear (đã có ở consume — dòng 149 — cộng thêm khi invalidate/đổi role) để tránh trạng thái tồn đọng.

**Không chặn vì:** cơ chế lõi (return leg cho Attack) và ca chính của T4 vẫn đúng; đây là đặc tả cần sửa trước khi implement.

### N3 — §2.3 (dòng 137): "Non-target runners — KHÔNG đổi: họ giữ run hiện tại trong lúc flight" — sai về chuyển động thực

**Bằng chứng:** trong flight, `launchFlight` set `this.carrier = null`; nhánh tấn công trong movement loop đòi `this.carrier` nên `currentRun` không được gọi, non-target drift về anchor (tx/ty = ax/ay); nhánh phòng thủ cũng đòi carrier. Chỉ có **trạng thái run** (runKind/runDirX/runCapM) là đóng băng và tiếp tục sau khi flight resolve — người chơi KHÔNG tiếp tục chạy theo run trong lúc flight.

**Quyết định thiết kế không bị ảnh hưởng** (lý do không cài non-target curve-in — phơi mình ở vạch sau flight — vẫn đứng). **Sửa:** viết lại câu theo hành vi thật (drift về anchor trong flight; run state đóng băng và tiếp tục sau).

### N4 — T1 (dòng 260): cách dựng scenario chưa chỉ định; "seed đã kiểm chứng cho no-flag trên nền" không làm được kiểu paired-seed

**Bằng chứng:** chính §1.2 thừa nhận bỏ một lần rút RNG làm lệch stream mulberry32 — cùng seed sẽ KHÔNG tái hiện cùng tình huống qua hai build. So sánh cặp (cùng seed, cùng tình huống, cờ trên code sửa vs không cờ trên nền) là không thể. Nháp không chỉ định cách dựng scenario hay cách tìm seed.

**Sửa:** chỉ định T1 dạng counter — (a) check tĩnh: không còn `rng.chance` trong điều kiện cờ (grep được); (b) trên code sửa, chạy các seed và assert `offsideSituationCount == số cờ việt vị` từng seed (cổng §1.5, ở mức suite); (c) trên bản scratch nền có thêm counter, assert situations > flags (ghi lại proxy). Cổng §1.5 đã gánh phần kiểm chứng; T1 như hiện tại thì thiếu đặc tả.

### N5 — §2.2 (dòng 126–129): metric "khoảng cách" của `spaceAwareFlank` chưa định nghĩa chính xác

"clearance[dy] = khoảng cách tới đối thủ gần nhất trong dải" — Euclidean? lateral (|oy − py|)? dọc tia? Implementer phải tự chọn, và lựa chọn thay đổi hành vi ở ca biên (hậu vệ 9m phía trước theo dọc vs 9m theo ngang). **Sửa:** định nghĩa chính xác (ví dụ: khoảng lateral |oy − py| tới đối thủ gần nhất trong dải, hoặc Euclidean — ghi rõ cái nào) và neo vào các ca của T2.

### N6 — §1.3: định nghĩa counter `offsideSituationCount` mơ hồ về exemption

"tăng khi điều kiện hình học đúng (trước emit cờ)" — điều kiện cờ có 4 liên từ: zone (attackFrame > 55), line (attackFrame > secondLast), exemption (!offsideExemptDelivery), RNG (đã bỏ). Sau §1, cờ nổ khi zone ∧ line ∧ không-exempt. Nếu "điều kiện hình học" bị đọc là zone ∧ line, counter đếm thừa các đường chuyền restart được miễn → situations > flags → cổng §1.5 (situations == flags, từng chữ số) fail trên code đúng.

**Sửa:** ghi rõ counter tăng đúng khi toàn bộ điều kiện cờ sau §1 thỏa (hình học + không-exempt) — tức là tăng bên trong khối if của cờ, ngay trước emit.

### N7 — §0 (dòng 49): "cửa sổ phơi mình của LINE_DROP" (0,32m trong-tick) mô tả sai phạm vi của LINE_DROP

0,32m là độ dịch chuyển tối đa trong MỘT tick (pace-20 sprint 9,45/30 = 0,315m) giữa backstop (tường đầu tick) và decide (vạch sau movement) trong cùng tick. Nhưng cờ LINE_DROP trải từ lúc issue tới lúc kick (tới 90 tick) — vạch có thể lùi nhiều hơn 0,32m trong một cửa sổ decide. Cửa sổ trong-tick là một phơi mình khác, nhỏ hơn nhiều.

**Sửa:** viết lại để phân biệt cửa sổ trong-tick với lớp LINE_DROP issue→kick. Nhỏ — phép suy DELAY_M dựa trên dữ liệu crossings, không dựa trên số 0,32m này.

### N8 — §6: "T5 viết lại cho cả hai ngưỡng" mơ hồ (trường hợp Part 0)

Nếu AMEND-D §2a không hạ cánh và L6 hấp thụ thành Part 0, câu "gate đi thẳng từ pre-AMEND-D tới DELAY_M, với M_GATE là bước trung gian trong cùng một lần sửa; test T5 viết lại cho cả hai ngưỡng" không nói rõ "cả hai ngưỡng" là gì (M_GATE và DELAY_M làm hai ngưỡng trong một gate? hay hai ca test?). Đây là nhánh dự phòng, không phải đường chính — nhưng cần một dòng làm rõ trước khi implement nếu nhánh này kích hoạt.

---

## 4. Kết luận

**Verdict: FAIL.** Hai finding chặn:

- **B1** — cổng theo lớp (JN ≤ 2, LD ≤ 2, RS ≤ 5) neo trên số cờ mẫu 25% trong khi đo trên số tình huống 100%; thiếu phép chuyển đổi ×4, chưa chờ D1, và D2 (≤ 13) không khớp tổng các lớp vì JB/AB (~16 tình huống kỳ vọng) không có cổng và không có phân tích giảm.
- **B2** — hai dòng bảng (§2.5 dòng 161, §3.5 dòng 231) chỉ sai vị trí áp `spaceAwareFlank` (movement loop ~1185, nơi không có đối tượng gate); vị trí đúng là `currentRun`, nhánh Attack, sau gate, trước `issue()` — như chính §2.2 đã nói.

Tám finding không chặn (N1–N8) cần sửa cùng vòng fixer: đếm cờ sâu (14, không phải 15); guard nhận bóng chết + lệch phạm vi Progress + vòng đời field của return leg; câu non-target trong flight sai về chuyển động; T1 thiếu cách dựng scenario; metric clearance của spaceAwareFlank chưa định nghĩa; counter mơ hồ về exemption; mô tả cửa sổ LINE_DROP; câu Part 0 mơ hồ.

**Không sửa nháp, không sửa code, không tuyên bố Done/green.** Sau khi fixer sửa B1+B2+N1–N8, cần **re-QC vòng 2** (tập trung vào các điểm đã sửa; không cần duyệt lại toàn bộ nếu vòng 2 xác nhận phần còn lại không đổi).
