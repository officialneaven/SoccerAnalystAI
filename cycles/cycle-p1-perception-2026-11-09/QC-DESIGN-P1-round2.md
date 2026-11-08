# QC-DESIGN-P1-round2 — QC độc lập vòng 2, thiết kế Perception B3 + M1 (DESIGN-P1.md v2) — ☐ Not done

- Ngày QC: 2026-11-09. QC: subagent độc lập (không phải builder). Không sửa file thiết kế, không implement, không merge/deploy/push.
- Đối tượng: `cycles/cycle-p1-perception-2026-11-09/DESIGN-P1.md` v2 (38.426 B, có Phụ lục "thay đổi v1 → v2").
- Đối chiếu: `cycles/cycle-p1-perception-2026-11-09/QC-DESIGN-P1.md` (vòng 1: FAIL, 5 Chặn + 13 Cần sửa + 6 Khuyến nghị, 5 gap).
- Baseline đối chiếu: repo `~/workspace/SoccerAnalystAI`, commit `94697f0`, `engine/src/sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (khớp thiết kế), 4.249 dòng.
- Phương pháp: đọc code thật trên disk (sim.ts, offball.ts, team-roles.ts, types.ts, fixtures.ts, 2 fixture JSON, tests), đếm tay fixture, chạy suite baseline. Không tin lời thiết kế.

## Verdict: FAIL — CHẶN IMPLEMENT

V2 sửa đúng phần lớn vòng 1 (B1, B3, C1–C13, R1–R6 — xem §D), nhưng **còn 3 finding Chặn mới**, cả 3 đều nằm ở cơ chế trung tâm của vòng (§3 intent và §5 receiver) và đều có dạng "hành vi thiết kế viết ≠ đường code thật":

- **B6 (§5(a)(ii)):** cap 1,5m cumulative vẫn bị bypass — receiver hết cap M2 thì `currentRun` fall through sang M1, không bao giờ tới HOLD intent. Fix B5 chưa xong.
- **B7 (§5(a)(i)):** claim "receiver bị loại khỏi store thì run M2 kết thúc ngay" sai code — live-run continuation (`sim.ts:604-608`) trả về trước khi membership được kiểm tra (`:650`).
- **B8 (§3(d)):** điều kiện đọc intent ("tx/ty vẫn là anchor mặc định") đè lên Holding Line/Guarding (target = anchor có chủ đích), mâu thuẫn thứ tự defend > intent mà chính §3(d) nêu; SUPPORT không định nghĩa được trong cửa sổ carrier-null.

- Chặn mới: B6, B7, B8 (3).
- Cần sửa mới: C14–C19 (6).
- Khuyến nghị mới: R7–R10 (4).
- Vòng 1 còn sót: B5 (qua B6), C1 (qua C14), C8 (qua B8/C19), C10 (qua B7), C11 (qua C19; riêng số suite 168 đã xác minh xong — xem C20), C12 (qua C15/C19). B1–B4, C2–C7, C9, C13, R1–R6: đóng.

---

## A. Findings Chặn (phải sửa trong thiết kế trước khi implement)

### B6 — §5(a)(ii): cap cumulative 1,5m vẫn không chặn được receiver — hết cap M2 thì fall through sang M1, HOLD intent không bao giờ tới lượt

**Bằng chứng:**
- `engine/src/sim.ts:650-680` (M2 branch): nếu M2 không issue được (bất kỳ lý do gì — `pressedNoLane`, `lineOk` sai, hoặc cap còn lại ≤ 0 theo công thức mới), code **fall through tới M1** (comment code: "M2 refused (guard/exclusion) → fall through to M1", `:681`).
- M1 với role Attack/Progress/BuildUp **luôn issue được**: `attackRunGate` (`offball.ts:226-244`) chỉ trả 3 nhánh goalward/lateral/retreat, không bao giờ `[0,0]`; `m1Direction` (`offball.ts:75-99`) không bao giờ `[0,0]` với 3 role này. `issue()` với hướng ≠ `[0,0]` luôn trả run.
- Thiết kế §5(a)(ii) viết: "nếu ≤ 0 thì không issue M2 nữa → intent **HOLD**". Nhưng HOLD intent chỉ được đọc khi `currentRun` trả `null` (§3(d): run sống thắng intent; movement loop chỉ đọc intent khi `tx/ty` còn là anchor mặc định). Với receiver trong store, `currentRun` không trả `null` khi M2 hết cap — nó trả run M1. Receiver không HOLD mà chạy tiếp bằng M1 (cap 10m/goalward), đúng cái mà cap 1,5m muốn chặn. **Tổng pre-kick displacement vẫn có thể ≥ 3m như cũ — B5 chưa được sửa, chỉ đổi chỗ bypass từ "re-issue M2" sang "fall through M1".**
- Công thức `min(RUN_CAP_M2_M, 1,5 − distTừEntry)` tự nó đúng cho từng lần issue M2 (mỗi lần issue cap = phần còn lại), nhưng không có câu nào chặn đường M1 sau đó.

**Yêu cầu sửa:** §5(a)(ii) phải thêm quy tắc chặn fall-through: khi receiver đang trong store trong possession hiện tại VÀ cumulative cap đã hết (`1,5 − distTừEntry ≤ 0`), `currentRun` phải trả `null` cho cầu thủ đó (bỏ qua M1 trong possession đó), để movement loop đọc HOLD intent. Ghi rõ đây là ngoại lệ có chủ đích của luật fall-through M2→M1 (chỉ áp cho trường hợp cap-exhausted, không áp cho M2 bị từ chối vì `pressedNoLane`/`lineOk` — hai trường hợp sau vẫn fall through M1 như hiện tại). Đồng thời định nghĩa luật set/clear của `m2EntryX/m2EntryY`: set lúc receiver **lần đầu** vào store trong một possession; **không reset** khi micro-refresh làm receiver rời store rồi vào lại trong cùng possession (nếu reset thì cap tính lại từ đầu và bound theo possession vỡ); clear khi possession đổi. Ghi rõ `distTừEntry` là **net displacement** từ điểm entry (đây chính là cái recvDisp đo), không phải quãng đường tích lũy — hoặc đổi sang quãng đường tích lũy nếu ý đồ là tổng chuyển động (xem R10).

### B7 — §5(a)(i): "receiver bị loại khỏi store thì run M2 kết thúc ngay" — SAI code; live M2 run sống tới hết cap rồi mới sang M1

**Bằng chứng:**
- `engine/src/sim.ts:604-608` (live-run continuation, chạy TRƯỚC mọi kiểm tra store): `if (p.runKind !== null && dist(p.x, p.y, p.runStartX, p.runStartY) < p.runCapM) return { dirX: p.runDirX, dirY: p.runDirY }` — không hề kiểm tra `anticipation.players.includes(p)`.
- Kiểm tra membership chỉ nằm ở `:650`, trong nhánh **issue M2 mới** (`if (ant && ant.side === p.side && ant.players.includes(p))`). Invalidation ở `:598-601` chỉ kiểm tra `runPossSide`/`runCarrier`, không kiểm tra store.
- Vậy receiver đang chạy M2 mà bị micro-refresh loại khỏi store thì: run M2 **tiếp tục tới hết cap**, sau đó fall through sang M1 (xem B6) — không "kết thúc ngay", không "rơi về intent (HOLD_SHAPE/SUPPORT)". Câu "membership kiểm tra mỗi tick, sim.ts:650" trích sai vị trí kiểm tra: `:650` chỉ kiểm tra lúc issue, không phải lúc run đang sống.
- Hệ quả đo: pre-kick displacement của receiver bị loại khỏi store lớn hơn mô hình thiết kế giả định (chạy nốt cap M2 rồi chạy M1), và câu "anticipation cũ không được tôn trọng" là sai — anticipation cũ vẫn được tôn trọng tới hết cap.

**Yêu cầu sửa:** chọn một trong hai và viết rõ: (a) **muốn hành vi như thiết kế** thì thêm cơ chế invalidation mới — `currentRun` kiểm tra store membership trong live-run continuation (hoặc invalidate `runKind` khi receiver rời store), nêu rõ chỗ code chạm và rằng đây là thay đổi hành vi mới (không phải hành vi hiện có); hoặc (b) **giữ code hiện tại** thì sửa §5(a)(i) thành "run M2 chạy nốt tới cap rồi sang M1/intent" và tính lại hệ quả lên recvDisp pre-kick. Không được giữ câu hiện tại (vừa sai code vừa sai trích dẫn dòng).

### B8 — §3(d): điều kiện đọc intent ("tx/ty vẫn là anchor mặc định") đè lên Holding Line/Guarding; SUPPORT không định nghĩa được khi !carrier; point-based WBL/WBR chưa xếp hạng

**Bằng chứng:**
- Movement loop (`sim.ts:1492-1920`, last-wins): nhánh defend (`:1593-1680`) đặt target cho Holding Line/Guarding **đúng bằng anchor**: `tx = ax; ty = ay; p.defState = "Holding Line"` / `"Guarding"` (`:1647-1656`, fallback `:1661-1667` cũng `tx = ax; ty = ay`). Covering đặt `tx = ax − dir·2`.
- Thiết kế §3(d) viết điều kiện đọc intent là "nếu `tx/ty` vẫn là anchor mặc định VÀ player có intent sống → dùng intent target". Với defender đang Holding Line/Guarding, `tx/ty` đúng bằng anchor — điều kiện này **kích hoạt** và intent ghi đè target của nhánh defend, **trực tiếp mâu thuẫn thứ tự ưu tiên mà chính §3(d) nêu** (defending states > intent). Hậu quả: hậu vệ giữ line bị intent kéo khỏi line — thay đổi hành vi phòng thủ ngoài phạm vi P1 (chạm M6/G3), không phải "intent chỉ lấp chỗ trống".
- Phân biệt duy nhất giữa "không nhánh nào nhận" và "nhánh defend nhận nhưng target = anchor" là **`p.defState`** (hoặc một flag claimed riêng), không phải giá trị `tx/ty`. Thiết kế không nhắc tới `defState` ở điều kiện đọc intent.
- **SUPPORT trong cửa sổ carrier-null:** §3(c) định nghĩa SUPPORT = "anchor + 25% về phía carrier". Trong cửa sổ carrier-null (flight/loose/restart) không có carrier — micro-decide không thể tính target SUPPORT. Thiết kế đặt intent phủ cửa sổ carrier-null làm "thay đổi trung tâm của §3 v2" (§3(d)) nhưng 1 trong 4 trạng thái intent không tính được trong chính cửa sổ đó. §7 ghi "Micro-decide intent target | Perception (ball track)" — ball track tồn tại khi !carrier, nhưng SUPPORT cần carrier/mate track, không phải ball track.
- **Point-based chưa xếp hạng:** GK/WBL/WBR đi nhánh point-based trong carrier-side branch (`sim.ts:1528-1544`, `runM` 8/4/0m). Khi `runM = 0`, `tx = ax` — điều kiện equality cũng kích hoạt intent cho nhóm này. GK sau đó còn bị GK block ghi đè (`:1721-1786`), nhưng WBL/WBR thì không có nhánh nào sau đó cứu lại — intent sẽ thay thế point-based target của họ mà thiết kế không hề nêu (thứ tự §3(d) không có mục point-based).

**Yêu cầu sửa:** viết lại điều kiện đọc intent trong §3(d) thành điều kiện trên **trạng thái**, không phải trên giá trị `tx/ty`: intent chỉ đọc khi (i) không có live run (`currentRun` trả `null` / `runDecided` false), VÀ (ii) `p.defState === null` (không nhánh defend nào nhận — bao gồm Holding Line/Guarding/Covering), VÀ (iii) player có intent sống. Ghi rõ vị trí chèn trong loop (sau nhánh carrier-side/defend, trước nhánh flight — để flight/GK/loose-ball/restart/corner/wall sau đó vẫn ghi đè theo thứ tự đã nêu). Xếp hạng point-based WBL/WBR so với intent (nêu rõ intent thắng hay thua point-based khi `runM = 0`, và vì sao). Định nghĩa SUPPORT trong cửa sổ carrier-null: hoặc **loại SUPPORT khi `!carrier`** (chỉ RECOVER/HOLD_SHAPE/HOLD được phát), hoặc **định nghĩa lại SUPPORT theo bóng ước lượng** (anchor + 25% về phía ball track, cap 6m) — chọn một, ghi rõ. Sửa §7 cho khớp (intent target dùng ball track + mate track của carrier, không chỉ ball track).

---

## B. Findings Cần sửa

### C14 — §6: "danh sách đóng" chưa đóng — thiếu vị trí bản thân carrier và hướng run sống của receiver
- Kiểm tra `decide()` (`sim.ts:2214-2750`, vòng scoring `:2437-2560`): bảng §6 liệt kê `m.x/m.y`, `m.vx/m.vy`, `m.vCurr/mVTop/mTau`, `nearestOpponentAt`, `unreachableLeadDiscount`, `targetPressure`, carrier pressure, offside, các đại lượng suy ra, `roleBonus` — nhưng thiếu 2 input tọa độ thật:
  - (i) **Vị trí bản thân carrier `c.x, c.y`** — gốc của `computeLeadPoint` (`:2468/:2483`), `mT0 = dist(c.x, c.y, m.x, m.y)/PASS_SPEED_M_S` (`:2458`), `distToLead` (`:2510`), `passDist` (`:2629`). Không có dòng nào trong bảng nói carrier có biết mình ở đâu không.
  - (ii) **Hướng run sống của receiver `m.runDirX/runDirY` + cờ `mLiveRun`** — input của `computeLeadPoint` (`:2472-2482`, `runDirX: mLiveRun ? m.runDirX : undefined`), cùng `mExecSpeedMS` suy từ `m.runSpeed`. Bảng nêu `m.vx/m.vy` PERCEIVED nhưng không nêu hướng run — lead đang trộn perceived velocity với true run direction mà không định nghĩa.
- Phụ: cùng một quyết định carrier pressure xuất hiện 2 lần (`:2237` và `:2734` `carrierNear = this.nearestOpponent(c)`) — bảng chỉ trích `:2237`; offside check còn dùng second-last line từ vị trí thật của đối thủ (`:2607-2614` `opps.map(attackFrame)`) — chỉ nêu `attackFrame(target)`. Các input true trong **M2 guard của `currentRun`** (không thuộc `decide()` nhưng thuộc §5): `nearestOpponent(p)` (`:653`) và `secondLastAttackX(opps, …)` (`:669`) dùng tọa độ thật — §5 không nêu chúng giữ true trong R1.
- **Yêu cầu:** thêm 2 dòng vào bảng §6: `c.x, c.y` → TRUE (vị trí bản thân — carrier biết mình ở đâu; nếu muốn PERCEIVED thì phải định nghĩa self-track, không khuyến nghị); `m.runDirX/runDirY` + `mLiveRun`/`m.runSpeed` → TRUE (locomotion state, cùng lý do với `m.vCurr`). Bổ sung trích dẫn `:2734` vào dòng carrier pressure và `opps.map(attackFrame)` vào dòng offside. Thêm một câu vào §5(a): M2 guard inputs (`nearestOpponent(p)`, second-last line) giữ TRUE trong R1.

### C15 — §4(b): delta nhánh danger không nêu; chiều của depth không có lý do; test T8-danger bị sót khỏi §9
- **Test sót:** `engine/test/amend-d.test.ts:362-377` "T8 danger: line positioning beats sweep when dangerAttack > 73" assert `Math.abs(gk.x − 1.5) < 0.5` với bóng ở x=10. Với công thức v2: `dangerAttack = attackX(away, 10) = 100` → `depth = 1,5 × clamp((100−73)/37, 0, 1) ≈ 1,09` → `tx mới ≈ 2,59` → `|2,59 − 1,5| = 1,09 > 0,5` → **test này FAIL** dưới v2. §4(b)/§9 chỉ nêu T8 sweep (`:338`), không nêu T8 danger. (T8 shot `:380+` không bị ảnh hưởng — shot-tracking thắng sweep, `tx` không đổi — đã kiểm.)
- **Delta thiếu:** §4(b) viết "Delta thật: chỉ đổi `tx` (5m anchor → 1,5–3,0m)". Câu này chỉ mô tả nhánh **sweep** (`tx = ax ≈ 5` → `1,5`). Nhánh **danger** hiện tại đã là `tx = 1,5` cố định (`sim.ts:1731`); v2 đổi nó thành `1,5 + depth` (tới 3,0m khi `dangerAttack = 110`) — delta này không được nêu ở đâu.
- **Chiều depth không có lý do:** `depth` tăng theo `dangerAttack` — bóng càng gần cầu môn thì GK càng **xa** vạch (1,5m → 3,0m). Code comment hiện tại (`sim.ts:1722-1728`) lý giải line position 1,5m bằng đo đạc "GK 6m off the line cannot cover the mouth (reach ~3.3m), so v2 leaked goals" — v2 đi ngược hướng "càng nguy hiểm càng ra xa" mà không nêu lý do (cắt góc? ra chặn?) và không gắn nhãn PROVISIONAL.
- **Yêu cầu:** (i) nêu tên T8 danger trong §4(b)/§9 với assertion mới (`tx = 1,5 + depth`, tại bóng x=10 thì ≈ 2,6); (ii) viết đủ delta 2 nhánh (sweep 5m → 1,5m; danger 1,5m cố định → 1,5–3,0m); (iii) hoặc ghi lý do cho chiều depth tăng theo danger, hoặc đảo dấu nếu ý đồ thật là "bóng càng gần thì GK càng bám vạch" (`depth = 1,5 × (1 − clamp((dangerAttack−73)/37, 0, 1))`).

### C16 — §1(f): claim "2 MC + 2 AMC ở fixture 3421 đổi bên" SAI — chỉ cặp DC đổi bên
- Đếm lại từ 2 fixture JSON (đã đếm tay bằng script, xem §E): đội away ở **cả 2 fixture** có DC `[24,26]`/`[24,42]` (mirror-y → đổi bên cho nhau ✓); nhưng MC/AMC away đều ở **y = 34** (DM `[38,34]`, MC `[52,34]`, AMC `[65,34]`) — mirror-y không đổi gì. Đội home không bị mirror. Fixture 3421 home có MC `[45,26]`/`[45,42]` và AMC `[68,26]`/`[68,42]` — là home nên không đổi. Vậy **không có cặp MC/AMC nào đổi bên** trong cả 2 fixture; chỉ cặp DC away đổi bên (mỗi fixture 1 cặp).
- **Yêu cầu:** sửa §1(f) thành "chỉ cặp DC away `[24,26]`/`[24,42]` đổi bên trái/phải cho nhau (mỗi fixture); MC/AMC không đổi (y=34)". Cảnh báo test-lật thu hẹp lại đúng phạm vi này.

### C17 — §3(a)/(c): micro-decide còn thiếu 4 định nghĩa vận hành
- (i) **Làm sao micro-decide biết `currentRun` trả `null`?** §3(b)(i) lấy "currentRun trả null" làm điều kiện phát intent, nhưng `currentRun` là hàm **có side-effect** (gọi nó là issue run — `sim.ts:613-646` đặt `runKind/runStart/runCapM`). Micro-decide không thể gọi `currentRun` để "thử" mà không tạo run. Thiết kế không đưa ra predicate thuần thay thế. (Ghi nhận đã kiểm: với caller của `currentRun`, nguyên nhân null duy nhất còn lại trong thực tế là `!carrier` — `attackRunGate`/`m1Direction` không bao giờ trả `[0,0]` với 3 role Attack/Progress/BuildUp (offball.ts:90, 96-99, 226-244) — nên predicate thuần có thể viết gọn bằng kiểm tra carrier/restart, nhưng thiết kế phải viết nó ra.)
- (ii) **Thứ tự scan vs micro-decide:** §11 bước 3 đặt "scan tick trong `step()`" nhưng không nói scan chạy trước hay sau micro-decide; micro-decide đọc perception (§3(a)) nên scan phải chạy trước — ghi rõ vị trí trong `step()` (sau `refreshTeamRoles`, trước micro-decide).
- (iii) **Hạn intent:** chỉ RECOVER được gọi là "intent có thời hạn"; `untilTick`/hạn của HOLD_SHAPE và SUPPORT không định nghĩa — micro-decide không biết khi nào intent "hết hạn" theo §3(b)(ii).
- (iv) **Cầu thủ chấn thương:** nhánh run bỏ qua `p.injured` (`sim.ts:1543`), nhưng §3 không loại injured khỏi intent — intent có thể kéo cầu thủ chấn thương di chuyển.
- **Yêu cầu:** bổ sung 4 điểm trên vào §3(a)/(c); sửa §7: intent target dùng ball track **và** mate track (carrier), không chỉ ball track.

### C18 — §4(a): target Covering và công thức `sy` chưa viết đủ rõ để implement không đoán
- §4(a) viết "Áp cho target của Holding Line/Covering/Guarding (thay cho `tx = ax` / `ax − dir·2` tĩnh)" — không nói Covering giữ offset `− dir·2` cộng thêm shift (`tx = ax + sx − dir·2`) hay shift thay thế offset (`tx = ax + sx`). Hai cách cho 2 vị trí khác nhau 2m.
- `sy = clamp(ballY − ay, −5, +5) × 0,3` được định nghĩa nhưng không viết `ty = ay + sy` (chỉ nói "sy … (y tuyệt đối, không vấn đề)").
- **Yêu cầu:** viết tường minh cả hai công thức: Holding Line/Guarding `tx = ax + sx, ty = ay + sy`; Covering `tx = ax + sx − dir·2, ty = ay + sy` (hoặc phương án ngược lại nếu đó là ý đồ — nhưng phải chọn một). Ghi rõ `ax/ay` là `adjustedAnchor` (đã gồm lineHeight/width shift), không phải anchor thô.

### C19 — §3(g)/§9 + §8: cập nhật test l8 thiếu setup; điểm bắt FAR chưa nêu tên; counters FAR nằm sai chỗ
- **l8 test:** `l8-accel-ramp.test.ts:88-93` assert `episodeKey == 'anchor'` sau khi run hết cap. Trong test đó `p.offBallIntent` không được set — dưới v2, nhánh `intent:*` chỉ kích hoạt khi intent tồn tại; không có intent thì capped run vẫn key `'anchor'` (fallback đúng). Vậy chỉ đổi expectation sang `intent:*` là **không đủ** — test phải set `p.offBallIntent = { kind: …, … }` trước khi assert. §3(g) không nói điều này, và không nêu vị trí nhánh `intent:*` trong thứ tự first-match-wins của `episodeKey` (phải là sau run, trước anchor — khớp §3(d); hiện `episodeKey` `:772-870` có thứ tự wall > corner > restart > loose-ball > GK > flight > defend > run > anchor). Lưu ý: các assert `'anchor'` khác (`:105`, `:127`) vẫn đúng **vì** không có intent được set — §9 đã dặn grep thêm, giữ lại dặn đó và ghi rõ điều kiện này.
- **FAR capture points:** §8 định nghĩa FAR bằng 4 số nhưng không nêu **điểm bắt** trong code: (a) `falseAwarePassNum/Den` cần `|est − true|` của receiver được chọn **lúc kick** — điểm bắt là nhánh kick trong `decide()` (sau khi chọn target/lead, `:2629-2650+`); (b) `falseAwareIntentNum/Den` cần confidence của ball-track **lúc micro-decide phát intent** — điểm bắt là micro-decide. §6 liệt kê counters debug nhưng **không có 4 counters FAR** trong danh sách đó (chúng chỉ xuất hiện ở §8) — implementer đọc §6 để viết counters sẽ sót.
- **Yêu cầu:** bổ sung vị trí nhánh `intent:*` + setup intent cho test l8 vào §3(g)/§9; nêu tên 2 điểm bắt FAR vào §8 (hoặc §6); đưa 4 counters FAR vào danh sách counters §6 (hoặc cross-reference rõ sang §8).

### C20 — §8: tổng suite "168" — ĐÃ XÁC MINH BẰNG CHẠY THẬT (không còn là finding)
- V2 viết "(168 = tổng test trên baseline v10 — verify lại lúc implement.)". QC vòng này đã chạy suite baseline bằng dạng glob (`node --test test/*.test.ts`, vì script `node --test test/` trong `engine/package.json` lỗi ngay trên Node v24.22.1: `Error: Cannot find module '…/engine/test'`, `test/` bị coi là module path): kết quả **tests 168, pass 164, fail 4** — khớp đúng số thiết kế nêu và khớp MEMORY "v10 suite 164/168". 4 fail là các fail đã biết: 2 d3-gk ("no toGK attempt from the final third", "short own-third GK recycle survives"), 1 foul-fields ("foul carries intent mechanism fields"), 1 goal-kick floor ("goal kicks lead to a GK distribution…", got 12, cần > 12).
- **Ghi nhận (không phải finding):** ngưỡng falsification "suite < 160/168" đã có cơ sở số thật. Lưu ý cho implementer: chạy suite bằng dạng glob, không dùng `npm test` / `node --test test/` trong môi trường này.

---

## C. Khuyến nghị

### R7 — Flank test: assertion "0 frame sai cánh" trên vị trí runtime có nguy cơ flaky
- §1 yêu cầu 0 frame sai trong trận 180s seed 42, sample 1/s, trên **vị trí runtime** (y thực). Nhưng cầu thủ wide có thể qua phía bên kia y=34 một cách hợp lệ trong 180s: winger cắt vào trong (lateral run re-issue nhiều lần), defender bám mark qua cánh, DR/DL dâng theo run goalward + lateral. 0 frame là ngưỡng tuyệt đối cho một đại lượng chuyển động — một lần cắt vào là test FAIL dù anchor đã đúng.
- **Đề xuất:** hoặc assert trên anchor/adjustedAnchor (cái M1 sửa) + assert runtime với dung sai nhỏ (ví dụ < 1% frame sai, hoặc chỉ tính frame mà cầu thủ đang ở trạng thái anchor drift/holding line), hoặc assert tại các điểm settle (kickoff/reset) thay vì mọi frame. Quyết định thuộc về implementer + QC vòng sau, không chặn.

### R8 — §8: làm rõ nhánh "stand gate fail nhưng cổng khác cải thiện"
- Falsification: "`stand% ≥ 44,2%` mà không có cổng nào cải thiện → STOP". Cổng P1 thì tuyệt đối (`stand% < 44,2%`). Trường hợp stand gate fail nhưng một cổng khác cải thiện (ví dụ pass% lên) thì không STOP mà cũng không deploy — thiết kế không nói vòng tiếp theo làm gì (tune tiếp? mở branch nào? dừng vòng?). Ghi một câu quyết định nhánh này để vòng implement không kẹt ở trạng thái không xác định.

### R9 — §3(f): viết công thức `standPctExGuard` tường minh
- `guardAdjustCount` là **số lần** guard kích hoạt; `standPctExGuard` cần **số tick** guard có hiệu lực. Với hiệu lực cố định 30 tick thì `guardTicks ≈ guardAdjustCount × 30` — nhưng thiết kế không viết công thức này, `measure-perception.ts` sẽ phải đoán. Hoặc viết công thức, hoặc thêm counter `guardActiveTicks`.

### R10 — §5(a)(ii): ghi rõ bound là net displacement, không phải quãng đường
- `distTừEntry` là khoảng cách ròng từ điểm entry — receiver chạy ra rồi chạy về có thể "lấy lại" budget. Đây đúng là cái recvDisp đo, nhưng thiết kế nên ghi rõ một câu ("bound trên net displacement pre-kick; không bound tổng quãng đường") để khỏi bị đọc là cap quãng đường tích lũy.

---

## D. Đối chiếu vòng 1 — từng finding v1, trạng thái ở v2

| Finding v1 | Trạng thái v2 | Ghi chú |
|---|---|---|
| B1 (fixture bypass + mirror-y lật Timber/Calafiori) | **ĐÓNG** | §1(d) sửa 6 anchor DR/DL (đã đếm tay lại — xem §E); (c) export; (e) types.ts comment; (f) tác dụng phụ; flank test assert runtime. Sót nhỏ → C16 (MC/AMC). |
| B2 (tiền đề "hết cap → về neo" sai) | **ĐÓNG về tiền đề** | §3 viết lại từ cơ chế thật, 4 đường drift, carrier-null (G1) nay trong scope, episodeKey `intent:*`. Sót → B8 (điều kiện đọc intent), C17 (predicate null). |
| B3 (ballAttackX không định nghĩa) | **ĐÓNG** | Định nghĩa theo frame đội thủ + ví dụ số 2 đội — đã kiểm lại số học, nhất quán cả 2 đội. Sót nhỏ → C18 (Covering/sy). |
| B4 (GK sai dấu phía away, T8) | **ĐÓNG về công thức** | Per-side `1,5 + depth` / `108,5 − depth`, depth định nghĩa, delta sweep nêu, T8 sweep nêu tên. Sót → C15 (T8 danger + delta danger + chiều depth). |
| B5 (cap 1,5m reset mỗi re-issue) | **CHƯA ĐÓNG** | Cumulative + `m2Entry` + HOLD đã có, nhưng fall-through M1 phá bound → **B6**. |
| C1 (thiếu targetPressure + inputs) | **ĐÓNG phần lớn** | Bảng §6 có targetPressure, openness, reach, carrier pressure, offside. Sót → C14. |
| C2 (mâu thuẫn lead perceived/thật) | **ĐÓNG** | §5(b) chốt: lead từ perceived, receiver chạy tới flight target thật; tradeoff NOT_REACHED + `perceivedErrorAtKick` đã ghi. |
| C3 (C0, lệch BLANK đồng xa, `unc` thừa) | **ĐÓNG** | C0 = 1,0/0,5 định nghĩa; lệch đồng xa 8,21s vs 7,0s ghi nhận; `unc` bỏ khỏi R1. Đã kiểm lại số học BLANK (2,74 × halfLife) — khớp. |
| C4 (facing null, proxy caveat) | **ĐÓNG** | Null → hướng bóng; caveat movement-direction proxy + jockey/mark ghi rõ. |
| C5 (DIRECT vô hạn, occlusion im lặng) | **ĐÓNG** | DIRECT range 40m; occlusion defer sang R2 ghi ở §0/§2. |
| C6 (mapping scan, playerIndex, GK theo pha) | **ĐÓNG** | Mapping đủ 14 vị trí; playerIndex = index trong `Sim.players` 0–21; GK 1,0s/2,5s theo `dangerAttack > 73`. |
| C7 (vị trí micro-decide, microPhase thừa) | **ĐÓNG phần lớn** | Chèn trước movement loop sau refreshTeamRoles; thứ tự với decide() chốt; microPhase tính tại chỗ; luật không RNG (R6). Sót → C17 (thứ tự scan). |
| C8 (COVER chồng chéo, thứ tự thiếu, enum) | **ĐÓNG phần lớn** | COVER loại; thứ tự đầy đủ wall > … > intent > anchor (khớp comment `episodeKey` `:772` và last-wins trong loop); enum `intentEndReason` 8 lý do; tầng counters rõ. Sót → B8, C19. |
| C9 (guard no-op, yo-yo, game metric) | **ĐÓNG** | Guard vector về bóng, ≥ 90 tick tĩnh, counter riêng, stand% 2 số, loại trừ GK Holding Ball + restart taker. Sót nhỏ → R9. |
| C10 (tách scorePassTargets, mâu thuẫn store) | **ĐÓNG về refactor; SAI về flicker** | Tách hàm + flicker rule đã nêu, nhưng nội dung flicker sai code → **B7**. |
| C11 (FAR không đo được, stand gate không ngưỡng) | **ĐÓNG phần lớn** | FAR 4 số tử/mẫu; stand gate `< 44,2%` duy nhất (46,2% − 2pp — số học đúng). Số suite 168 đã xác minh bằng chạy thật (tests 168, pass 164, fail 4 — xem C20). Sót → C19. |
| C12 (export, 2 test cập nhật) | **ĐÓNG phần lớn** | Export (c); T8 sweep + l8 test nêu tên. Sót → C15 (T8 danger), C19 (setup l8). |
| C13 (nguyên tắc §2 tuyệt đối) | **ĐÓNG** | Qualifier R1 ở §2. |
| R1–R6 | **ĐÓNG hết** | DIRECT range; cost bằng số; micro-decide scope; file chạm đầy đủ (fixtures, types.ts, measure-perception.ts, scoring tách trong sim.ts); §0 đủ 6 bước; luật không RNG. |
| G1 (carrier-null) | **VÀO SCOPE** | §3 v2 đặt tên + xử lý. |
| G2–G5 | Giữ nguyên là gap ghi nhận | Không thuộc P1, v2 ghi đúng. |

---

## E. Những điểm đã kiểm và ĐÚNG (kèm bằng chứng)

- **Anchor DR/DL đúng là 6, không phải 8 (đính chính QC vòng 1):** đếm tay từ 2 fixture JSON bằng script đọc JSON — `fixtures-mu-vs-arsenal.json`: home DR `[25,10]` + DL `[25,58]`, away DR `[25,10]` + DL `[25,58]` = 4; `fixtures-mu-3421-vs-arsenal.json`: home 3-4-2-1 không có DR/DL, away DR `[25,10]` + DL `[25,58]` = 2. **Tổng 6.** Builder v2 §1(d) ghi 6 là đúng; QC vòng 1 ghi 8 là sai (đã nhận sai trong báo cáo này). AML/AMR custom `[65,12]`/`[65,56]` đã khớp bảng, không đổi ✓. Cả 22 cầu thủ/file đều có custom anchor ✓ (QC vòng 1 đúng).
- **Bảng tay 14×2 sau sửa (QC vòng 1 Phụ lục A) vẫn đúng** với mirror-y `[110−x, 68−y]`; `adjustedAnchor` (`sim.ts:568-585`) dùng `Math.sign(y − 34)` trên y đã mirror nên tự đúng ✓. `anchorFor`/`anchorForPlayer` hiện chỉ mirror x (`:188-201`) ✓; `ANCHORS` DR `[25,10]`/DL `[25,58]` khớp thiết kế nêu ✓.
- **B3 số học:** ví dụ 1 (bóng x=80, home công, away thủ): `ballAttackX = attackX(away, 80) = 30` → `sxAttack = clamp(−25)×0,3 = −3` → attack-frame −3 = x tuyệt đối +3 → 85 → **88** ✓. Ví dụ 2 (bóng x=30, away công, home thủ): `ballAttackX = 30` → `sxAttack = −3` → x 25 → **22** ✓. Bóng xa `ballAttackX=80` → `sxAttack=+3` (dâng) ✓. Công thức `attackX` (`:3872`, home → x, away → 110−x) và 2 định nghĩa cạnh tranh `phaseAt :1247` (frame đội cầm bóng) vs GK `dangerAttack :1729` (frame đội bị tấn công) đã đối chiếu — v2 chọn đúng frame đội thủ cho §4(a) ✓.
- **B4 sweep:** nhánh sweep `sim.ts:1774-1786` (`dangerAttack <= 73 && !gkShotHandled`) đúng là `tx = ax`, `ty = clamp(ballY, 30, 38)` — v2 nói đúng "ty đã align, cái mới chỉ là tx" ✓. Nhánh danger `:1731` `tx = 1,5 / 108,5` ✓ (xem C15 về delta nhánh này).
- **B2 cơ chế:** `currentRun` fall-through cùng tick tới M2 rồi M1 (`:593-746`, `issue()` đặt `runStart = p.x/p.y` `:636-637`) ✓; comment "a run is a DIRECTION…" (`:589-592`) ✓; `currentRun` chỉ trả `null` khi `!carrier` (`:595`) đối với caller của nó ✓; movement loop `tx/ty` mặc định anchor (`:1496-1498`), nhánh carrier-side/defend đều yêu cầu `this.carrier` (`:1520`, `:1593`) ✓; flight `carrier ALWAYS null` (`:1186` comment) ✓; GK/WBL/WBR point-based (`:1528-1544`) ✓; Holding Line/Covering/Guarding target anchor (`:1638-1656`) ✓; arrival braking `vAllow → 0` (`:906-920`) ✓.
- **Thứ tự ưu tiên §3(d) khớp code:** comment `episodeKey` (`:772`): "wall > corner > restart > loose-ball > GK > flight > defend > run > anchor"; loop last-wins: run/defend → flight (`:1681`) → GK (`:1721`) → loose-ball (`:1787`) → restart (`:1792`) → corner (`:1811`) → wall (`:1855`) → `movePlayer` — đảo ngược đúng thứ tự đã nêu, intent chèn giữa run và anchor là vị trí nhất quán ✓ (chỉ điều kiện kích hoạt sai — xem B8).
- **§6 các dòng đã đối chiếu:** scoring `:2437-2560`; `mT0 :2458`; `computeLeadPoint :2468/:2483`; `nearestOpponentAt :2494` (helper `:495-507` đọc tọa độ thật ✓); `reachDiscount :2530`; offside `attackFrame(target) :2617` (second-last `:2607-2614`); `targetPressure :2630` (cùng helper, nhất quán với openness ✓); carrier pressure `:2237` ✓; `decide()` 90 tick (`step :2214`) chạy sau movement loop ✓.
- **§5(b) nhất quán:** flight target là lead đã tính; receiver chạy tới flight target (`:1681-1688` `tx = flight.targetX/Y`) — DIRECT sau kick ✓. `pass.ts:13 PASS_SPEED_M_S = 20` ✓ (ước lượng flight ~0,75s ở §3 giữ nguyên).
- **Tests nêu tên tồn tại đúng dòng:** `amend-d.test.ts:338` T8 sweep (assert `|gk.x − x0| < 0,5`) ✓; `l8-accel-ramp.test.ts:88-93` (assert `episodeKey == 'anchor'`) ✓. `types.ts:78-79` comment "Away mirrors x" ✓. `fixtures.ts:1-3` "The JSON is data, not code" ✓.
- **BLANK số học:** với C < 0,15, C0 = 1,0 → t ≈ 2,74 × halfLife: bóng bay 1,09s; đồng xa 8,21s vs round-02 7,0s (lệch ~17%, đã ghi nhận) ✓.
- **Suite baseline 168 đã xác minh bằng chạy thật:** `node --test test/*.test.ts` → tests 168, pass 164, fail 4 (2 d3-gk, 1 foul-fields, 1 goal-kick floor — đúng các fail đã biết, khớp ngưỡng falsification "suite < 160/168"). Lưu ý: script `node --test test/` lỗi trên Node v24.22.1 (`Cannot find module '…/engine/test'`), phải dùng dạng glob.
- **Không đụng phạm vi:** TURN_MAX/TURN_K/D_PIVOT/ABRAKE, peakSpeedInstant, L6, EP56, P2 — không phát hiện lấn ✓.

---

## Kết luận QC

**FAIL — chặn implement.** V2 đã sửa đúng phần lớn vòng 1, nhưng 3 finding Chặn mới (B6, B7, B8) đều nằm ở cơ chế trung tâm — intent và receiver — và đều là "thiết kế viết một đằng, code chạy một nẻo". Sửa thiết kế theo B6–B8 (cộng C14–C19) rồi QC lại vòng 3 trước khi implement. Không có finding nào đòi đổi hướng P1 hay đụng TURN_MAX/TURN_K/D_PIVOT/ABRAKE/peakSpeedInstant. Không ghi `green_bug_free` / Done.
