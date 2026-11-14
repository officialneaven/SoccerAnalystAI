# LAP-10X — T4 design delta (cycle-line-hold-2026-11-13)

Đối tượng: `DESIGN-T4-DELTA.md` (delta trên DESIGN T1). Mỗi vòng: đọc lại delta
+ DESIGN T1 (mục liên quan) + MEASURE-LINE-HOLD.md (T3) + code (`line-hold.ts`,
`sim.ts` lineHoldTick) — tìm hole/gap, sửa delta ngay trong vòng. Vòng nào
không ghi = vòng đó không tính. Đủ 10 vòng mới đưa design QC.

Quy ước: "SỬA:" = thay đổi đã áp vào `DESIGN-T4-DELTA.md` trong vòng đó.
"GHI:" = ghi chú không đổi delta (để QC thách thức hoặc để implementer lưu ý).

## Vòng 1 — Kiểm từng ô REST_POS (§3) theo anchor fixture

**Đọc:** delta §3 + DESIGN §1.1 anchors + §3.1/§3.3/§3.4.

**Hole 1 (NGHIÊM TRỌNG — stacking):** ô `REST_POS[LB][organised_attack]` =
[65, 10] đặt LB đúng x của LW [65, 12] — hai cầu thủ cách nhau 2,0 m. Đây
chính là lỗi T3 finding #2 (cầu thủ chồng lên nhau) mà delta tái tạo bằng
thiết kế. "Cùng hàng 6" không có nghĩa "cùng x": hàng 6 là nhóm chức năng
(cùng tham gia tấn công), không phải một đường thẳng x=65. Tương tự RB [65,58]
vs RW [65,56] = 2,0 m. **SỬA:** luật FB thống nhất cho cả hai phase có FB
dâng (build_up + organised_attack): vị trí nghỉ = TRUNG ĐIỂM của anchor FB
và anchor cánh cùng bên — LB [45, 11] (trung điểm [25,10]–[65,12]), RB
[45, 57] (trung điểm [25,58]–[65,56]). Cách cánh 20 m, cùng kênh T/P, không
stack. Một luật cho cả hai phase (không phải hai luật riêng).
**Hệ quả:** build_up LB/RB cũng được điền (cùng luật — §3.1 "dâng lên" có
lượng bằng trung điểm) → bảng thành 7 ô (không phải 5). Test vector §3 đổi:
LB attack/build_up = [+20, +1], RB = [+20, −1]. Ghi chú B-05 §3 đổi theo:
FB advance ở 2 phase này = luật trung điểm (provisional cấu trúc); GK advance
+ FB ở các phase khác vẫn B-05 BLANK.

**Kiểm các ô còn lại (không hole):** LDM build_up [24,34]: cách GK 19 m,
cách LCB/RCB 8 m — không stack; LDM—RDM dài 28 m, đúng §3.1 "line dọc dài
nhất khối giữa". LDM defence [38,26]: cách LCB [24,26] 14 m (cùng y, khác x);
RDM defence [52,42]: cách RCB 28 m. Tam giác LDM—RDM—CAM ở defence: kiểm
bằng shoelace = 160 m² (đúng delta §4). **GHI:** không hole.

## Vòng 2 — Luật N-rest không veto (§4b): kiểm đơn điệu + phạm vi ảnh hưởng

**Đọc:** delta §4 + DESIGN §3.4 + §1.3 + `line-hold.ts:213-259` (lineState)
+ `sim.ts:2390-2440` (otherEdgesActive).

**Hole 2 (thiếu phát biểu chính xác):** delta §4(b) nói "trừ khi NGẮT-đứt
hoặc NGẮT-phase" nhưng không nói rõ tính ĐƠN ĐIỆU của thay đổi: thay đổi này
chỉ có thể BỚT NGẮT-đứt, không bao giờ THÊM — vì nó chỉ mở rộng tập "other
edges active" (N-rest từ false thành true). Không line nào có thể chuyển từ
GIỮ/CĂNG/CHÙNG sang NGẮT-đứt vì (b). Đây là tính chất QC cần để kiểm diff
trạng thái (nếu diff cho thấy line nào tăng NGẮT-đứt thì implementer sai).
**SỬA:** thêm phát biểu đơn điệu vào §4(b) + tiêu chí fail: diff trạng thái
trên probe T3 trước/sau — bất cứ line nào TĂNG NGẮT-đứt = implementer sai
luật (không phải kết quả của (b)).

**Kiểm phạm vi ảnh hưởng (không hole, ghi lại để QC thấy đã xét):** các line
có CAM làm đỉnh tam giác: LDM—RDM, LDM—LW, RDM—RW, CAM—LW (qua LDM),
CAM—RW (qua RDM). Ở organised_defence, với tách pivot (§3), các tam giác này
đều có diện tích thật (LDM—LW—CAM = 297 m² tính bằng shoelace; CAM—LW qua
LDM = 297 m²). Chúng giữ trạng thái theo độ dài (C/G/H), không còn NGẮT-đứt
giả. Line N-rest tự thân (LDM—CAM, RDM—CAM) giữ NGẮT-rest — (b) không đổi
trạng thái của chúng. P4b không bị ảnh hưởng (chỉ phase/mirror lines).
**GHI:** không hole thêm.

## Vòng 3 — Hysteresis: timer reset + trạng thái committed trong sample (§2)

**Đọc:** delta §2 + `sim.ts:2414-2445` (byLine set) + `LineHoldEntry`
(`line-hold.ts:541-545`) + recorder `noteCycle`.

**Hole 3 (thiếu luật reset):** delta §2 nói "lúc commit: đổi committed state,
ghi transition" nhưng không nói `sinceTick` / `candidateSinceTick` reset về
gì. Nếu `sinceTick` không reset về tick commit, `ticksInState` truyền vào
`lineState()` ở cycle sau sẽ tính từ tick của trạng thái CŨ (sai — line vừa
đổi trạng thái mà ticksInState vẫn lớn). **SỬA:** thêm luật reset vào §2: lúc
commit, `sinceTick = candidateSinceTick = tick commit`; lúc hủy candidate
(quay về committed), `candidate = committed state`,
`candidateSinceTick = tick hiện tại` (để lần candidate sau tính từ đó).

**Hole 4 (thiếu luật sample = committed):** delta không nói rõ `samples`
đẩy vào recorder mang trạng thái nào. Với hysteresis, `lineHoldTick` tính
trạng thái thô rồi mới commit — sample phải mang COMMITTED state (không phải
thô), nếu không D9/T3 đọc trạng thái chưa commit và flicker "đo được" vẫn
là flicker thô. **SỬA:** thêm vào §2: `samples.push` dùng committed state;
trạng thái thô chỉ tồn tại trong biến cục bộ của cycle, không vào trace.
(D9 đọc committed samples — đúng định nghĩa D9 literal.)

**Kiểm ngoại lệ freeze/switch (không hole):** freeze không chạy timer +
switch hủy candidate — đã có trong delta §2, đối chiếu code: frozen cycle
không re-evaluate state (sim.ts:2408-2413) và không advance lastPhase
(:2467-2469) — tương thích. **GHI:** không hole thêm.

## Vòng 4 — Hysteresis và rest-defence warning + D9 (§2/§4)

**Đọc:** delta §2 + §4 + `sim.ts:2432-2445` (warning) + `d9LiteralFromSamples`
(`line-hold.ts:752-830`).

**Hole 5 (warning phải phát khi commit — chưa ghi rõ):** delta §2 nói
"rest-defence warning chỉ phát khi commit" nhưng không nói `from`/`to` của
warning là gì. Warning ghi `from` = committed cũ, `to` = NGẮT-đứt (committed
mới) — không phải candidate. **SỬA:** thêm một câu vào §2: warning
`from`/`to` là committed → committed; candidate NGẮT-đứt chưa commit thì
không warning (tránh báo động giả từ flicker).

**Hole 6 (D9 + hysteresis — cần nói rõ cặp nào được tính):** D9 literal lấy
cặp (t, t+6) từ committed samples, sample đầu CĂNG/CHÙNG. Với hysteresis,
một line có thể ở trạng thái thô CĂNG nhưng committed vẫn GIỮ — pull trong
`lineHoldTick` dùng committed state (`linePull(lines, gPull)` với `lines` từ
viewLines mang committed state — kiểm code sim.ts:2473-2482: `pull` tính từ
`lines` đã push với `state` = committed). D9 đúng vì nó đo pull thực đã áp
(theo committed). **SỬA:** thêm vào §2: D9 không đổi — pull áp theo committed
state nên cặp D9 (committed CĂNG/CHÙNG → sample sau 6 tick) vẫn đúng định
nghĩa literal; không cần sửa `d9LiteralFromSamples`.

**GHI:** không hole thêm.

## Vòng 5 — P-b dedup + blind spot 6 tick (§5.1)

**Đọc:** delta §5.1 + `sim.ts:862-905` (updateAnticipation) + `:2221-2272`
(decide site) + `LineHoldState` (`line-hold.ts:547-561`).

**Hole 7 (thiếu định nghĩa snapshot):** delta §5.1 nói "giữ snapshot
membership của store ở cycle trước (trong LineHoldState — thêm field)" nhưng
không nói snapshot là tập khóa gì và cập nhật khi nào. Store giữ player refs
(live object — không được đưa vào prediction; quy tắc plain-identity của
`LinePrediction`/`RunLogEntry`). **SỬA:** thêm vào §5.1: snapshot là
`Set<string>` khóa `name|side` (đúng quy tắc plain-identity); cập nhật MỖI
chu kỳ lineHoldTick (sau khi diff xong), không chỉ khi store đổi — vì store
có thể đổi giữa các cycle qua micro-tick.

**Hole 8 (blind spot — PHẢI GHI, chưa có trong delta):** store cập nhật ở
carrier micro-tick + decide (không đồng bộ với lineHoldTick 6 tick). Một
receiver vào store rồi ra trong < 6 tick sẽ KHÔNG BAO GIỜ xuất hiện trong
diff ở lineHoldTick → P-b của họ không sinh. Đây là giới hạn phủ (coverage),
không phải bug — nhưng delta phải ghi rõ để T4 không tuyên bố "mọi receiver
đều được đo". **SỬA:** thêm caveat vào §5.1: P-b chỉ sinh cho receiver còn
trong store tại một chu kỳ lineHoldTick; receiver vào-ra trong < 6 tick bị
miss (không đếm được bằng diff — muốn đếm phải log ở P1-side, ngoài ranh
giới §2A.3, không làm ở T4). Tỉ lệ miss ước lượng bằng cách so sánh số
prediction P-b với số lần `buildAnticipationStore` chạy (đếm bằng counter
đơn giản ở call site — không đổi logic store).
**GHI:** vòng 9 sẽ xem lại vị trí sinh (có thể dời về store-update site để
hết blind spot — quyết ở vòng 9, không quyết ở đây).

## Vòng 6 — P-c: tập neighbour + runner tự loại (§5.2)

**Đọc:** delta §5.2 + `LINE_GRAPH_4231` (DESIGN §1.3) + `sim.ts:1043`
(run-open site).

**Hole 9 (tập neighbour chưa định nghĩa):** delta §5.2 nói "line-neighbour
của runner (theo LINE_GRAPH_4231, kể cả line qua tam giác)" — nhưng không
nói phase/mirror lines có tính không. Phase line (GK—pivot lùi, pivot lùi—CB
xa) chỉ tồn tại ở một phase; mirror lines chỉ tồn tại ở một phase. Một
neighbour chỉ nối bằng phase line thì "chạy tới đón" là phản hồi theo phase
label, không phải theo mạng shape — trộn hai loại làm loãng định nghĩa P-c.
**SỬA:** tập neighbour = neighbour qua PERMANENT lines của runner (phase/
mirror lines loại ra). Runner KHÔNG tự dự đoán run của mình (runner đang
chạy — prediction là cho NGƯỜI KHÁC đón run). Một neighbour có thể giữ
nhiều P-c cùng lúc (một cho mỗi run đang mở).

**Hole 10 (bearing lấy ở đâu — chưa rõ):** delta nói bearing = bearing tới
intent target của runner nhưng không nói LẤY LÚC NÀO. `intentTarget` tính
theo intent hiện tại — đọc lại sau ở lineHoldTick (tới 6 tick sau) có thể đã
stale. **SỬA (ghi ở đây, áp chi tiết ở vòng 9):** bearing lấy TẠI run-open
site, không phải ở lineHoldTick.

## Vòng 7 — Gain flip: check-list explicit-config (§1)

**Đọc:** delta §1 + grep `lineHoldGPull` trên `engine/` + `engine/test/`.

**Hole 11 (chưa liệt kê nơi dùng default):** delta §1 nói "mọi chỗ truyền
tường minh giữ nguyên" nhưng không liệt kê chỗ nào truyền tường minh, chỗ
nào dùng default. Implementer flip xong mới phát hiện probe/test chạy ở gain
khác ý định thì A/B bị nhiễu. **SỬA:** thêm check-list vào §1 — implementer
grep `lineHoldGPull` TRƯỚC khi flip: `measure-line-hold-ab.ts` truyền gain
tường minh (không đổi); `probe-t3-perline.ts` KHÔNG truyền → sau flip chạy
ở 0.25, tức đo đúng config shipped (đó là ý định — T4 re-measure đo config
shipped); test Sim trong `line-hold.test.ts` + contract tests trong
`sim.test.ts` dùng default → phải pass ở 0.25 (cổng suite kiểm).
**GHI:** không hole thêm.

## Vòng 8 — D7: cửa sổ 150 + chỉ permanent lines (§6)

**Đọc:** delta §6 + DESIGN §3.6 (attack regime 0-300 tick, def burst
0-240 tick) + `phaseAt` (300/240/150) + ma trận §3.8.

**Hole 12 (chưa giải thích vì sao 150):** delta §6 nói "150 ticks =
`phaseAt`'s own window" nhưng DESIGN §3.6 cho attack regime 0-300 và def
burst 0-240 — đọc lướt sẽ hỏi "sao không 300/240?". Cần nói rõ: `phaseAt`
chỉ TRẢ phase transition trong 150 tick đầu, sau đó trả phase ổn định —
một switch vào attacking_transition được giới hạn bởi chính switch thứ hai
ở +150 vào phase ổn định. Cửa sổ D7 = đúng khoảng đời của phase transition.
**SỬA:** thêm câu giải thích vào §6.

**Hole 13 (phase/mirror lines làm phồng D7):** D7 đếm "tổng số transition
trong cửa sổ" — phase/mirror lines đổi trạng thái khi phase đổi THEO ĐỊNH
NGHĨA (trạng thái của chúng là hàm trực tiếp của nhãn phase). Đếm chúng là
đếm tính hiển nhiên, không phải phản hồi shape — D7 sẽ luôn cao giả.
**SỬA:** D7 chỉ tính PERMANENT lines; phase/mirror lines loại ra khỏi cả tử
số lẫn mẫu số.

## Vòng 9 — Vị trí sinh prediction: dời khỏi lineHoldTick (§5.1/§5.2)

**Đọc:** delta §5 + code đã kiểm: `updateAnticipation` có đúng 2 call site
(`sim.ts:2272` carrier micro-tick + `:3833` decide() — grep xác nhận); cả
hai site đều có `scored` + `target` trong scope (`:2272` `const { target,
scored } = ...`; `:3833` `const { target, lead, scored, targetEst } = ...`);
run-open site `sim.ts:1043` (cùng class Sim, `kind` = run kind,
`p.offBallIntent.kind` = intent hiện tại đã issue ở micro-decide).

**Hole 14 (P-b sinh sai chỗ — blind spot của vòng 5 được GIẢI QUYẾT):**
sinh P-b bằng diff trong lineHoldTick (vòng 5) để lại blind spot < 6 tick.
Đúng chỗ sinh là TẠI call site của `updateAnticipation` — store đổi lúc nào
thì sinh lúc đó. Hook tại cả 2 call site: đọc membership cũ (trước khi gọi),
gọi `updateAnticipation`, đọc membership mới (sau khi gọi), diff → member
mới sinh 1 prediction; đónPosition lấy từ `scored` đang trong scope. Hook
chỉ ĐỌC membership + tạo `LinePrediction` — KHÔNG sửa logic store, cap hay
scoring (§2A.3 giữ nguyên); cùng loại với hook §6.2, không phải sửa TRONG
`updateAnticipation`. **SỬA:** viết lại trigger §5.1 theo vị trí sinh mới;
xóa caveat blind spot của vòng 5 (được giải quyết); giữ snapshot membership
(khóa `name|side`) cập nhật sau mỗi lần diff ở call site; tỉ lệ miss = 0
theo thiết kế (mọi lần đổi store đều qua 2 site này — implementer grep lại,
nếu có site thứ ba thì hook đủ).
**Hole 15 (P-c sinh sai chỗ):** bearing phải lấy TẠI run-open site
(`sim.ts:1043`) — `intentTarget(runner, runner.offBallIntent.kind, tick)`
đánh giá đúng lúc run mở; `lineHoldTick` chỉ ĐỌC predictions (vòng
resolution đã có), không sinh P-b/P-c. Nếu `offBallIntent` null (chưa issue
intent) → `pcMissingTarget` + skip (giữ luật vòng 6). **SỬA:** viết lại
§5.2 theo vị trí sinh mới + tập neighbour permanent (vòng 6).

## Vòng 10 — Nhất quán cuối: cổng flicker, vector §3, trace LH-06 (§2/§3/§9)

**Đọc:** toàn bộ delta sau 9 vòng + MEASURE-LINE-HOLD.md (T3: flicker
42.1%).

**Hole 16 (MÂU THUẪN cổng — nghiêm trọng):** §2 viết tiêu chí fail "flicker
rate sau N vẫn > 10%", nhưng §9 viết "< 10% là mục tiêu đo, không phải cổng
cứng". Hai mục nói ngược nhau — implementer/QC không biết đâu là cổng.
**SỬA:** khớp hai mục — cổng cứng §2: flicker > 50% tỉ lệ v1 là fail
(42.1% → > 21% fail; ngưỡng tương đối theo baseline, không phải số bịa về
cầu thủ). Mục tiêu < 10% ở §9 là aspiration (báo số, không gating).

**Kiểm lại vector §3 sau sửa R1 (không hole):** LB [25,10]→[45,11]:
dx=+20, dy=+1 ✓. RB [25,58]→[45,57]: dx=+20, dy=−1 ✓. LDM build_up
[38,34]→[24,34]: dx=−14 ✓. LDM defence [38,34]→[38,26]: dy=−8 ✓. RDM
defence [52,34]→[52,42]: dy=+8 ✓. Tất cả khớp test vector đã sửa ở vòng 1.
**GHI:** không hole.

**Hole 17 (traceability LH-06 chưa nói rõ partial):** §9 map LH-06 → §5
nhưng không ghi rõ LH-06 chỉ COVER MỘT PHẦN ở T4 (P-a hoãn, B-24). Người
đọc bảng có thể tưởng LH-06 xong. **SỬA:** thêm "LH-06 COVER MỘT PHẦN ở T4
(P-a hoãn, B-24)" vào hàng traceability.

**Kiểm C14 5 thành phần (không hole):** mỗi luật trong delta có đủ 5 thành
phần (element / condition / action / validation / status) — spot-check §2
(hysteresis: element §2, condition flicker 42.1%, action commit rule,
validation flicker metric + A/B, status fail criteria) ✓; §3 (element §3,
condition T3 finding #1/#2, action bảng 7 ô, validation test vector + probe
T3, status mục tiêu đo) ✓; §5 (element §5, condition F-02 = 0 prediction,
action trigger, validation đếm P-b/P-c + phân phối, status B-24) ✓.
**GHI:** không hole thêm.

## Kết luận LAP-10X-T4

10/10 vòng đã chạy, 17 hole tìm được (1 nghiêm trọng: stacking FB vòng 1;
1 mâu thuẫn cổng: vòng 10; còn lại là thiếu luật/chưa định nghĩa/chưa giải
thích). Tất cả 17 đã sửa vào `DESIGN-T4-DELTA.md` trong đúng vòng tìm ra
nó. Delta sẵn sàng đưa design QC độc lập (không tự approve).

## Bổ sung lúc áp sửa (sau vòng 10 — ghi thật, không giấu)

Lúc áp các sửa vào delta, phát hiện thêm 3 chỗ còn sót "5 ô" trong §3
(Cách thực thi / Tiêu chí fail / Bằng chứng verify — LAP R1 chỉ sửa bảng +
vector + hàng B-19, bỏ sót 3 chỗ này). Đã sửa cả 3 thành "7 ô". Đây là lỗi
của vòng 1 (không quét hết file sau khi đổi số ô) — ghi lại để lần sau mỗi
vòng đổi số lượng đều grep toàn file. Không tính là vòng 11 (không phải hole
mới về thiết kế, chỉ là sót áp sửa); QC độc lập vẫn kiểm lại toàn bộ delta.
