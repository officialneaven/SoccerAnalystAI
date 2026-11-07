# BẢN NHÁP — Sửa tầng vận tốc L5: nhất quán vận tốc + tường line ở mức từng bước (AMEND-B, DRAFT, chưa phải thiết kế chốt)

- **Trạng thái bản nháp:** DRAFT — toàn bộ là ĐỀ XUẤT chờ re-QC độc lập. **Chưa có phần nào đã chốt** — ba chỉ ra lệnh soạn nháp (2026-11-06), chưa chốt cơ chế nào.
- **Căn cứ:** DIAG-L4B (3 phép đo mới sau L4) + DIAG-L4 + AMEND-A đã qua re-QC PASS vòng 2 (qc-amend-A-2.md) + thiết kế gốc `design-offball-runs.md` + charter vòng lặp LOOP.md.
- **Phạm vi bản nháp:** chỉ sửa (1) nhất quán vận tốc giữa lập kế hoạch và thi hành, (2) bảo vệ line ở mức từng bước, (3) ghi nhận shouldClear/clearance là hạ nguồn (không sửa rule). Mọi thứ khác giữ nguyên.
- **Engine hiện tại:** đã revert về pre-L4, suite 101/101 xanh. Khung run (v1b/L4) không còn trong engine live — điểm xuất phát triển khai của L5 là: áp lại khung run từ snapshot L4 (`cycles/cycle-offball-l4-2026-11-04/backups-l4/`, gồm `attackRunGate` + taper Part 2 AMEND-A) rồi áp các cơ chế của bản nháp này lên trên. Bản nháp này không sửa engine live, không sửa thiết kế gốc.
- **Quy ước trung thực trong file này:** số đã đo ghi kèm nguồn (DIAG-L4 / DIAG-L4B / code); số đề xuất ghi **PROVISIONAL** + lý do chọn + cách đo kiểm chứng. Hằng số mới nào chưa có bằng chứng thì ghi PROVISIONAL, không ghi như số thật.

## 0. Gốc chung đã đo (dùng đúng số DIAG-L4B, không bịa thêm)

Engine **lập kế hoạch cho sprinter nhưng thi hành như jogger**: vận tốc sprint lúc kick/decide được dùng để chiếu tương lai (lead point, gate cap), nhưng hành vi thực thi gần line / trong flight chỉ chạy ở jog (~4,3–4,8 m/s) và không có bảo vệ ở mức từng bước.

Ba biểu hiện đã đo (seeds 42/1/2, fixture MU–Arsenal, 5400s):

| Biểu hiện | Số đo | Nguồn |
|---|---|---|
| M1: gate cấp cap = dIssue (trung vị **0,08m**) nhưng 1 bước di chuyển 0,14–0,39m → vượt line trong 0–2 tick sau issue | E1_CAP_OVERSHOOT **49/69 cờ Attack (71%)**; C1 retreat chậm 10 (14,5%); continuation A = **0** (số v1 A=30 là artefact series-min, không được trích dẫn) | DIAG-L4B §1 |
| M3: lead chiếu vận tốc sprint (7–8,6 m/s) nhưng receiver trong flight chỉ jog; sprint **0 tick** trong flight | NOT_REACHED 103/90/79 (272 ca): cần hơn jog **259/272 (95,2%)**; đối chứng: **0/1.931** lần nhận thành công cần hơn jog; UNREACHABLE_AT_JOG 166 (61%), UNREACHABLE_EVEN_SPRINT 93 (34,2%), UNKNOWN 13 (4,8%) | DIAG-L4B §3 |
| M2 (hạ nguồn): runner kéo target tốt nhất ra xa phía trên → passDist dài → passProb shaky → clearance tăng | shouldClear **21 → 182 (8,7×)**; passProb shaky 6,5× (chuyền shaky dài trung bình 61,3m vs 49,4m PRE — do passDist, KHÔNG phải áp lực: targetPressure của chuyền shaky thấp hơn chuyền không shaky); quyết định hậu vệ sân nhà ×1,98 (DC evals 278→400); pressing GIẢM (84,8%→64,7%) | DIAG-L4B §2 |

Điểm mấu chốt về cơ chế (đối chiếu code, xem §1.0 và §2.0): lỗi không nằm ở flight branch (đúng 100%: 2.798 flight, offLead 0 tick) và không nằm ở rule shouldClear (giống hệt nhau ở cả 2 build). Lỗi nằm ở **hai chỗ nối**: (a) `assignEffort` ghim receiver trong flight ở jog, bất chấp run của họ được cấp tốc độ sprint; (b) gate ở mức issue cấp khoảng cách chạy, nhưng `movePlayer` dịch chuyển theo từng bước đầy đủ — không có gì chặn vị trí vượt line trong một bước.

---

## Phần 1 — Nhất quán vận tốc (sửa M3: lead chiếu bằng vận tốc sẽ thi hành)

### 1.0. Điểm lệch chính xác trong code (đối chiếu, không suy đoán)

- **Lúc kick (decide):** `computeLeadPoint(c.x, c.y, m.x, m.y, m.vx, m.vy)` (`sim.ts`, vòng chọn mục tiêu) dùng vận tốc HIỆN TẠI của receiver — vận tốc suy từ displacement tick trước (`movePlayer`: `vx = dx × ticksPerSecond`). Receiver đang trên run sprint có `vx,vy` ≈ vận tốc sprint (7,7–9,45 m/s ở pace 15–20, nhân `energyFactor`).
- **Trong flight:** nhánh receiver trong `assignEffort` (live `sim.ts:701`, snapshot L4 `:857–860`) gán cứng `p.effort = "jog"; continue;` — lệnh `continue` này **bỏ qua luôn** nhánh fallthrough gán `p.effort = p.runSpeed` (snapshot L4 `:876`, khung v1b). Run được cấp tốc độ sprint (M1 Attack: through-line + lane trống + pace ≥14; M2: through-line + lane trống) nhưng trong flight receiver chỉ jog. Đó là lý do DIAG-L4B đo được sprint 0 tick trong flight.
- **Tốc độ theo `movePlayer` (`sim.ts:502–517`):** `speed = (0,073 + pace/20 × 0,102) × energyFactor × effortMult`, `effortMult` sprint 1,8 / jog 1,0 / walk 0,45; displacement giới hạn bởi VECTOR (không phải từng trục). Ở năng lượng đầy đủ: jog pace-15 ≈ 4,5 m/s (≈ 0,15 m/tick), jog pace-20 ≈ 5,25 m/s (≈ 0,18 m/tick), sprint pace-15 ≈ 8,1 m/s, sprint pace-20 ≈ 9,45 m/s (≈ 0,32 m/tick). `energyFactor = 0,55 + 0,45 × energy/100` (chấn thương ×0,5).
- **Drain (không đổi, `movePlayer`):** sprint −0,0022 / jog −0,0008 / walk +0,0001 mỗi tick, nhân `staminaScale = 1,6 − stamina/20`, GK ×0,1; halftime +12. Không có hằng số drain mới trong bản nháp này.

### 1.1. Quy tắc (a): effort trong flight đi theo tốc độ của run

Thay nhánh ghim-jog cứng trong `assignEffort` bằng luật sau (áp cho flight kind `"pass"`, target là receiver):

```
if (flight?.kind === "pass" && flight.targetPlayer === p) {
  if (p.runKind !== null && p.runPossSide === possession && p.runCarrier === carrier)
    p.effort = p.runSpeed;   // run đã cấp sprint thì sprint trong flight, cấp jog thì jog
  else
    p.effort = "jog";        // không có run sống: giữ floor jog của Vong-04, không rơi về walk
  continue;
}
```

- **HIỆU CHỈNH LÚC TRIỂN KHAI (2026-11-06, L5): điều kiện `p.runCarrier === carrier` trong khối code trên là CHẾT — `launchFlight` đặt `this.carrier = null` trong mọi tick flight, nên điều kiện chữ nháp không bao giờ thỏa và quy tắc (a) thành dead code (A/B sẽ vẫn đo sprint 0 tick trong flight). Code triển khai dùng `p.runCarrier === flight.passer` thay thế: passer là carrier lúc kick, đúng đối tượng mà runCarrier được issue lần cuối (vòng movement re-issue run mỗi tick khi còn carrier; `currentRun` trả null khi không có carrier nên trạng thái run đóng băng ở thời điểm kick). Cùng ý đồ, sửa cơ chế. Chi tiết + bằng chứng trong `IMPLEMENT-L5.md`.**
- **Giữ nguyên:** floor jog Vong-04 cho receiver không có run sống (không bao giờ rơi về walk trong flight); các nhánh sprint khác (GK đuổi shot, loose-ball <15m, restart taker, corner zone, carrier thoáng, presser <10m) không đổi thứ tự — nhánh flight receiver vẫn đứng sau chúng như hiện tại.
- **Chi phí năng lượng (tính từ luật drain hiện có, không phải số đo):** sprint tốn hơn jog 0,0014/tick (trước `staminaScale`). Một flight ~30–60 tick → thêm ~0,04–0,08 điểm năng lượng mỗi flight; cả trận ~30 flight sprint (ƯỚC TÍNH chưa đo — sửa N7: con số ~30 flight/trận không được đo ở đâu; báo cáo năng lượng cuối trận ở A/B sẽ kiểm chứng) → thêm ≲ 2–3 điểm năng lượng. Nhỏ so với pool 100 và so với calibration hiện tại (năng lượng cuối trận trung bình ~61,7). Không thêm hằng số drain; A/B phải báo năng lượng cuối trận trung bình để kiểm chứng (xem §5, chỉ số xem).
- **Tương tác với `receiverReadiness` (`pass.ts`):** receiver tới nơi ở tốc độ sprint bị phạt control nhẹ theo luật sẵn có (`1,0 − lateral×0,01 − max(0, speed−5)×0,005`, floor 0,95) — tới ở 8 m/s ≈ readiness 0,985 (−1,5%). Đây là trade-off có sẵn (sprint để tới kịp vs control lúc tới), KHÔNG đổi `receiverReadiness`. Nếu A/B cho thấy CONTROL_LOST tăng theo sprint, đó là tín hiệu để vòng sau xem, không phải để sửa trong vòng này.
- **Phân biệt bắt buộc (sửa B1): `vKick` ≠ `runSpeed`.** DIAG-L4B đo `vKick` — vận tốc (effort) tại tick kick — lớn hơn `vJog` ở 272/272 ca NOT_REACHED. Đó là EFFORT tại tick kick, KHÔNG phải `runSpeed` (tốc độ gán cho run) mà quy tắc (a) khóa vào. Hai đại lượng khác nhau; dữ liệu thô `diag-l4b-raw.json` KHÔNG có trường `runSpeed` nên phân phối runSpeed lúc kick chưa đo được — không được đồng nhất hai đại lượng. Ngoài ra, nhánh loose-ball (<15m) và nhánh corner-zone trong `assignEffort` đều đứng TRƯỚC nhánh flight-receiver và đều có thể gán sprint cho receiver cùng đội — hai nguồn sprint-effort khác chưa loại trừ trong số đo. Vì vậy quy tắc (a) KHÔNG được tuyên bố là đã bao phủ toàn bộ quần thể NOT_REACHED.
- **Phương án đã xét và KHÔNG chọn trong vòng này — sprint theo vNeed:** sprint trong flight khi `vNeed > vJog` (vNeed tính từ lead còn lại) thay vì theo `runSpeed`. Lý do không chọn: quy tắc (a) theo runSpeed là đại lượng thiết kế dùng, và thêm một phép tính mỗi tick vào đường nóng có nguy cơ dao động sprint/jog giữa flight. Ghi lại làm **lever có điều kiện**: A/B phải báo NOT_REACHED phân theo `runSpeed` lúc kick (sprint-run vs jog-run — xem cổng cứng §5.3); nếu phần dư NOT_REACHED tập trung ở jog-run receivers thì lever sprint-theo-vNeed trở thành **BẮT BUỘC vòng sau**, không phải tùy chọn.

### 1.2. Quy tắc (b): lead chiếu bằng vận tốc sẽ thi hành, với travelTime tự nhất quán

Hai lỗi con trong `computeLeadPoint` hiện tại (`pass.ts:39`): (i) chiếu bằng vận tốc HIỆN TẠI (`vx,vy` lúc kick) thay vì vận tốc sẽ thi hành trong flight; (ii) `travelTime = dist(carrier, receiver)/20` nhưng bóng thực tế bay tới lead point trong `dist(carrier, lead)/20` — receiver chạy VỀ PHÍA carrier thì lead nằm gần carrier hơn chính receiver, bóng tới nhanh hơn cả travelTime giả định (cơ chế con của UNREACHABLE_EVEN_SPRINT, DIAG-L4B §3.3: ví dụ Šeško tick 900 cần 12,66 m/s).

**(b1) Vận tốc chiếu = vận tốc thi hành.** `computeLeadPoint` nhận thêm tham số tùy chọn `execSpeedMS` (m/s, scalar). Vận tốc chiếu = hướng của vận tốc hiện tại (`vx,vy` chuẩn hóa) × `execSpeedMS`; nếu `|v| ≈ 0` thì dùng hướng run (`runDirX`/`runDirY` — sửa N6: receiver vừa được issue run nhưng chưa kịp di chuyển có `|v|≈0` trong khi quy tắc (a) sẽ cho họ sprint trong flight theo hướng run; chiếu bằng hướng run giữ lead nhất quán với effort sẽ thi hành). Chỉ khi không có run sống và `|v| ≈ 0` thì vận tốc chiếu giữ 0 (hành vi cũ giữ nguyên). `execSpeedMS` được tính lúc kick từ trạng thái run của receiver: runSpeed sprint → `sprintSpeedMS(pace, energy, injured)`; runSpeed jog → `jogSpeedMS(...)`; không có run sống → tốc độ jog (floor Vong-04). Hai hàm helper là pure function, đặt cạnh `computeLeadPoint` trong `pass.ts`, dùng ĐÚNG công thức `movePlayer` (`(0,073 + pace/20 × 0,102) × (0,55 + 0,45 × energy/100) × (injured ? 0,5 : 1) × effortMult`) — unit test phải kiểm chứng helper cho cùng tốc độ với `movePlayer` trên cùng input (xem §6). Khi `execSpeedMS` không được truyền (test pure cũ, caller khác), hành vi cũ giữ nguyên (chiếu bằng `vx,vy`).

**(b2) TravelTime lặp tới điểm cố định.** Sau khi có vận tốc chiếu, cặp (lead, travelTime) được lặp: `t₀ = dist(carrier, receiver)/20`; `leadₙ₊₁ = pos + v_chiếu × tₙ` (với taper biên AMEND-A áp trong mỗi lần lặp, xem §1.3); `tₙ₊₁ = dist(carrier, leadₙ₊₁)/20`; dừng khi `|leadₙ₊₁ − leadₙ| < 0,1m` hoặc tối đa **8 lần lặp** (PROVISIONAL — hằng số số học, không phải luật bóng đá; xem §1.3 về lý do hội tụ; cap 4 không đạt tiêu chí 0,1m trên ví dụ toward-carrier: |Δlead| = 3,33m → 1,44m → 0,63m sau 4 lần, trường hợp xấu cần ~8 lần — sửa N1). Dùng giá trị cuối nếu chưa hội tụ. Ánh xạ là co vì `|v_exec|/20 ≤ 0,47` (sprint tối đa 9,45 m/s), nên mỗi lần lặp giảm sai số còn ~một nửa. Kiểm chứng bằng unit test tự nhất quán: lead cuối phải thỏa `|lead − pos| / v_exec ≈ dist(carrier, lead)/20` trong sai số **0,1s** (sửa N1: hai vế đều là giây — bản trước ghi 0,1m là lẫn đơn vị) (xem §6).

**(b3) Trường hợp receiver chạy về phía carrier** được xử lý bởi chính vòng lặp (b2): lead nằm giữa carrier và receiver → `t` rút ngắn → lead rút về gần receiver hơn — không cần nhánh riêng. Unit test phải bao ca này (receiver chạy về carrier, lead tự nhất quán và tới được ở sprint).

### 1.3. Tương tác với taper biên AMEND-A Part 2 (giữ nguyên, không đề xuất lại)

- Taper biên (AMEND-A §2.2, đã qua re-QC PASS) được GIỮ NGUYÊN làm thành phần: lead-oob 56/65/59 (L3) → 0/0/0 (L4), và taper đứng một mình bằng PRE từng chữ số (DIAG-L4 Q3). Cách đọc full-stop (dừng hẳn tại biên đầu tiên, không trượt dọc biên) mà IMPLEMENT-L4 đã chọn được giữ (đã khóa bằng unit test ở L4).
- Thứ tự compose trong `computeLeadPoint`: mỗi lần lặp (b2), vận tốc chiếu được taper về 0 tại điểm cắt biên TRƯỚC KHI nhân với travelTime (taper nằm BÊN TRONG hàm, không clamp output sau khi tính lead — yêu cầu N5 của QC AMEND-A, giữ nguyên).
- Không thay đổi: flight target = lead point (một nguồn duy nhất); event lead = cùng lead point đó; discount −0,15 cho lead ngoài sân trong scoring giữ nguyên (lead sau taper hầu như không còn ngoài sân; discount còn lại chỉ bắt các ca lead ngoài sân do hướng khác).

### 1.4. Quy tắc (c): lead không tới được ngay cả ở sprint thì bị discount ở tầng chọn mục tiêu

Ngay cả sau (a)+(b), vẫn có lead không tới được về mặt vật lý: `vNeed > vSprint` (lớp UNREACHABLE_EVEN_SPRINT: vNeed 12–13,5 m/s vs sprint 7,7–8,6; 93/272 ca). Những đường chuyền này không nên được chọn như thể chúng tới được.

- Trong vòng chọn mục tiêu của `decide()` (sau khi tính `mLead` bằng lead mới), tính cho mỗi ứng viên: `vNeed = (dist(receiver, lead) − CONTROL_RADIUS_M) / tFlight`, với `tFlight = dist(carrier, lead)/20` (thời gian bay thực tới lead, sau lặp (b2)); `vSprint = sprintSpeedMS(pace, energy, injured)` của receiver đó. Nếu `vNeed > vSprint` → trừ **D_reach = 0,50** vào score của ứng viên đó (PROVISIONAL — xem lý do chọn dưới). Nếu `vNeed ≤ vSprint` → không discount. Nếu `vNeed ≤ 0` (receiver đã trong bán kính control của lead) → không discount.
- **Discount, không forbid:** 0,50 được chọn vì thang điểm mục tiêu chỉ trải ~0,5 (ghi chú calibration Slice-2 trong `sim.ts`: −0,5 "effectively banned" lead ngoài sân vì score span chỉ ~0,5) — tức discount này đủ mạnh để lật lựa chọn trong trường hợp bình thường, nhưng ứng viên vẫn được chọn khi mọi lựa chọn đều tệ (tất cả đều bị discount thì tốt nhất trong số tệ vẫn thắng). Lý do chọn ghi rõ để re-QC khỏi đề xuất lại số khác mà không có căn cứ.
- **Vì sao ngưỡng là vSprint (khả năng tối đa), không phải v_exec (sẽ thi hành):** câu hỏi ở tầng chọn mục tiêu là "receiver CÓ THỂ tới được không", không phải "receiver SẼ chạy thế nào". Receiver trên run sprint đã có v_exec = sprint (quy tắc (a) cho họ sprint trong flight) nên hai ngưỡng trùng nhau với quần thể đo được. Trường hợp chưa đo — receiver trên run jog mà `vJog < vNeed ≤ vSprint` — được ghi nhận ở §1.1 (lever dự phòng), không xử lý trong vòng này.
- **Ghi trace:** A/B instrumentation đếm số lần discount (c) kích hoạt mỗi seed (diagnostic counter), không thêm field vào event (passTags hiện tại không mang score; không mở rộng contract file 66 trong vòng này).

### 1.5. Ba quy tắc ánh xạ đúng ba lớp đo được

| Lớp NOT_REACHED (DIAG-L4B §3.2) | Quy tắc sửa | Kỳ vọng |
|---|---|---|
| UNREACHABLE_AT_JOG 166 (61%): vNeed 4,4–8,2 vs jog 4,3–4,7; sprint đã tới | (a) flight effort theo runSpeed | Về ~0 NẾU phân phối runSpeed lúc kick xác nhận (xem cổng cứng §5.3); nếu phần dư tập trung ở jog-run receivers thì lever sprint-theo-vNeed trở thành BẮT BUỘC vòng sau |
| UNREACHABLE_EVEN_SPRINT 93 (34,2%): vNeed 12–13,5 vs sprint 7,7–8,6 | (c) discount 0,50 + (b2) travelTime tự nhất quán | Về ~0 lần được chọn (còn lại chỉ khi mọi lựa chọn đều tệ) |
| UNKNOWN 13 (4,8%): trượt 0,01–0,21m ngoài CONTROL_RADIUS 3,0m | (a)+(b) dịch chuyển đa số vào trong; không có cơ chế riêng | Phần dư báo trong A/B; KHÔNG đề xuất đổi CONTROL_RADIUS (hằng số calibration 2026-10-31, đổi nó là chỉnh đơn lẻ) |

---

## Phần 2 — Bảo vệ line ở mức từng bước (sửa M1: tường line)

### 2.0. Vì sao gate AMEND-A chưa đủ (đã đo, không suy đoán)

Gate AMEND-A (§1.2) cấp **khoảng cách chạy** tại issue (`runCapM = min(10, d)`), nhưng `movePlayer` dịch chuyển runner theo **từng bước đầy đủ** (~0,14–0,39m mỗi tick, đo DIAG-L4B §1.2; công thức `movePlayer` cho jog pace-15 ≈ 0,15 m/tick tới sprint pace-20 ≈ 0,32 m/tick ở năng lượng đầy đủ). Bước vượt qua cap thì runner đã qua line — cap là ngân sách khoảng cách, không phải giới hạn vị trí. Hậu quả đo được: 49/69 cờ Attack vượt line trong 0–2 tick sau issue; dIssue trung vị 0,08m (55/58 ≤ 0,30m). Gate đúng ở mức issue, thiếu ở mức từng bước.

### 2.1. Cơ chế: tường line (hai lớp kẹp, một cơ chế)

Áp trong movement loop, nhánh run (sau `currentRun`, tại điểm tính `[tx, ty] = runTarget(...)`), với `secondLast` của phía runner được tính MỘT lần mỗi tick cho mỗi phía trong `step()` (trước movement loop, cùng phép sort 11 attack coords như `decide()`; chi phí không đáng kể). Chỉ áp khi hướng run có thành phần tấn công dương (`dirX × attackDir > 0`).

**(i) Kẹp mục tiêu (lớp chính, mỗi tick):** tọa độ tấn công của mục tiêu di chuyển không được vượt line: phía home `tx = min(tx, secondLast)`; phía away `tx = max(tx, PITCH_LENGTH − secondLast)`. Runner tiến tới line theo từng bước rồi dừng đúng tại line (bước cuối bị cắt ngắn bởi mục tiêu) — không có bước nhảy, vận tốc `vx,vy` suy từ displacement thật nên lead chiếu tự động tôn trọng tường (xem §2.3).

**(ii) Kẹp vị trí (lớp backstop, mỗi tick, sau `movePlayer` — sửa B2, có cơ chế miễn flight/retreat):** nếu attackX của runner vẫn vượt line sau khi di chuyển (line tụt nhanh hơn runner — hậu vệ sprint về 0,27–0,32 m/tick trong khi runner jog 0,15 m/tick), đặt `attackX = secondLast` (giữ nguyên y), rồi tính lại `vx,vy` từ displacement đã kẹp (`vx = dx_kẹp × ticksPerSecond`). Mức sửa bị chặn bởi chính chuyển động của line trong tick đó (≤ ~0,4m) — đọc như runner check run tại line, không phải teleport. Lớp này chỉ kích hoạt khi lớp (i) không đủ; A/B phải đếm số lần nó kích hoạt (diagnostic: kích hoạt liên tục = lớp (i) thiếu — xem §5). **Cơ chế miễn (bắt buộc, không chỉ ghi chú):** backstop chỉ áp khi CẢ BA điều kiện sau thỏa — (1) nhánh flight KHÔNG chạy cho cầu thủ này trong tick đó: ghi cờ per-player (ví dụ `flightFired`) khi nhánh flight ghi đè `tx,ty` cho cầu thủ đó, backstop bỏ qua mọi cầu thủ có cờ; (2) hướng run KHÔNG phải retreat: kiểm tra hướng run hiện tại — thành phần tấn công của hướng run ≤ 0 (retreat `[-dir, 0]`) thì bỏ qua backstop; (3) CHÍNH nhánh run quyết định chuyển động của cầu thủ này trong tick đó (sửa N12): ghi cờ per-player (ví dụ `runDecided`) khi nhánh run gán `tx,ty`, các override cao hơn khác — restart, corner, wall, loose-ball — clear cờ này khi chúng ghi đè mục tiêu; backstop bỏ qua mọi cầu thủ không có cờ. Không có cờ `flightFired` và không kiểm tra hướng thì backstop sẽ snap cả receiver through-ball hợp pháp đang vượt line trong flight lẫn runner đang retreat — mâu thuẫn trực tiếp với miễn flight/retreat và cổng cứng through-ball > 0. Test §6.2 bắt cả hai ca miễn này.

**Phòng thủ:** nếu số đối thủ < 2 (không bao giờ xảy ra ở 11v11; `secondLastAttackX` trả 0 khi đó), bỏ qua tường tick đó — không bao giờ kẹp runner về vạch 0.

### 2.2. Phạm vi — QUYẾT RÕ: tường áp cho mọi role có hướng tấn công dương (kể cả Progress)

**Quyết (đề xuất, chờ re-QC):** tường áp cho **mọi run M1 (Attack / Progress / BuildUp) và mọi run M2** mà hướng run có thành phần tấn công dương. Không có ngoại lệ theo role.

- **Progress — ÁP, với lý do đo được:** Progress = 44/114 cờ (38,6%, DIAG-L4 Q1) — nhóm lớn thứ hai; một Progress runner gần line tăng tối đa ~7,07m attackX mỗi run (cap 10m × cos45°) và vượt line qua nhiều run liên tiếp (quan sát QC AMEND-A vòng 2). Tường là tính chất của HƯỚNG, không phải của role — áp cho Progress không tốn cơ chế mới (cùng code path, cùng secondLast).
- **BuildUp — ÁP, cùng lý do:** 1/114 cờ — nhỏ nhưng cùng họ lỗi; quy tắc theo hướng thì không có lý do gì để carve-out. Tính nhất quán của luật quan trọng hơn việc tiết kiệm một nhánh.
- **Bài học từ AMEND-A (ghi rõ):** lỗ hổng Progress trong AMEND-A đến từ việc gate được định nghĩa theo role (chỉ Attack). AMEND-B đóng lỗ đó bằng cách định nghĩa bảo vệ theo hướng. Re-QC cần soát riêng điểm này: có role nào mà tường theo hướng gây hại không (xem §2.3 về through-ball).
- **Không áp:** GK + hàng hậu vệ (không có run — tường N/A); cầu thủ đối phương (chuyển động của họ là mark/jockey, không phải run); mọi override cao hơn (restart, corner, wall, flight — xem §2.3).

### 2.3. Tương tác (ghi rõ từng cái — QC AMEND-A từng bắt thiếu interaction)

- **Gate issue-time AMEND-A (§1.2) GIỮ NGUYÊN — phân công rõ ràng:** gate là **lái** (cap kết thúc run tại line → lần issue sau chuyển sang lateral/retreat); tường là **bảo đảm** (không vị trí nào vượt line, kể cả bước lẻ và line tụt giữa run). Không có tường thì gate thiếu ở mức bước; không có gate thì runner mài vào tường (xem điểm đứng yên dưới đây). Cả hai đều cần.
- **Đứng yên tại line — KHÔNG tái tạo bẫy stand (lý do từng trường hợp):**
  - Attack hướng thuần `[dir, 0]`: tại line (d = 0 lúc issue) thì luật lateral AMEND-A §1.2 đã chuyển hướng thành `[0, flank]` jog — runner chạy dọc line, displacement > 0. Tường không bao giờ giữ Attack đứng yên vì lateral đã thay hướng trước khi tường cần kẹp.
  - Progress hướng chéo `norm(dir, flank)`: khi x bị kẹp, thành phần y vẫn dịch chuyển (~0,11m/tick) — runner trượt dọc line, displacement > 0. Khi line dâng (d > 0 trở lại), goalward được cấp lại.
  - BuildUp/M2 — rủi ro dư có giới hạn (sửa N3, ghi nhận thay vì ngụ ý cơ chế tự ngăn): BuildUp (cap 10m, không gate) và M2 (cap 3m) với hướng gần thuần-x có thể đứng tại line tới ~66 tick / ~20 tick — lập luận "lateral/diagonal đã thay hướng ở lần issue sau" KHÔNG áp cho run thuần-x, vì hướng thuần-x không có thành phần y để dịch chuyển dọc line. Cơ chế không tự ngăn trường hợp này; cổng stand §7 (§5.1) là kiểm chứng — A/B phải báo stand% và nếu stand% vỡ thì đây là nghi phạm đầu tiên.
  - Bước bị kẹp cuối cùng vẫn dịch chuyển một phần (> 0, trừ trường hợp đã đứng đúng tại line — khi đó lateral/diagonal đã thay hướng ở lần issue sau). A/B vẫn phải báo stand% (§7) để kiểm chứng — tường không được miễn khỏi cổng stand.
- **Retreat (AMEND-A §1.2) GIỮ NGUYÊN, cho đúng một trường hợp:** receiver vượt line HỢP PHÁP trong flight (onside lúc chuyền, vượt sau chuyền nhờ lead) rồi kết thúc flight ở sau line — lần issue sau cho retreat `[-dir, 0]` jog về line. Tường KHÔNG áp cho retreat (hướng ra khỏi line; áp tường vào retreat sẽ snap runner về line ngay lập tức — **cấm rõ**). Với tường, retreat trở nên hiếm (chỉ còn ca hậu-flight); lớp C2 (retreat xong line tụt thêm, 1/69) giảm mạnh vì tường kẹp lại mỗi tick — nhưng không biến mất hẳn: `secondLast` tính một lần mỗi tick trước loop, hậu vệ di chuyển sau runner trong cùng tick nên ca kiểu C2 vẫn có thể xảy ra; phần dư ghi trong A/B.
- **Lateral tại line:** tường là no-op với lateral (attackX không đổi) — không tương tác.
- **Through-ball — SỐNG, với bảo đảm cơ chế (không chỉ lời hứa — sửa B2, thứ tự đúng code):** thứ tự đúng trong movement loop (live `sim.ts:1060–1063`, snapshot L4 `:1238`): nhánh run tính `tx,ty` TRƯỚC (kẹp mục tiêu của tường áp ở đây), nhánh flight GHI ĐÈ `tx,ty` = lead point SAU đó, rồi MỘT lệnh `movePlayer(p, tx, ty)` chung (`sim.ts:1182`). Tường KHÔNG BAO GIỜ chạm tới chuyển động trong flight — không phải vì flight đặt trước, mà vì flight ghi đè SAU kẹp: lớp (i) kẹp mục tiêu của run, lead point của flight không qua lớp (i). Người triển khai làm theo mô hình cũ (flight đặt trước, độc lập) có thể đặt kẹp SAU nhánh flight — kẹp luôn lead point — và giết through-ball; thứ tự đúng được ghi ở đây để cấm điều đó. Offside xét vị trí receiver TẠI THỜI ĐIỂM CHUYỀN (`sim.ts:1773–1779`), không xét lead — runner onside lúc chuyền rồi vượt line TRONG flight nhờ lead là hợp pháp và là chính through-ball. Test §6 bắt điều này (through-ball completions > 0; receiver trong flight vượt line KHÔNG bị kẹp).
- **Continuation không re-gate (AMEND-A): GIỮ NGUYÊN.** Tường bao đúng khoảng trống continuation để lại: line tụt giữa run thì mục tiêu bị kẹp lại mỗi tick (runner đi ngược về line mới ở tốc độ run, không snap); vị trí kẹp backstop chặn phần dư. Cửa sổ phơi nhiễm còn lại: vài tick đi ngược về line (so với "tới lần issue sau", tối đa 90 tick, trước đây) — A/B phải đo số situation việt vị còn lại theo role để xác nhận (xem §5).
- **reflectAtEdge: KHÔNG ĐỔI.** Tường áp ở movement loop, HẠ NGUỒN của `reflectAtEdge` trong `issue()` — hướng có bị reflect lật cũng không đánh bại được tường (tường kẹp mục tiêu/vị trí mỗi tick bất kể hướng). Ghi chú "reflection corner" của IMPLEMENT-L4 (runner trong 2m biên dọc bị lật hướng chạy ngược gate): hậu quả được GIỚI HẠN bởi thứ tự này — tường không ngăn `reflectAtEdge` lật hướng run, chỉ chặn hậu quả (runner không vượt line dù hướng bị lật). Không được viết thành "đóng" — lật hướng vẫn xảy ra, chỉ không còn vượt line.
- **Vận tốc/lead:** `movePlayer` suy `vx,vy` từ displacement thật (đã kẹp) → runner bị kẹp tại line có vận tốc tấn công ≈ 0 → lead của họ không chiếu qua line. Tường compose tự động với lead, không cần sửa lead riêng cho tường.
- **Không làm:** tường không đổi offside check 25% (cấm chỉnh đơn lẻ — luật vòng lặp), không đổi through-ball gate (`off_the_ball ≥14`, `sim.ts:1813–1822`), không di chuyển hậu vệ, không áp cho set piece/restart (restart override đứng trên run).

### 2.4. Tường không thay thế đo lường

Tường bảo đảm vị trí, nhưng số situation việt vị còn lại (qua cửa sổ đi-ngược và ca hậu-flight) vẫn phải đo. §5 đặt cổng situation theo role cho A/B. Nếu A/B cho thấy situation còn lại tập trung ở một role, vòng sau phân rã tiếp — không nới tường trong cùng vòng.

---

## Phần 3 — shouldClear / clearance (M2): KHÔNG sửa rule, đo lại như hạ nguồn

- **Không đề xuất tweak trực tiếp nào cho `shouldClear` (`throwin.ts:24`):** rule giống hệt nhau ở cả 2 build (6 conjunct: hậu vệ + attackX < 37 + không phải restart taker + có đối thủ gần nhất + đối thủ < 4m + best passProb < 0,80); các ngưỡng là calibration slice-2 PROVISIONAL. Vụ nổ clearance là HẠ NGUỒN của runs (DIAG-L4B §2.5) — sửa gốc (§1, §2) rồi đo lại, không sửa rule hạ nguồn để che số.
- **Clearance là chỉ số hạ nguồn trong A/B:** báo clearance/trận và throw-in/trận (xem §5). Kỳ vọng DỰ ĐOÁN (không phải cổng cứng): (i) tỉ lệ best-pass shaky giảm — lead ngắn hơn/tới được hơn → passProb cao hơn (công thức passProb trừ `passDist/200`) → ít trigger shouldClear; (ii) số quyết định của hậu vệ sân nhà giảm — ít turnover NOT_REACHED hơn → ít bóng lỏng hậu vệ nhặt ở sân nhà. Cả hai đều là dự đoán cần đo, không phải bảo đảm.
- **Câu hỏi mở p12 (quyết định hậu vệ sân nhà tăng ×1,98, nguyên nhân chưa đo):** đo kèm TRONG A/B L5, không để vòng sau. Instrumentation của A/B phân loại mỗi lần đánh giá shouldClear theo nguồn sở hữu bóng: turnover-won (sự kiện trước đó là pass_failed — gồm cả fail mode NOT_REACHED — / interception của đối phương) vs restart (throw-in / việt vị / phạt) vs open-play regain khác. Ghi rõ mapping (sửa N8): NOT_REACHED là fail mode của event `pass_failed`, KHÔNG phải loại event riêng — người triển khai map từ chuỗi detail của `pass_failed` (ví dụ detail chứa "receiver didn't reach landing"), không tìm event type `NOT_REACHED`. Nếu p12 vẫn cao sau fix thì nó thành câu hỏi của vòng sau, có số đo trong tay — không đoán trong vòng này.
- **Bất biến (ghi rõ để re-QC khỏi đề xuất):** không đụng `clearanceTarget` (20m lên + 5m qua touchline — by design clearance nào cũng định ra touchline, tỉ lệ ra ngoài ~1 là hành vi thiết kế, không phải lỗi); không đụng ngưỡng 0,80 / 4m / 37m.

---

## Phần 4 — Ràng buộc tư duy cầu thủ (luật ba chốt 2026-11-03, áp vào AMEND-B)

Luật: cầu thủ là chủ thể tư duy — mỗi quyết định mang lý do + bước tiếp theo nó chuẩn bị, phục vụ một lối chơi. Áp vào AMEND-B (metadata trace, không phải scoring mới — như AMEND-A §4):

- **Sprint trong flight (quy tắc §1.1):** intent = "chạy tới đón bóng" (run to meet the ball); next step = "first touch có hướng + pha tiếp theo (carry/chuyền tiếp)"; style phục vụ = lối chơi trực diện/triển khai nhanh khi run đã tạo lane. Khi receiver chuyển từ sprint trên run sang sprint trong flight, intent KHÔNG đổi (cùng intent, khác phase) — ghi tính liên tục này, không ghi thành hai intent rời nhau.
- **Lead mới (§1.2):** đây là mô hình của NGƯỜI CHUYỀN, không phải quyết định của receiver — intent của người chuyền = "chuyền tới điểm mà người nhận SẼ tới được, ở tốc độ họ SẼ chạy". Discount (c) là phán đoán của người chuyền: "không chuyền tới điểm không tới được" — intent đổi từ "chuyền tiến lên" sang "chọn mục tiêu khác an toàn hơn", với lý do ghi trong trace chẩn đoán (`vNeed > vSprint`, đếm số lần kích hoạt mỗi seed — xem §1.4).
- **Tường line (§2):** khi tường kẹp một runner (mọi role), intent = "giữ onside để pha tấn công còn sống" — cùng họ với intent lateral tại line của AMEND-A ("giữ line, chờ line dâng"). Khi line dâng và goalward được cấp lại, intent trở về intent run theo role. Áp luật trung thực của AMEND-A §4: tường là ràng buộc cơ chế bắt buộc — KHÔNG được ghi thành "tiền đạo chọn lối chơi kiểm soát"; intent metadata chỉ mô tả bước tiếp theo trong khuôn khổ ràng buộc.
- **Retreat hậu-flight:** intent = "khôi phục tư cách onside cho pha tiếp theo" (giữ nguyên AMEND-A §4); next step = "tới line rồi re-check goalward/lateral".
- **Style:** sprint trong flight không được suy thành style của đội từ một pha đơn lẻ — style lấy từ instructions của đội; sprint là hệ quả của run + lead, không phải lựa chọn style.
- **Cấm suy diễn tư duy từ hình học:** như AMEND-A §4 — một run bị tường kẹp không phải bằng chứng cầu thủ "chọn" giữ line; ý đồ ở tầng style chỉ được ghi khi có đủ dữ liệu (score/time/numbers).

---

## Phần 5 — Ngưỡng chấp nhận (§7 giữ nguyên + cổng chẩn đoán mới cho vòng này)

### 5.1. §7 GIỮ NGUYÊN toàn bộ (không nới, không siết)

stand ≤40,0% (từ 45,0%) · recvStatic ≤49,4% (từ 59,4%) · recvDisp median > 0 · goals 2,4±0,5 · shots 25,6±3 · save 68,8%±5pp · pass giảm ≤2pp (so với 77,2% đo 10 seed) · **offsides ≤4,5/trận** · 101 test cũ pass + test mới (xem §6).

### 5.2. Baseline để đối chiếu (3 seed 42/1/2, trừ khi ghi khác)

| Metric | PRE (3 seed) | L4 (3 seed) | Nguồn |
|---|---|---|---|
| Offsides (cờ/trận) | 7 / 4 / 5 | 39 / 41 / 34 | DIAG-L4B §0 |
| Throw-in / trận | 12 / 4 / 5 | 73 / 60 / 49 | DIAG-L4B §0 |
| Pass% | 0,756 / 0,793 / 0,777 | 0,681 / 0,681 / 0,710 | DIAG-L4B §0 |
| NOT_REACHED / trận | 0 / 1 / 0 | 103 / 90 / 79 | DIAG-L4B §0 |
| Clearance events / trận | 14 / 4 / 5 | 74 / 63 / 49 | DIAG-L4B §2.2 (gồm corner clears: PRE 2, L4 4) |
| shouldClear = true / trận | 12 / 4 / 5 | 73 / 60 / 49 | DIAG-L4B §2.2 |
| toGK attempts / trận | 1 / 1 / 2 | 0 / 0 / 0 | DIAG-L4 |
| Own-third GK recycle thành công / trận | 1 / 1 / 2 | 0 / 0 / 0 | DIAG-L4 |
| Offsides (10 seed, round-10) | 3,9/trận | — | LOOP.md |
| Pass% (10 seed, round-10) | 77,2% | — | LOOP.md |

### 5.3. Cổng chẩn đoán mới cho vòng này (cổng CỨNG, trừ khi ghi là chỉ số xem)

| Cổng | Giá trị | Loại | Lý do / cách đo |
|---|---|---|---|
| NOT_REACHED / trận | ≤ 10 (trung bình 3 seed A/B; áp cả đo 10 seed) | **CỨNG, PROVISIONAL** | Suy từ cơ chế: (a) xóa lớp AT_JOG (166) TRONG PHẠM VI phân phối runSpeed lúc kick xác nhận (xem cổng cứng breakdown runSpeed ở hàng dưới — `vKick > vJog` đã đo không đồng nhất với `runSpeed`, xem §1.1); (c)+(b2) xóa lớp EVEN_SPRINT (93); phần dư là near-miss + lựa chọn tệ bắt buộc. Nếu A/B cho 11–15 mà phần dư tập trung ở discount mềm thì KHÔNG nới lặng trong vòng — iterate hoặc revert theo luật vòng lặp |
| Throw-in / trận | trung bình trong [4, 12] VÀ không seed nào = 0 | **CỨNG** (giữ AMEND-A §2.3) | Guard chống over/under-correct đã qua re-QC |
| Offsides / trận | A/B 3 seed: một chữ số mỗi seed (định hướng); đo 10 seed: §7 ≤ 4,5 | **CỨNG** (§7 quyết ở 10 seed) | Tường bảo đảm vị trí; phần dư chỉ còn cửa sổ đi-ngược + hậu-flight |
| toGK + recycle (gộp) | ≥ 2 trên tổng 3 seed A/B | **TRIPWIRE (điều tra, KHÔNG dừng vòng), PROVISIONAL** | PRE gộp = 8, L4 gộp = 0 — floor 2 chỉ là tripwire vì Phần 3 (GK recycle) vẫn deferred và AMEND-B không đụng cơ chế GK nào: nếu tripwire trượt (gộp < 2) thì ĐIỀU TRA nguyên nhân trong A/B (có phải do L5 hay do GK recycle vẫn chết từ L3) và báo trong báo cáo A/B, KHÔNG dừng vòng, KHÔNG revert L5 vì riêng tripwire này; mục GK xếp hàng cho vòng sau |
| Clearance / trận | báo cáo, KHÔNG cổng cứng | Chỉ số xem | Kỳ vọng giảm theo §3; không có mục tiêu đã calibrate cho clearance |
| Through-ball completions | > 0 trên tổng 3 seed A/B + báo số vs PRE | **CỨNG (floor > 0)** + xem | Bắt "tường giết through-ball"; số vs PRE là xem (chưa có baseline đếm) |
| Kích hoạt kẹp vị trí (wall backstop) | báo cáo số lần / trận | Chỉ số xem | Kích hoạt liên tục = lớp kẹp mục tiêu thiếu |
| NOT_REACHED theo runSpeed lúc kick | báo cáo tách sprint-run / jog-run (A/B bắt buộc đo, xem §1.1) | **CỨNG** | Nếu phần dư NOT_REACHED tập trung ở jog-run receivers (quy tắc (a) không bao phủ vì runSpeed của họ là jog), lever sprint-theo-vNeed (§1.1) trở thành **BẮT BUỘC vòng sau**, không phải tùy chọn — vòng này không tự nới cổng NOT_REACHED ≤10 để che phần dư. **Không báo breakdown = cổng trượt, dừng vòng (sửa N11).** |
| p12 theo nguồn sở hữu | báo cáo tách turnover / restart / khác | Chỉ số xem | Trả lời câu hỏi mở §3 trong A/B |
| Năng lượng cuối trận trung bình | báo cáo; flag xem xét nếu < 40 | Chỉ số xem | Tham chiếu calibration: trung bình ~61,7, top-effort 34–42 |
| Sprint tick share | báo cáo | Chỉ số xem | Kiểm chứng sprint trong flight không làm vỡ phân phối effort |

### 5.4. Quy tắc đọc cổng 3 seed vs 10 seed (giữ AMEND-A §1.6)

Cổng §7 quyết định ở đo 10 seed (42,1–9). Trên A/B 3 seed, yêu cầu là **định hướng**: các cổng cứng 3 seed trong bảng trên phải đạt; nếu một cổng 3 seed trượt thì dừng (không chạy 10 seed) theo luật dừng của vòng lặp.

---

## Phần 6 — Test kèm (cho từng cơ chế, kể cả chống over-correct)

### 6.1. Unit (pure — `pass.ts`, `offball.ts`)

**Lead + vận tốc thi hành (§1.2):**
- Receiver sprint 8 m/s, `execSpeedMS` = 8 → lead = pos + 8m theo hướng vận tốc trong travelTime (không dùng vận tốc hiện tại nếu khác).
- Receiver có `vx,vy` sprint nhưng `execSpeedMS` = jog (~4,5 m/s) → lead chiếu bằng jog (trường hợp lệch đo được: lead ngắn hơn hẳn lead chiếu bằng sprint).
- Receiver đứng yên (`|v| ≈ 0`) → lead = vị trí hiện tại (hành vi cũ, không đổi).
- Helper `sprintSpeedMS`/`jogSpeedMS`: cùng input (pace, energy, injured) cho cùng tốc độ với công thức `movePlayer` (pace 15 → jog 4,5 / sprint 8,1 m/s ở năng lượng đầy đủ; pace 20 → 5,25 / 9,45; chấn thương ×0,5).
- **Tự nhất quán travelTime (§1.2 b2):** receiver chạy về phía carrier — lead cuối thỏa `|lead − pos| / v_exec ≈ dist(carrier, lead)/20` trong 0,1s (sửa N1: hai vế đều là giây); lặp hội tụ ≤ 8 lần trong 0,1m.
- **Taper + lặp compose (§1.3):** receiver sprint về touchline, quỹ đạo cắt biên trong travelTime → lead trong sân, tại/gần biên (không ngoài sân); receiver giữa sân, quỹ đạo không cắt biên → lead = công thức cũ (giữ test AMEND-A §2.3).
- **Reachability (§1.4):** `vNeed > vSprint` → discount 0,50; `vNeed ≤ vSprint` → không discount; `vNeed ≤ 0` → không discount; biên `vNeed == vSprint` → không discount (tới được).

**Tường line (§2.1, pure — hàm tường mới trong `offball.ts`):**
- Mục tiêu goalward vượt line → mục tiêu bị kẹp đúng tại line (phía home và phía away — mirror qua attack frame).
- Runner tại line + hướng goalward → mục tiêu tấn công = vị trí hiện tại (dịch chuyển tấn công 0); hướng lateral không bị kẹp.
- Hướng retreat / hướng có thành phần tấn công ≤ 0 → không kẹp (retreat về line không bị tường chặn).
- `secondLast` tính từ opponents đã filter (cùng hàm `secondLastAttackX` M2 dùng); < 2 đối thủ → bỏ qua (không kẹp về 0).

### 6.2. Sim-level (suite + A/B)

- **Suite:** 101 test cũ phải pass + test mới. **D4 regression giữ nguyên** (pass_failed lead trong sân trên mọi seed đo).
- **Quy tắc (a) — flight effort theo runSpeed (sửa N2, test sim-level trực tiếp):** dựng scenario flight + receiver có run sprint sống (`runSpeed` = sprint) rồi assert effort = sprint trong flight; scenario flight + receiver không có run sống rồi assert effort = jog (floor Vong-04). `assignEffort` là private nên test đi qua sim chạy scenario, không gọi trực tiếp.
- **Throw-in guard:** trung bình [4, 12], không seed nào = 0 (giữ AMEND-A §2.3).
- **Through-ball sống (chống over-correct):** số lần through-ball hoàn thành (`passThrough` counter / event typeLabel "through") > 0 trên tổng 3 seed A/B; báo số vs PRE (chưa có baseline đếm — A/B đo PRE trước rồi đối chiếu, không bịa floor từ trước).
- **Receiver tại line nhận được chuyền ngắn (chống over-correct):** chuyền ngắn tới receiver đang giữ line (d ≈ 0) thành công — bao bởi cổng NOT_REACHED (§5.3) + pass% (§7); nếu NOT_REACHED tập trung ở receiver tại line thì tường đang chặn sai chỗ (phân rã theo vị trí receiver lúc kick trong A/B).
- **Miễn flight / retreat của backstop (sửa B2, test sim-level trực tiếp):** receiver trong flight vượt line (through-ball hợp pháp) KHÔNG bị kẹp về line sau `movePlayer`; runner đang retreat (hướng `[-dir, 0]`) KHÔNG bị snap về line. Cả hai ca phải qua được trong scenario test — backstop chỉ kích hoạt khi không có cờ `flightFired` và hướng run có thành phần tấn công dương.
- **toGK tripwire (sửa N9):** toGK attempts + own-third recycle thành công gộp ≥ 2 trên tổng 3 seed A/B là TRIPWIRE trong script đo (điều tra, không dừng vòng, không phải unit test) — nếu trượt thì điều tra nguyên nhân trong A/B, không revert L5 vì riêng tripwire này.
- **Không đứng yên vì tường (chống over-correct):** cổng stand ≤40% (§7) là kiểm chứng — tường không được miễn khỏi cổng stand; A/B báo thêm stand% riêng cho nhóm runner ở line (nếu đo được với chi phí thấp).
- **Năng lượng:** báo năng lượng cuối trận trung bình + sprint tick share (chỉ số xem §5.3).

### 6.3. Đo A/B (thiết kế đo, không phải test)

- A/B cô lập theo cơ chế khi có thể: (i) chỉ-(a) flight effort; (ii) chỉ-(b)+(c) lead; (iii) chỉ-tường; (iv) full L5 — đo trên cùng 3 seed để quy lỗi cho đúng phần nếu cổng trượt (bài học L4: đo gộp không quy được lỗi). Nếu chi phí 4 build quá cao, tối thiểu đo full L5 + một build chỉ-tường (vì tường là cơ chế rủi ro nhất với through-ball).
- Instrumentation A/B bắt buộc: NOT_REACHED theo runSpeed lúc kick; situation việt vị theo role; số lần discount (c) kích hoạt; số lần kẹp vị trí kích hoạt; p12 theo nguồn sở hữu; through-ball completions; clearance theo shouldClear vs corner-cleared.
- Phương pháp xác minh như DIAG-L4/L4B: build instrumented phải tái tạo đúng số PRE từng chữ số trước khi tin số đo mới.

---

## Phần 7 — Ràng buộc KHÔNG đổi (ghi rõ để re-QC khỏi đề xuất lại)

- Công thức passProb (DIAG-L4B §2.1) — không đổi. Rule + ngưỡng `shouldClear` (37m / 4m / 0,80) — không đổi. `clearanceTarget` — không đổi.
- Kick base 0,94 (Stage C round 3, "LAST base step" — vượt 0,94 thì cap 0,96 bão hòa; luật vòng lặp cấm chỉnh đơn lẻ) — không đổi. `receiverReadiness` — không đổi. `CONTROL_RADIUS_M` 3,0 / `ARRIVAL_RADIUS_M` 2,0 — không đổi. Flight cap D2 (`max(90, dist/20×30×1,5)`) — không đổi.
- Offside check 25% (`attackFrame > 55 && > secondLast`, `sim.ts:1773–1779`) — không đổi (catch là tỉ lệ mistiming, không phải detection). Through-ball gate (`off_the_ball ≥14`, `sim.ts:1813–1822`) — không đổi. D3 (ban final-third + `gkTargetPenalty`) — không đổi. Card/foul, shot/save, GK subsystem — không đổi.
- M3 shift tiền vệ 25%/cap 6m (vòng 08) — không đổi; tiền đạo KHÔNG shift (bài học vòng 09) — giữ nguyên. M4 walk là ngoại lệ — không đổi. Nhịp `decide()` 90 tick — không đổi (không thêm nhịp mới). Drain table — không đổi.
- `decide()` vẫn chọn mục tiêu tốt nhất (discount là trừ điểm, không phải cấm chọn) — carrier không bao giờ bị kẹt vì "không còn mục tiêu".

---

## Phụ lục — § thiết kế cũ / AMEND-A bị thay, giữ, hay thêm

| § nguồn | Thay đổi trong AMEND-B |
|---|---|
| Thiết kế gốc §4 M1 (run vector, sprint chỉ xuyên tuyến + lane trống + pace ≥14) | **THÊM:** tốc độ run được thi hành cả trong flight (§1.1 — runSpeed không còn bị nhánh flight ghim-jog ghi đè); sprint vẫn theo đúng 3 điều kiện cũ lúc cấp run |
| Thiết kế gốc §4 M1 (run cap 10m, §6 PROVISIONAL) | **GIỮ** cap 10m; **THÊM** tường line §2 (kẹp mục tiêu + kẹp vị trí) — cap là lái, tường là bảo đảm |
| Thiết kế gốc §4 M2 (guard endpoint ≤ secondLast) | **GIỮ** guard issue-time; **THÊM** tường §2 cho cả M2 (hướng tấn công dương) |
| Thiết kế gốc §4 M2 ("Ngoại lệ duy nhất" — đã XÓA bởi AMEND-A) | **KHÔNG MỞ LẠI.** Through-ball vận hành qua pass-time check + lead sau chuyền (§2.3), không qua ngoại lệ |
| Thiết kế gốc §5 Guards (offside) | **SỬA:** thêm tường line §2 vào bullet Offside — "M1/M2 chịu guard line ở cả mức issue (AMEND-A) và mức từng bước (AMEND-B tường)" |
| Thiết kế gốc §5 Guards (không sửa lead/scoring/shot/save/card) | **SỬA PHẠM VI:** lead (§1.2) và scoring (§1.4) ĐƯỢC sửa trong AMEND-B — vì gốc lỗi đã đo nằm đúng ở đó (khác với thiết kế gốc viết trước khi có số đo); shot/save/card/foul vẫn cấm đụng |
| Thiết kế gốc §6 (hằng số PROVISIONAL) | **THÊM:** D_reach 0,50 (PROVISIONAL, §1.4); tolerance lặp 0,1m / tối đa 8 lần (PROVISIONAL, §1.2 — sửa N10: phụ lục trước ghi 4 lần, sai so với §1.2); các hằng số cũ giữ nguyên |
| Thiết kế gốc §7 | **GIỮ NGUYÊN** toàn bộ ngưỡng; **THÊM** cổng chẩn đoán §5.3 (NOT_REACHED ≤10, throw-in [4,12], toGK+recycle ≥2, through-ball > 0) |
| Thiết kế gốc §10 (xuyên tuyến vs chạy ngắn) | **SỬA mapping:** xuyên tuyến = canh line (tường giữ onside giữa các pha) + vượt SAU chuyền nhờ lead nhất quán vận tốc (§1); chạy ngắn giữ onside (M2 + tường) không đổi |
| AMEND-A §1.2 (gate Attack: cap tại line / lateral / retreat / continuation không re-gate) | **GIỮ NGUYÊN** toàn bộ; **THÊM** tường §2 làm lớp bảo đảm bên dưới |
| AMEND-A §1.3 (through-ball không chết) | **GIỮ** + bổ sung §2.3: tường không bao giờ áp trong flight — bảo đảm cơ chế, không chỉ nguyên lý |
| AMEND-A §1.4 (sprint tại line) | **GIỮ** (ngang tại line: jog, không sprint) + **THÊM** sprint trong flight §1.1 (sprint của run được thi hành khi nhận bóng) |
| AMEND-A §2.2 (lead check-biên / taper) | **GIỮ NGUYÊN** taper + cách đọc full-stop; **THÊM** vận tốc thi hành (b1) + travelTime lặp (b2) compose cùng taper trong `computeLeadPoint` |
| AMEND-A §2.3 (test lead + guard throw-in) | **GIỮ** guard + D4 + test thành công §2.2(b); **THÊM** test §6.1/§6.2 cho (a)(b)(c) và tường |
| AMEND-A Phần 3 (GK recycle — deferred) | **VẪN DEFERRED.** Không đề xuất lại lever trong vòng này; toGK/recycle chỉ là TRIPWIRE §5.3 (≥2 gộp, điều tra không dừng vòng) để bắt "chết hẳn", không phải cơ chế sửa |
| AMEND-A Phần 4 (tư duy) | **GIỮ** mapping intent cũ; **THÊM** mapping §4 của bản nháp này (sprint flight, lead, tường) |
| M3, M4, restart, GK subsystem, passProb, shouldClear, shot/save, card/foul, offside 25% flag, through-ball gate | **KHÔNG ĐỔI** |

## Hằng số PROVISIONAL mới (tóm tắt — re-QC soát riêng)

| Hằng số | Giá trị | Nguồn / cách chốt |
|---|---|---|
| D_reach (discount lead không tới được) | 0,50 | Thang điểm mục tiêu ~0,5 (ghi chú Slice-2 trong `sim.ts`); discount đủ lật lựa chọn, không forbid — đo kiểm chứng bằng A/B (lớp EVEN_SPRINT → ~0, attempts không sụp) |
| Tolerance lặp travelTime / tối đa lần lặp | 0,1m / 8 lần | Hằng số số học (co ≤ 0,47 nên hội tụ; cap 4 không đạt 0,1m trên ví dụ toward-carrier, trường hợp xấu cần ~8 lần); test tự nhất quán §6.1 |
| Cổng NOT_REACHED ≤10/trận | 10 | Suy từ cơ chế (§1.5): xóa 2 lớp lớn (166+93), phần dư là near-miss + lựa chọn tệ — PROVISIONAL, không nới lặng nếu trượt |
| Tripwire toGK+recycle gộp ≥2 / 3 seed | 2 | PRE gộp 8, L4 gộp 0 — tripwire điều tra, KHÔNG dừng vòng (sửa N9: Phần 3 vẫn deferred, AMEND-B không đụng cơ chế GK); 10 seed đo lại |
| (Không có hằng số mới cho tốc độ/drain) | — | Tốc độ và drain dùng đúng công thức `movePlayer` sẵn có; tường không dùng hằng số bước (kẹp vị trí, không kẹp cap theo bước) |

## Trạng thái chốt / chờ (đọc trước khi re-QC)

| Phần | Trạng thái | Ai chốt |
|---|---|---|
| Toàn bộ AMEND-B (§1–§7) | **ĐỀ XUẤT, chờ re-QC** — re-QC có quyền bác hoặc đổi cơ chế trong khuôn khổ đã nêu (nhất quán vận tốc, tường line, không sửa shouldClear) | Re-QC độc lập, rồi ba |
| AMEND-A Phần 1+2 (gate + taper) | Đã qua re-QC PASS vòng 2 — dùng làm điểm xuất phát, không đề xuất lại | Đã chốt quy trình (re-QC vòng 2) |
| AMEND-A Phần 3 (GK recycle) | Vẫn deferred | Ba / vòng sau |
| Luật tư duy của ba (2026-11-03) | Đã chốt; cách áp vào AMEND-B (§4) chờ re-QC soát | Luật: ba. Áp dụng: re-QC |
