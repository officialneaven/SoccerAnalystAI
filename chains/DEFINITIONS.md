# DEFINITIONS — Catalog định nghĩa của 3 chain (chuẩn HOÀN THIỆN)

Sprint siết định nghĩa theo lệnh Danny 2026-10-31: **không từ mơ hồ
nào sống sót.** Mỗi định nghĩa dưới đây đạt chuẩn: chính xác (đo
bằng dữ liệu nào), có ngưỡng số + nguồn (hoặc ghi rõ PROVISIONAL +
lý do), có quy tắc BLANK khi thiếu dữ liệu (file 62 test 7), có ví
dụ đúng/sai từ timeline thật hoặc mẫu. Từ không kèm ngưỡng đo
("tốt", "thoáng", "hiệu quả", "gần") mà đứng một mình thì coi là
CHƯA XONG — xem mục CHƯA XONG, không ghi là xong.

Phạm vi: catalog này là **chuẩn của tầng chains**. Các file gốc
(file 54/61/34/55/62, atlas, analysis-modules) KHÔNG bị sửa trong
sprint này (tầng chains không được viết vào đó); mục "Siết so với
bản cũ" ghi rõ chỗ nào chains siết chặt hơn bản cũ và dùng bản
siết cho chain — việc áp ngược lên file gốc chờ quyết riêng.
Code trong `chains/` phản ánh đúng catalog này; test kiểm chứng
từng định nghĩa có test được (xem cuối file).

Quy ước đọc bảng: **Đo** = đo bằng dữ liệu nào; **Ngưỡng** = số +
nguồn; **BLANK khi** = điều kiện ra BLANK (không bao giờ đoán);
**Ví dụ** = số thật từ 2 timeline đã chạy (thật = SoccerTrack
117093, mẫu = mu-bou-sample-buildup-10s, SAMPLE_ONLY).

---

## PHASE OF PLAY — mục định nghĩa đầu tiên (khung đọc tình hình)

Phase không phải nhãn trang trí: nó là cái KHUNG (lens) mà mọi
tầng khác đọc tình hình qua nó. Cùng một dữ liệu thô nhưng khác
phase thì hệ thống phải hiểu khác nhau. Phase là input ĐẦU TIÊN
của mọi chain: snapshot mang `phase` (detected trước, label
frame làm fallback, `phase_source` ghi rõ nguồn nào) và mọi
thought/condition/evaluation đều mang phase theo.

### 5 LUẬT PHASE (Danny chốt 2026-10-31, GHI ĐÈ mọi giả định cũ)

**LUẬT 1 — KHÔNG SUY NGƯỢC.** Có đội phòng thủ KHÔNG có nghĩa
đội kia đang tấn công. Cấm suy trạng thái đội B từ trạng thái đội
A bằng phủ định đơn giản (thủ → công). Trạng thái mỗi đội được
nhận diện từ dữ liệu của CHÍNH đội đó: vị trí cầu thủ đội đó,
lần chạm bóng của đội đó, thời gian mất/giành bóng của đội đó,
vai trò restart của đội đó. Đặc biệt: defensive state được key
theo thời gian MẤT BÓNG CỦA CHÍNH ĐỘI ĐÓ (own loss time), không
phải theo nhãn phase của đối thủ. Timeline possession là fact
cấp trận đấu; loss event thuộc về đội mất — đó không phải suy
ngược.

**LUẬT 2 — KHÔNG TRÙNG TRẠNG THÁI.** Hai đội KHÔNG BAO GIỜ ở
cùng một phase state cùng lúc — không cùng thủ, không cùng công.
Trùng trạng thái là không thể. Vì vậy phase được mô hình hoá ở
cấp độ TRẬN ĐẤU dưới dạng CẶP BẤT ĐỐI XỨNG (state_A, state_B)
với state_A ≠ state_B LUÔN LUÔN đúng. Đơn vị của catalog là CẶP
(PAIR_CATALOG), không phải nhãn độc lập từng đội. Module ENFORCE
ràng buộc này: `detectMatchPhase` THROW (lỗi detector) khi cho ra
cặp trùng thay vì xuất cặp trùng — trùng là lỗi luật nhận diện,
phải sửa luật, không được xuất ra. (BLANK không phải state: cặp
(null, null) nghĩa là "chưa xác định", không phải "cùng state",
và được phép.)

**LUẬT 3 — NÉM BIÊN VÀO SÂN = BUILD-UP RỒI MỚI SWITCH.**
Throw-in đưa bóng vào cuộc thì phase trở thành build-up TRƯỚC,
sau đó mới switch sang trạng thái khác. Build-up là trạng thái
VÀO sau ném biên, không phải đích đến. Chuỗi bắt buộc: restart →
build-up → trạng thái tiếp theo. Không được nhảy thẳng từ ném
biên sang final-third / progression / attacking_transition, kể cả
khi quả ném biên ở sâu trong 1/3 cuối.

**LUẬT 4 — THỦ MÔN PHÁT BÓNG = BUILD-UP.** Goal kick của thủ môn
cũng là build-up (cùng luật như ném biên: vào build-up trước rồi
mới switch). Mở rộng: MỌI restart (kickoff, free kick, corner,
penalty) đều vào build-up trước rồi mới switch.

**LUẬT 5 — NGUYÊN TẮC BAO TRÙM: BÓNG ĐÁ NHIỀU HƠN MÔ HÌNH
CÔNG/THỦ NHỊ PHÂN — CẦN HỌC TẤT CẢ.** Catalog phase không được
đóng khung trước bằng logic ghế bành rồi ép dữ liệu vào; mọi
state phải được học từ trận thật, kể cả state chưa có tên.
Trường hợp khó phải giải quyết bằng bằng chứng trận đấu, không
bằng suy luận. Ví dụ bóng lỏng/tranh chấp: mô hình cũ cho ra "cả
hai cùng tranh chấp" thì đó vi phạm Luật 2 — phải mô hình hoá lại
dưới dạng cặp bất đối xứng (contest_press / contest_shield, xác
định từ khoảng cách + closing) hoặc, khi bằng chứng không tách
được hai đội, dưới dạng UNNAMED OBSERVATION (ghi evidence, không
ép nhãn). Các state đặt tên ở đây đều là PROVISIONAL cho tới khi
được N=3 đoạn trận thật độc lập xác lập (luật file 56); riêng cặp
contest hiện mới có test tổng hợp + 0 đoạn thật quan sát được
(xem validation cuối mục) — CHƯA established.

### Mô hình nhận diện (thứ tự áp dụng, cho một đội tại thời điểm t)

1. **Bóng chết?** Event cuối cùng ≤ t là stoppage (out / goal)
   và chưa có restart execution → cặp restart: đội lấy restart =
   restart_taking, đội còn lại = restart_defending. Taking team
   xác định từ event: out → đội NGƯỢC với OUT actor (PROVISIONAL:
   BAS OUT actor = người chạm cuối đưa bóng ra — dù là goal kick
   hay throw-in thì đội lấy bóng vẫn là đội KHÔNG đưa bóng ra);
   goal → đội NGƯỢC với người ghi bàn (đội thua kickoff).
2. **Bóng null tại frame?** → BLANK (không bao giờ mang possession
   qua blind gap; possession_team hiển thị cũng null, không dùng
   last carrier cũ).
3. **Post-restart window?** Event cuối cùng ≤ t là restart
   execution (throw in / corner / penalty / goal kick / free kick)
   hoặc là open-play action đầu tiên sau stoppage (khi execution
   không được ghi nhãn) → đội lấy restart = build_up (Luật 3/4),
   đội còn lại = defensive_organization (stoppage RESET transition
   window — đồng hồ counterpress không sống qua bóng chết).
   Window kéo dài tới event tiếp theo — đó là "switch".
   Truncation caveat: nếu timeline kết thúc trong window mà không
   có event tiếp theo, build_up kéo tới hết frame quan sát được
   (giới hạn dữ liệu, không phải claim play ở mãi build-up).
4. **Contest?** Bóng open sau defensive action (header / tackle /
   block), không ai trong 3.0 m, ≥ 0.5 s từ action đó → cặp
   contest_press / contest_shield (xác định: đội dẫn khoảng cách
   ≥ 1.0 m, hoặc đội duy nhất đang closing ≥ 0.5 m trong 0.3 s) —
   hoặc BLANK + unnamed observation khi bằng chứng không tách
   được hai đội.
5. **Open play.** Possession team theo STABLE POSSESSION RULE:
   đội của cầu thủ cuối cùng được quan sát trong 3.0 m của bóng
   với tư cách nearest body, mang tiếp qua bóng bay và frame
   ball-null cho tới khi đội kia có cầu thủ trong reach. (Thay
   nearest-body-mỗi-frame cũ — flicker trong lúc bóng bay làm
   phase lật qua lại từng frame.) Đội cầm bóng → possession-side
   state (transition window từ OPEN-PLAY regain + zone); đội còn
   lại → defensive-side state theo OWN loss time.
   - Transition window chỉ tính từ OPEN-PLAY regain/loss: flip
     carrier do restart action gây ra (vd frame ném biên cho thấy
     đội ném trong reach) bị LOẠI khỏi regain/loss — nếu không,
     ném biên sâu trong final-third sẽ fake ra attacking_transition
     thay vì build-up → switch (file 61: restart không mở
     transition window).
   - Entry đầu tiên của possession timeline là quan sát ban đầu,
     KHÔNG phải regain — lastRegain bỏ qua nó (nếu không, mọi
     timeline đều fake một transition window ngay từ đầu).

### Catalog: 10 state + PAIR CATALOG (đơn vị là cặp)

| State | Lens | Định nghĩa | Nhận diện |
|---|---|---|---|
| build_up | possession | Cầm bóng triển khai ở sân nhà — VÀ là entry state sau mọi restart (Luật 3/4) | Carrier team + ball attackX < 36.7 + ngoài window, HOẶC post-restart window |
| progression | possession | Cầm bóng đi qua 1/3 giữa | 36.7 ≤ ball attackX < 73.3 + ngoài window + ngoài post-restart window |
| final_third | possession | Tấn công ở 1/3 cuối (có tổ chức, không phải transition) | ball attackX ≥ 73.3 + ngoài window + ngoài post-restart window |
| attacking_transition | possession | Trong 5 s sau OPEN-PLAY regain VÀ đang tiến lên — cửa sổ phản công | Từ lúc regain ≤ 5 s VÀ ball attackX > lúc regain + 2 m. Trong window mà KHÔNG tiến → zone phase (luật file 61) |
| defensive_transition | defensive | Vừa mất bóng, trong 5 s sau OWN loss — cửa sổ counterpress | Không cầm bóng VÀ từ OWN loss ≤ 5 s |
| defensive_organization | defensive | Không cầm bóng, shape ổn định | Không cầm bóng VÀ (own loss > 5 s HOẶC chưa từng mất HOẶC post-restart) |
| contest_press | contest | Đội đầu tiên tới bóng lỏng (PROVISIONAL, N=3 pending) | Bóng open sau defensive action + đội dẫn khoảng cách ≥ 1.0 m hoặc duy nhất closing |
| contest_shield | contest | Đội còn lại trong contest: goal-side, giữ shape (PROVISIONAL) | Đội KHÔNG phải contest_press trong contest moment |
| restart_taking | dead-ball | Đội lấy restart khi bóng chết | Từ restart event (xem mục 1) |
| restart_defending | dead-ball | Đội thủ restart khi bóng chết | Đội KHÔNG phải taking team trong dead-ball moment |

PAIR CATALOG (các cặp hợp lệ — mọi cặp khác đều impossible hoặc
cấm):
(build_up, defensive_organization), (build_up, defensive_transition),
(progression, defensive_organization), (progression, defensive_transition),
(final_third, defensive_organization), (final_third, defensive_transition),
(attacking_transition, defensive_transition) — counter vs counterpress:
cùng window 5 s nhưng STATE khác nhau nên Luật 2 vẫn đúng,
(contest_press, contest_shield) — hoặc mirror,
(restart_taking, restart_defending) — hoặc mirror.
IMPOSSIBLE: (attacking_transition, defensive_organization) — mâu
thuẫn window (defence ổn định > 5 s thì counter window cũng hết).
CẤM: (X, X) với mọi X. SUPERSEDED: (set_piece, set_piece) — mô
hình cũ (cả hai đội cùng set_piece) vi phạm Luật 2, đã thay bằng
restart pair; chuỗi 'set_piece' chỉ còn là legacy lens entry để
lookup cũ không crash, detection KHÔNG BAO GIỜ trả nó.

Quyết gộp/tách (lý do ghi rõ):
- TÁCH theo zone (file 55/61 thirds): build_up / progression /
  final_third — đo được bằng ball attackX.
- TÁCH transition theo lens: attacking vs defensive — cùng window
  5 s nhưng quyết định ngược nhau (phản công vs counterpress).
- GIỮ defensive_organization là MỘT phase: tách low/mid/high block
  đo được về nguyên tắc (defensive line attackX) nhưng không có
  ngưỡng đã validate — split RESERVED, không bịa ngưỡng.
- GỘP counterpress VÀO defensive_transition: counterpress là CÁI
  defensive_transition LÀM trong 5 s đầu, không phải phase riêng.
- GỘP "attacking organization" VÀO final_third.
- SET_PIECE cũ (MỘT phase cho cả hai đội) BỊ THAY bằng restart
  pair — vì Luật 2. Restart_type (throw-in / free kick / corner /
  penalty / goal kick) là thuộc tính của restart event, không phải
  phase.

### Lens: mỗi state thay đổi cách nhìn nhận thế nào

| State | Risk acceptance | Pass guidance | Press guidance | Tackle guidance |
|---|---|---|---|---|
| build_up | low | Safety first — ngang/về sau chấp nhận được, lên trước chỉ qua lane thoáng | Khi bị pressing: chơi xuyên qua hoặc vượt qua pressing, không chơi vào nó | Tránh lao vào — giữ shape |
| progression | medium | Lên trước khi lane thoáng, recycle khi không | Press phía bóng, cắt lane về | Xoạc quyết liệt ở giữa sân là weighable |
| final_third | high | Final ball low-percentage là weighable — hỏng một đường chọc khe thì chấp nhận được | High press lên GK/CB distribution là tập trigger | Xoạc quyết liệt là weighable; foul risk gần box được ghi chú |
| attacking_transition | highest | Forward first, tốc độ hơn an toàn — window đóng trong vài giây | Không áp dụng (đội đang có bóng) | Không áp dụng |
| defensive_transition | high | Không áp dụng (đội không có bóng) | Counterpress NGAY — trigger CHÍNH LÀ lần mất bóng (delay 0 s) | Tactical foul chặn phản công là weighable làm option (Laws xử bản thân pha foul, không xử intent) |
| defensive_organization | low | Không áp dụng | Trigger CÓ ĐIỀU KIỆN: bẫy biên, chạm bóng hỏng, chuyền về bị pressing | Containment hơn lao vào — đừng để bị qua mặt |
| contest_press | high | Không áp dụng — chưa có possession, thắng bóng trước | First to the ball — close distance, win the contest | Committed challenge weighable — đây CHÍNH LÀ contest |
| contest_shield | medium | Không áp dụng — chưa có possession, shape trước | Giữ goal-side shape trong khi đối thủ press bóng — đừng lao qua bóng | Containment — stay goal-side |
| restart_taking | scripted | Routine, không phải risk open-play | Không áp dụng — bóng chết | Không áp dụng |
| restart_defending | scripted | Không áp dụng — bóng chết | Marking / zonal duties (không đo được từ tracking) | Không áp dụng |

### Cùng một tình huống thô, đọc khác theo phase (BẮT BUỘC có ví dụ)

1. **Chuyền ngang.** Build-up + circulation → giữ
   "circulation — keeps shape, sterile by design" (không phải
   thất bại, không phải escape). Final-third + under pressure +
   không advancing → PHÂN LOẠI LẠI thành "escape — survival"
   (T1 đã quyết 2026-10-31, xem dưới). Attacking transition +
   advancing → phân loại lại thành "transition — opens the
   counter" (dù zone class là gì).
2. **Pressing trigger.** Defensive transition: trigger là lần
   mất bóng (0 s delay, không cần cue nào khác).
   Defensive organization: trigger là cue — bẫy biên, chạm bóng
   hỏng, chuyền về bị pressing. Cùng một đội, cùng một đối thủ,
   khác phase thì trigger khác — hệ thống không được dùng một
   trigger chung cho mọi phase.
3. **Ngưỡng chấp nhận rủi ro.** Build-up: đường chuyền lên
   trước vào pressing là risky và bị hạ hạng (risk low).
   Final-third: cùng đường chuyền đó vẫn risky nhưng được
   phase fit `fits` (risk high) — evaluation xếp nó cao hơn
   (tier 2 thay vì tier 3). Attacking transition: tốc độ hơn an
   toàn — forward first ngay cả khi lane chưa thoáng hẳn.
4. **Tackle.** Defensive organization: containment hơn lao vào
   (đừng để bị qua mặt). Defensive transition: tactical foul
   chặn phản công là option weighable (ghi rõ Laws xử pha foul).
5. **Restart.** Cùng một quả bóng ở sâu trong final third: nếu
   là open play thì đọc là final_third; nếu vừa ném biên vào thì
   đọc là build_up (Luật 3) — cùng tọa độ, khác phase, khác cách
   đánh giá rủi ro (build_up risk low: safety first, không được
   đọc như một đợt tấn công đã thiết lập).

### T1 — DECIDED 2026-10-31 by Danny: PHASE RECLASSIFIES THE CLASS

Ví dụ Danny nêu: "chuyền ngang ở final-third dưới áp lực là
escape". File 61 phân loại chuyền đó là final-third (ưu tiên 2:
vùng final), kèm flag pressing — ESCAPE class chỉ dành cho
pressing + sân nhà + không advancing. Quyết định của Danny
ngày 2026-10-31: **phase PHÂN LOẠI LẠI class** — class trong
chains outputs là class đã điều chỉnh theo phase (`class`),
còn class file 61 gốc luôn được giữ lại làm `class_file61`
để audit/so sánh, không bao giờ bị vứt bỏ.

Nguyên tắc: class phải phản ánh CHỨC NĂNG của đường chuyền
trong tình huống phase đó — survival vs chance creation vs
shape-keeping vs counter opening — không chỉ vùng sân.
`reclassifyPassClass()` trong `phase-of-play.js` là CHỦ DUY
NHẤT của bảng mapping (ordered rules, first match wins);
`readPassThroughPhase()` gọi nó và thêm `reading` (tên class
đã điều chỉnh trong open play) + risk acceptance. Không module
nào khác được tự viết mapping phase-class riêng. Inputs chỉ
dùng số đo: base class file 61, underPressure (đối thủ gần
nhất ≤ 3 m, input file 61), advancing (tiến ≥ 10 m, file 50).
UnderPressure/advancing không đo được thì coi là KHÔNG đo
(fail-closed: luật survival/counter cần measurement thật,
không bao giờ suy từ thiếu dữ liệu).

Bảng mapping đầy đủ (thứ tự ưu tiên từ trên xuống, rule đầu
tiên khớp thì thắng; `giữ` = class = base, reclassified false):

| # | Điều kiện (base × phase × pressure × advancing) | Kết quả | Lý do |
|---|---|---|---|
| 1 | base null | class null | Không có base đo được — không đoán |
| 2 | phase restart_taking / restart_defending / set_piece | giữ | Bóng chết: routine, không phải chức năng open-play |
| 3 | phase contest_press / contest_shield | giữ | Chưa có possession — không có phase class nào áp dụng |
| 4 | phase defensive_transition / defensive_organization + pass event | giữ | Mismatch: pass hàm ý possession — nhãn phase sai, flag lên, không phân loại lại trên nhãn sai |
| 5 | phase unknown (không có lens) | giữ | Không có phase thì không reframe được |
| 6 | **phase final_third + pressed + !advancing, base ∉ {transition, escape}** | **→ escape** | **T1 ANCHOR (bắt buộc): chức năng là survival, không phải chance creation** |
| 7 | phase attacking_transition + advancing, base ∉ {transition, escape} | → transition | Counter window: advancing pass chức năng là mở phản công, bất kể zone class |
| 8 | phase attacking_transition + !advancing | giữ | Không advancing thì không mở được counter |
| 9 | phase final_third + advancing | giữ | Advancing final-third là penetration attempt, không phải survival |
| 10 | phase final_third + !advancing + !pressed | giữ | Không áp lực thì là probing/keeping, không phải survival — survival cần áp lực |
| 11 | base transition | giữ | Transition là window class (regain window), không phải zone class — phase zone không override |
| 12 | base escape | giữ | Escape đã là survival đo bởi file 61 — phase-independent |
| 13 | phase build_up + base circulation | giữ | Giữ shape, sterile by design |
| 14 | phase build_up + base build-up | giữ | Chức năng own-third khớp phase |
| 15 | phase progression + base progression | giữ | Chức năng advancing midfield khớp phase |
| 16 | phase progression + base circulation | giữ | Recycle / giữ shape ở midfield |
| 17 | base zone class ≠ phase zone (build-up/progression/final-third) | giữ | Lệch zone gần biên là scale artifact (110 m file 61 vs 105 m GSR, tới 2.5 m) — giữ base, ghi lệch, không đoán |
| 18 | còn lại (fallback) | giữ | Không rule nào khớp — giữ base, không đoán |

Những gì KHÔNG đổi theo quyết định này:
- **File 61 doctrine không đổi.** `analysis-modules/pass-classifier.js`
  vẫn đo base class y như cũ (escape chỉ khi pressing + sân nhà
  + không advancing; final zone → final-third). Reclassification
  chỉ sống trong chains/ (tầng brain, nơi phase sống).
- **Đưa mapping ngược lên file 61 là quyết định riêng sau này,
  chưa làm ở đây.** Chains outputs mang cả hai class nên việc
  đó (nếu ba quyết sau) có dữ liệu audit đầy đủ.
- **Pipeline là consumer production đầu tiên của adjusted class.**
  Trước T1, không module chains nào đọc pass class (chỉ test
  gọi `readPassThroughPhase`); pipeline nay gắn `pass_class`
  vào mỗi iteration có pass event (base từ classifier, phase
  là phase đội của passer tại event, pressure/advancing từ
  inputs đã đo của classifier — không tự đo lại). Event không
  phải pass thì `pass_class` null, không đoán class.

### Luật chuyển phase (phase transition chain, cấp độ CẶP)

| Từ (cặp) | Tín hiệu (đo được) | Sang (cặp) |
|---|---|---|
| (build_up, defensive_*) | ball attackX vượt 36.7 lên (possession side) | (progression, defensive_*) |
| (progression, defensive_*) | ball attackX vượt 73.3 lên | (final_third, defensive_*) |
| (progression, defensive_*) | ball attackX vượt 36.7 xuống | (build_up, defensive_*) |
| (final_third, defensive_*) | ball attackX vượt 73.3 xuống | (progression, defensive_*) |
| (*, defensive_organization) | open-play regain + advancing trong 5 s | (attacking_transition, defensive_transition) |
| (attacking_transition, defensive_transition) | window hết (> 5 s) | (zone phase theo ball zone, defensive_organization) |
| (zone, defensive_organization) | possession lost (open play) | sides flip: loser → defensive_transition |
| (defensive_transition, *) | window hết (> 5 s) | (defensive_organization, *) |
| cặp open-play bất kỳ | stoppage event (out / goal) | (restart_taking, restart_defending) |
| (restart_taking, restart_defending) | restart execution (throw in / corner / penalty / goal kick / free kick) HOẶC open-play action đầu tiên khi execution không được ghi nhãn (Luật 3/4) | (build_up, defensive_organization) — restart → build-up TRƯỚC, không bao giờ thẳng sang zone/transition |
| (build_up, defensive_organization) [post-restart] | event tiếp theo sau restart action (switch) | (zone phase theo ball zone, defensive_*) nếu giữ bóng; (defensive_transition, *) nếu mất ngay |
| cặp open-play bất kỳ | bóng open bởi defensive action (header / tackle / block) + không ai trong 3.0 m ≥ 0.5 s | (contest_press, contest_shield) |
| (contest_press, contest_shield) | một cầu thủ vào trong 3.0 m của bóng với tư cách nearest body (carrier established) | (zone/transition theo zone+window, defensive theo own loss time) |

Transitions quan sát bằng cách sample cặp tại mỗi event time
(`detectPhaseTransitions()`); signal suy từ thay đổi dữ liệu và
ghi rõ `signal_inference: 'derived'`. Signal "possession change"
được báo riêng — bản nháp cũ so phase của hai đội khác nhau rồi
ghi "ball zone crossing" là sai và đã sửa. Hai signal mới (sửa
trong đợt luật phase): ball-null → "phase BLANK (blind gap, không
phải đổi phase)"; defensive side organization → transition trong
khi possession team không đổi → "loss occurred between event
samples" (carrier flip rồi flip lại giữa hai event — event-time
samples không cho biết chính xác khi nào).

### Giới hạn nhận diện phase (trung thực)

- Possession xác định bằng stable rule (last within-reach contact
  mang tiếp), KHÔNG phải nearest-body-mỗi-frame — flicker trong
  lúc bóng bay đã được loại (đây là sửa U16 cũ: possession flicker
  đã fix; xem CHƯA XONG U16 mới).
- Contest identification vẫn nhạy với evidence: khoảng cách +
  closing trên lưới GSR thô; cặp contest là PROVISIONAL, cần N=3
  đoạn thật độc lập mới established.
- Stoppages không có stoppage event ghi nhãn (vd foul dẫn tới free
  kick mà không có event foul) là vô hình cho tới execution event
  — dead ball trước execution đó không detect được.
- Contest detection neo vào defensive-open EVENT: deflection không
  có event ghi nhãn thì không mở contest — đọc là possession-
  in-transit (giới hạn, xem U-mới).
- Transitions chỉ sample tại event time; phase trung gian giữa
  hai event không được liệt kê (xem U18).
- Zone dùng scale 110 m của file 61; GSR dài 105 m nên lệch tối
  đa 2.5 m ở hai đầu (caveat chung, xem mục zone).
- Frame-phase label fallback trong snapshot (phase_source='label')
  dùng vocabulary cũ (build_up/final_third) — chỉ để hiển thị,
  không phải detection, không qua Law 2 enforcement.

### Validation luật phase trên timeline thật (sau đợt luật mới)

Pair kiểm tra ở MỌI frame (155 frame): **0 violation** (Law 2).
Blank frames: 33 (= đúng 33 frame ball-null — nhất quán).
Unnamed observations: 0. Phân bố cặp: (final_third,
defensive_transition) 66 frame; (final_third,
defensive_organization) 17; (defensive_transition,
attacking_transition) 14 — counter pair thật (RIGHT phản công sau
header clearance trong khi LEFT counterpress); (defensive_transition,
build_up) 11; (defensive_organization, build_up) 2;
(restart_defending, restart_taking) 12 (từ OUT 14.28 tới hết
timeline); (null, null) 33.
Pair tại event: t=1.0 (null, null) — ball null; t=2.88 (LEFT
defensive_transition, RIGHT build_up); t=6.24–7.32 (LEFT
final_third, RIGHT defensive_transition); t=10.12 (LEFT
final_third, RIGHT defensive_organization) — window hết; t=11.96
(LEFT final_third, RIGHT defensive_transition) — defensive side
re-entered transition (loss giữa hai event sample); t=13.28 (null,
null) — ball null; t=14.28 (LEFT restart_defending, RIGHT
restart_taking) — OUT bởi LEFT_27 → RIGHT lấy restart.
**Contest pair KHÔNG xuất hiện trong đoạn thật này — và đó là
đúng, không phải bug:** đo trực tiếp cho thấy trong window sau
header (3.4–6.1 s) có 0 frame mà bóng xa mọi cầu thủ trên 3.0 m
(min nearest distance 0.00 m tại t=5.3 — luôn có người sát bóng).
Vì vậy contest pair hiện chỉ có test tổng hợp, CHƯA quan sát
được trên dữ liệu thật — vẫn PROVISIONAL, cần đoạn thật có bóng
lỏng thật sự mới established.
**Restart → build-up → switch CHƯA quan sát được trên đoạn thật
này** (OUT 14.28 là event cuối — restart không xảy ra trong dữ
liệu); chuỗi này được validate bằng test tổng hợp (throw-in sâu
trong final third vẫn build_up trước, rồi switch sang final_third
ở event tiếp theo; goal kick tương tự).

---

## 0. Thẻ nhận thức (epistemic) — dùng cho MỌI node

| Thẻ | Nghĩa chính xác | Khi dùng |
|---|---|---|
| MEASURED | Giá trị đọc verbatim từ dữ liệu (tọa độ frame, phase label, ball status) | PERCEIVE: vị trí, phase |
| DERIVED | Giá trị tính từ dữ liệu đo bằng quy tắc đã ghi (khoảng cách, zone, carrier = body gần bóng nhất) | PERCEIVE: khoảng cách, zone, carrier, under_pressure |
| INFERRED | Tái cấu trúc, không quan sát được — suy luận từ dữ liệu bằng quy tắc đã ghi, hai người có thể diễn đạt khác nhau nhưng quy tắc giống nhau thì kết quả giống nhau | Toàn bộ trace thought; INTERPRET; EVALUATE; WHY; rejected |
| RECORDED | Hành động đã xảy ra có ghi nhận (event timeline hoặc decision record của engine) — chỉ nâng cấp CHỌN, không nâng cấp LÝ DO | decide.choice_source khi có event/record |
| BLANK | Không đo được từ dữ liệu hiện có — không phải 0, không phải proxy, không phải đoán (file 62) | Mọi trường thiếu đầu vào |

Luật sắt: **thought không bao giờ là MEASURED.** Kể cả khi có
decision record, record chỉ nói WHAT (hành động nào), không nói
WHY — WHY và rejected luôn INFERRED. Trace thought tổng thể luôn
mang `epistemic: 'INFERRED'`, không có ngoại lệ.

---

## 1. CHAIN OF THOUGHT — PERCEIVE / INTERPRET / EVALUATE / DECIDE

| Thuật ngữ | Định nghĩa chính xác | Đo | Ngưỡng / Nguồn | BLANK khi | Ví dụ |
|---|---|---|---|---|---|
| PERCEIVE | Liệt kê những gì quan sát được trong snapshot, không phán xét, chưa có option | Frame row + ball + phase | — (liệt kê) | Ball null → các mục phụ thuộc bóng BLANK; energy và body orientation luôn BLANK (không có trong format timeline nào) | ĐÚNG: cross thật t=1.0 → ball_position BLANK (ball null), actor_position MEASURED. SAI: ghi "cầu thủ thấy khoảng trống" ở PERCEIVE — đó là INTERPRET, không phải quan sát |
| INTERPRET | Một nhãn tình huống duy nhất, suy từ PERCEIVE bằng quy tắc cố định | PERCEIVE | Quy tắc INTERPRET_PRIORITY (dưới) | Actor vắng mặt, hoặc ball null → situation `unknown` (không đoán vai trò) | ĐÚNG: header thật t=2.88 → `carrier with time in own` (GK là body gần bóng nhất lúc chạm đầu). SAI (bản nháp cũ): gán actor ball-null là "off-ball" — off-ball nghĩa là "bóng đã biết và ở chỗ khác", không phải "không biết bóng ở đâu" |
| INTERPRET_PRIORITY | Thứ tự ưu tiên nhãn: carrier > defending against carrier > goalkeeper > off-ball. Possession thắng nhãn vai trò | Snapshot | Chains (siết mới) | — | ĐÚNG: GK chạm đầu → carrier (vì đang giữ bóng), không phải "goalkeeper". SAI: ưu tiên vai trò trước possession → nhãn sai quyết định tiếp theo |
| EVALUATE | Mỗi option khả dĩ kèm: expectation sẽ bị chấm theo (file 54), risk, reward, viability | Snapshot + expectation từng action (mục 3) | Viability dưới | Situation unknown → KHÔNG option nào được cân (trả về rỗng), không bịa option | ĐÚNG: pass thật t=6.24 → option pass `risky` (đang bị pressing) với expectation `ball within 3.0 m of a teammate`. SAI: đánh giá shot khi không có xG/xGoT mà vẫn cho viability `viable` — shot luôn kèm ghi chú "quality unmeasurable" |
| Viability: viable | Option có expectation đo được và hình học ủng hộ | Snapshot | Theo từng option (mục 1a) | — | Pass khi có đồng đội và không bị pressing |
| Viability: risky | Làm được nhưng expectation đang bị đe dọa bởi một fact đã đo | Snapshot | Theo từng option | — | Pass thật t=6.24 và t=10.12: đều `risky` (nearest opponent 2.04 m / 1.72 m ≤ 3 m) nhưng vẫn được chọn và đều success |
| Viability: blocked | Option KHÔNG ĐÁNG CÂN dưới dạng option (ngoài tầm / sai vị trí / không có target) — KHÔNG PHẢI "không thể về mặt vật lý" | Snapshot | Theo từng option | — | Shot ngoài 30 m; cross khi không ở final third hoặc không wide |
| Viability: unknown | Expectation không đo được từ dữ liệu này | Snapshot | — | Luôn khi dữ liệu thiếu | Shot quality (không xG/xGoT); off-ball run (không có target chạy trong dữ liệu) |
| DECIDE | Hành động được chọn + WHY + các option bị loại kèm lý do | EVALUATE + event/record (nếu có) | — | Không có option viable/risky nào và không có record → choice null, ghi rõ "no choice reconstructed" | ĐÚNG: pass thật t=6.24 → choice pass (RECORDED), WHY tái cấu trúc từ option pass, rejected kèm lý do từng cái. SAI: ghi WHY như thể đo được từ tracking |
| choice_source | RECORDED = hành động có trong event/record; INFERRED = module tự chọn option tốt nhất | Event/record hoặc EVALUATE | — | — | Mọi thought trên timeline thật đều RECORDED (8/8); thought không record → INFERRED |
| applicability | `decision` = event là quyết định; `outcome-or-restart` = event là kết quả/khởi động lại (out/goal/free kick/throw in) — trace chỉ tái cấu trúc TÌNH HUỐNG, không có quyết định để tái cấu trúc | Nhãn action | UNGATED_ACTIONS (mục 3) | — | OUT thật t=14.28 → applicability `outcome-or-restart`, gates UNKNOWN (không phải BLOCKED) |

### 1a. Viability từng option (carrier)

| Option | viable khi | risky khi | blocked khi | unknown khi |
|---|---|---|---|---|
| pass | Có đồng đội và không bị pressing (nearest opp > 3 m) | Có đồng đội nhưng đang bị pressing (≤ 3 m) | — (pass luôn làm được về mặt vật lý) | Không có đồng đội trong frame |
| dribble | Nearest opp > 3 m (có khoảng trống) | Nearest opp ≤ 3 m (bắt đầu đã là duel) | — | Không có opponent row |
| cross | Final third VÀ wide (\|z\| ≥ 22 m) | Final third nhưng không wide | Không ở final third | — |
| shot | — (shot không bao giờ `viable` ở đây vì quality không đo được) | Trong 30 m và ở final third | Ngoài 30 m | Goal distance không biết (attack direction unknown) |
| press (defender) | Carrier ≤ 5 m | Carrier > 5 m | — | Carrier distance unknown |
| tackle (defender) | Carrier ≤ 2.0 m | — | Carrier > 2.0 m | Carrier distance unknown |
| contain (defender) | Luôn (giữ shape luôn làm được) | — | — | — |
| GK hold | Luôn | — | — | — |
| GK come out | — | Bóng trong box | Bóng ngoài box hoặc unknown | — |
| run into space (off-ball) | — | — | — | Luôn (không có target chạy trong dữ liệu) |
| hold shape (off-ball) | Luôn | — | — | — |

Lưu ý siết (thought, pass): `viable`/`risky` của option pass ở tầng
thought chỉ dùng "có đồng đội trong frame" + pressing của chính
passer — CHƯA tính pressure từng receiver (đó là việc của
condition `receiver_open` ở tầng conditions). Thought không mạo
nhận đọc pressure từng đồng đội. Shot không bao giờ `viable` ở
tầng thought (quality không đo được) — nhánh code cũ trả `viable`
cho shot trong tầm ngoài final third đã bị xóa vì vừa trái catalog
vừa không tới được về mặt hình học (trong 30 m tới goal luôn
đồng nghĩa final third).

---

## 2. CHAIN OF CONDITIONS — gate, DAG, verdict, blocking link

| Thuật ngữ | Định nghĩa chính xác | Đo | Ngưỡng / Nguồn | BLANK khi | Ví dụ |
|---|---|---|---|---|---|
| Condition | Một tiền điều kiện của action: tên, cái đo, ngưỡng, nguồn, cách đánh giá từ snapshot | Snapshot + ctx (receiver...) | Xem bảng condition (mục 2a) | Thiếu đầu vào | `has_ball`: actor-ball ≤ 3.0 m |
| DAG | Các condition có thể phụ thuộc nhau (dependsOn), không chu trình. Đánh giá theo topo: dependency FAIL hoặc BLANK → condition phụ thuộc ra BLANK (không phải FAIL) kèm tên dependency | Catalog | — | — | ĐÚNG: cross thật t=1.0: ball_known BLANK → has_ball BLANK (ghi `depends on ball_known`), verdict UNKNOWN. SAI: has_ball FAIL khi bóng null — bóng null là không biết, không phải "không có bóng" |
| Role: required | Cổng khả thi vật lý hoặc hợp lệ (có bóng, có receiver, không việt vị). Chỉ required mới gate | Catalog | — | — | has_ball, receiver_exists, not_offside, ball_within_tackle_reach, ball_within_head_reach, ball_incoming, carrier_within_press_radius, is_goalkeeper |
| Role: context | Cổng chất lượng/rủi ro (receiver open, lane clear, in range). FAIL ở context KHÔNG block — pass cho receiver bị kèm vẫn là pass, chỉ là pass rủi ro | Catalog | — | — | ĐÚNG: pass cho receiver bị pressing 1 m → receiver_open FAIL nhưng verdict vẫn GO. SAI (bản nháp cũ nếu làm ngược): BLOCK pass đó → BLOCK gần hết mọi pass thật |
| PASS / FAIL / BLANK | PASS = đo được và đạt ngưỡng; FAIL = đo được và trượt ngưỡng; BLANK = thiếu đầu vào, không đoán | Snapshot | Ngưỡng từng condition | — | Xem bảng 2a |
| Verdict: GO | Mọi required đều PASS (context không gate) | Conditions | — | — | 2 pass thật đều GO; header thật GO |
| Verdict: BLOCKED | Ít nhất 1 required FAIL. Kèm blocking link: condition nào + đo được bao nhiêu + ngưỡng bao nhiêu — không bao giờ chỉ trả boolean | Conditions | — | — | Tackle mẫu t=9.0: BLOCKED, link `ball_within_tackle_reach` measured 24.52 m vs ≤ 2.0 m |
| Verdict: UNKNOWN | Không required nào FAIL, nhưng ít nhất 1 required BLANK → không kết luận được | Conditions | — | — | Cross thật t=1.0, shot thật t=13.28 (ball null); OUT (ungated) |
| Blocking link | Required condition FAIL kèm measured value + threshold + note — là "mắt xích chặn", không phải verdict chung | Condition FAIL | — | — | Xem ví dụ tackle mẫu |
| GATE_MOMENT | Gate chấm tại FRAME CỦA EVENT (thời điểm hành động), không phải thời điểm thuận lợi nhất trong cửa sổ. Gate hỏi "lúc đó có làm được không"; flag hỏi "kết quả cả đoạn ra sao" — hai câu khác nhau, không mâu thuẫn | Event frame | Chains (siết mới) | — | ĐÚNG: tackle mẫu BLOCKED 24.52 m tại t=9.0 (dù window min 9.42 m tại t=9.9 — số cũ 9.42 vẫn đúng theo luật window của nó, gate dùng luật khác). SAI: lấy min window để cho gate PASS |
| Verdict scope | Verdict chỉ bao phủ gate bóng/vị trí. Energy, body orientation, ball height, xG KHÔNG nằm trong scope — liệt kê ở CHƯA XONG, không coi như đã PASS | — | Chains | — | Mọi kết quả evaluateConditions đều mang verdict_scope |
| Gate vs flag | Gate = khả thi tại thời điểm (moment); flag = outcome đạt expectation hay không (window/kết quả). Gate GO + flag failed KHÔNG mâu thuẫn; gate BLOCKED + flag success cũng không mâu thuẫn (xem ví dụ mẫu) | — | File 54 (flag) + chains (gate) | — | ĐÚNG: pass mẫu CB1 gate GO (bóng ở chân lúc t=0) nhưng flag failed (bóng trôi, min teammate 3.73 m). Pass mẫu LW cuối gate BLOCKED (LW cách bóng 22.09 m tại t=10.0 — timestamp mẫu đánh dấu lúc NHẬN, không phải lúc sút) nhưng flag success (bóng tới ST 0.00 m) — artifact quy ước timestamp của mẫu, không phải pass thật bị chặn |

### 2a. Bảng condition (mỗi condition một dòng, đủ 6 cột)

| ID | Đo | Ngưỡng | Nguồn | Role | BLANK khi |
|---|---|---|---|---|---|
| ball_known | Frame có ball position tin cậy không | ball != null | Timeline ball field (GSR: status != 0) | required | Ball null |
| actor_present | Actor có row trong frame không | row tồn tại | Timeline frame players | required | Actor vắng mặt |
| has_ball | Khoảng cách actor → bóng | ≤ 3.0 m | File 54 control reach, PROVISIONAL (engine calibration 2.5 → 3.0 m) | required | Ball null hoặc actor vắng (qua dependency) |
| receiver_exists | Receiver đã xác định chưa (next same-team actor ≤ 3 s, else teammate gần bóng nhất trong window) | receiver id có | Chains (quy tắc xác định, mục 3) | required | Không xác định được receiver |
| not_offside | Receiver attackX vs second-last opponent attackX tại thời điểm chuyền | receiver attackX ≤ line, hoặc receiver ở sân nhà (attackX ≤ 55) | Laws offside; file 69: xử tại first contact = thời điểm chuyền; line = attackX lớn thứ 2 của 11 đối thủ (kể cả GK) | required | Receiver pos hoặc attack direction unknown; < 2 đối thủ |
| receiver_open | Nearest opponent của receiver | > 3 m | File 61/50 pressure radius | context | Receiver pressure unknown |
| lane_clear | Opponent gần nhất tới đoạn actor → receiver | > 3 m | PROVISIONAL: tái dùng pressure radius (một radius, một nghĩa) | context | Receiver/actor pos unknown; không có opponent row |
| space_ahead | Nearest opponent của carrier | > 3 m | File 61/50 pressure radius | context | Không có opponent row |
| not_double_teamed | Second-nearest opponent | > 5 m | PROVISIONAL (họ radius 5 m của file 34) | context | < 2 đối thủ |
| in_shot_range | Actor → tâm goal đối phương | ≤ 30 m | PROVISIONAL option range (file 50 long ≥ 25 m chỉ PHÂN LOẠI long, không gate shootability) | context | Attack direction unknown |
| shot_lane_clear | Opponent gần nhất tới đoạn actor → tâm goal | > 3 m | PROVISIONAL (như lane_clear) | context | Actor/attack direction unknown; không có opponent row |
| carrier_is_opponent | Team của body gần bóng nhất | != actor team | Quy ước carrier chung (nearest body) | required | Ball unknown |
| ball_within_tackle_reach | Actor → bóng | ≤ 2.0 m | PROVISIONAL tackle reach (chains — không nguồn sim/tracking nào nêu con số này) | required | Ball/actor missing |
| approach_not_from_behind | Góc giữa hướng di chuyển của carrier và vector actor → carrier | > 45° | PROVISIONAL hình học; Laws xử careless/reckless chứ không xử góc — context only, không bao giờ block một mình | context | Carrier heading_deg missing |
| ball_within_head_reach | Actor → bóng (ngang) | ≤ 2.0 m | PROVISIONAL head reach (chains) | required | Ball/actor missing |
| ball_aerial | Chiều cao bóng y | > 1.5 m (tầm đầu) | Laws ball height | context | LUÔN BLANK (không format timeline nào ghi chiều cao bóng; y cố định 0.16) |
| header_contested | Nearest opponent | ≤ 3 m = contested (FAIL nghĩa là contested, đây là context mô tả) | File 61/50 pressure radius | context | Không có opponent row |
| ball_incoming | Actor → bóng | ≤ 5 m | PROVISIONAL incoming radius (họ 5 m, analysis modules) | required | Ball/actor missing |
| first_touch_space | Nearest opponent | > 3 m | File 61/50 pressure radius | context | Không có opponent row |
| body_facing | Body orientation vs hướng bóng | Trong 90° | KHÔNG đo được: heading_deg là hướng di chuyển, không phải hướng thân | context | LUÔN BLANK (atlas: side/back receive là case MISSING) |
| carrier_within_press_radius | Actor → carrier (bóng) | ≤ 5 m | File 34 episode radius, như analysis modules dùng | required | Ball/actor missing |
| support_nearby | Nearest teammate lúc episode bắt đầu | ≤ 5 m | File 34 coordinated | context | Không có teammate row |
| rest_defence_cover | Số đồng đội sau bóng (attackX < ball attackX) | ≥ 2 | PROVISIONAL (khái niệm file 55, ngưỡng do catalog này đặt) | context | Ball/attack direction unknown |
| is_goalkeeper | Actor có phải GK không | id kết thúc GK | Quy ước id timeline (mẫu: MU_GK). Format demo KHÔNG có trường role — GSR role không được mang sang, nên code chỉ kiểm suffix id, không kiểm role | required | Không có marker GK (không đoán từ vị trí đứng) |
| ball_in_box | Bóng trong box đối phương | isInBox: sâu 16.5 m, rộng 40.32 m | Laws box dimensions (qua analysis common.js) | context | Ball/attack direction unknown |
| crossing_position | Zone + độ wide | Final third VÀ \|z\| ≥ 22 m | PROVISIONAL wide origin (analysis README) | context | Actor missing |
| teammates_in_box | Số đồng đội trong box | ≥ 1 | Chains (cross cần target) | context | Actor/attack direction unknown |

---

## 3. CHAIN OF ACTIONS — node, link, branch, chain, expectation, flag

| Thuật ngữ | Định nghĩa chính xác | Đo | Ngưỡng / Nguồn | BLANK khi | Ví dụ |
|---|---|---|---|---|---|
| Node | Một event thành: action, actor, team, t, phase, entry conditions (đánh giá tại thời điểm đó), expectation, outcome, flag | Event + snapshot + flags module | — | — | 8 node timeline thật, 6 node timeline mẫu |
| Expectation | Điều action đó sẽ bị chấm theo (file 54: flag = outcome ≥ expectation). Mọi node đều mang expectation — node không expectation thì không được chấm | File 54 nếu có, else PROVISIONAL ghi rõ | Xem bảng 3a | — | Pass: ball within 3.0 m of teammate. Shot: xGoT ≥ xG |
| Flag | success / failed / BLANK, TÁI DÙNG từ flags module (match theo t + player + action family). Chains KHÔNG tự tính flag — một giá trị flag chỉ có một nguồn | Flags module | File 54 | Không có record cho action đó, hoặc expectation không đo được | Pass thật: success (1.36 m, 2.29 m). Shot thật: BLANK (không xG/xGoT). Cross/header/drive/out: BLANK (flags module chỉ định nghĩa pass/dribble/tackle/shot) |
| Outcome (flag-record) | Outcome từ flag record khi có record (vd min_teammate_dist_m, carriers_in_window) | Flags module | — | — | Pass thật: {min_teammate_dist_m: 1.36} |
| Outcome (tracking) | Khi không có flag record: label retained / lost / unknown từ NEXT_CARRIER_RULE (dưới) — ghi rõ kind: 'tracking', KHÔNG phải flag | Next event frame | — | Không có ball-known frame sau event | Header thật: lost (LEFT_36 tại next event frame 6.2, 1.72 m) |
| NEXT_CARRIER_RULE | Carrier tiếp theo đọc tại FRAME CỦA NEXT EVENT (điểm tiếp nối.visible của play), không phải frame ball-known đầu tiên sau event. Fallback: frame ball-known cuối cùng trong (t, segEndT]. Quy tắc cũ (frame đầu tiên) đã SAI và bị thay: 0.1 s sau header bóng vẫn gần người header nên đọc thành "retained" dù bóng rơi cho đối thủ | Next event frame | Chains (siết mới) | Không có ball-known frame sau event → unknown | ĐÚNG: header thật → lost (LEFT_36). SAI (luật cũ): header thật → retained (RIGHT_99 tại t=2.9, 0.68 m) |
| Carrier (quy ước chung) | Body gần bóng nhất. Khi khoảng cách đó > 3.0 m control reach, note phải ghi rõ "nearest body only, not controlled possession" — nearest body ở 5.86 m không phải kiểm soát bóng | Ball + positions | Control reach 3.0 m PROVISIONAL | Ball null | Cross thật t=1.1 (luật cũ): nearest LEFT_7 5.86 m — ghi chú beyond-reach, không gọi là "giữ bóng" |
| Link: continues | Node có node tiếp theo trong cùng chain | Thứ tự thời gian | — | — | Mọi node trừ terminator/cuối timeline |
| Link: chain-end | Node là terminator hoặc cuối timeline; next_id = null | Terminator (dưới) | — | — | OUT thật t=14.28 → chain-end |
| Branch: taken | Nhánh thực sự xảy ra, xác định bằng TEAM CONTINUITY (fact, không phải flag): next node cùng team → retained-path; khác team → opponent-path. Flag có thể BLANK trong khi bóng vẫn tiếp nối.visible — branch không chờ flag | Team của next node | — | — | Header thật → taken opponent-path (next là LEFT pass) |
| Branch: not taken | Nhánh còn lại, mô tả giả định, taken: false — "had the action failed/succeeded, the other chain would start/continue here" | — | — | — | Header thật → not taken retained-path |
| Possession change = branch, not break | Đổi team KHÔNG cắt chain. Chain chỉ cắt ở terminator. Một header của GK rơi cho đối thủ vẫn cùng ball-chain | — | Chains | — | Chain thật c0 chứa cả LEFT và RIGHT, branch tại n1, n2 |
| Chain | Dãy node từ đầu đến terminator (hoặc hết timeline) | Nodes | — | — | Thật: 1 chain 8 node (1–14.28 s, end ball out). Mẫu: 1 chain 6 node (0–10 s, end timeline-end) |
| Terminator | Goal, out, free kick (foul/whistle). Sau terminator, chain đóng; event tiếp theo mở chain mới | Nhãn action | BAS classes | — | OUT thật đóng chain c0 |
| Reset (kickoff) | Full reset mở chain mới. KHÔNG quan sát được trong dữ liệu BAS/timeline (không có kickoff event) — ghi là unobserved, không bịa event | — | — | Luôn unobserved trong dữ liệu hiện có | — |
| Throw-in | KHÔNG phải terminator — nó MỞ chain mới (vì out trước đó đã đóng chain cũ). Free kick thì NGƯỢC LẠI: free kick ĐÓNG chain cũ (là hậu quả của foul/whistle), event sau nó mở chain mới | Nhãn action | Chains (quy ước, ghi rõ) | — | — |
| Branch point | Node mà team đổi so với node trước trong cùng chain | Team continuity | — | — | Chain thật: branch tại n1 (HEADER RIGHT), n2 (PASS LEFT) |
| Meta-chain (loop) | thought → conditions → action → outcome → next thought. Outcome của node N LÀ situation của thought N+1 (PERCEIVE bước tiếp theo đọc từ outcome đó). Runner in ra vòng này cho từng node, không chỉ khẳng định bằng lời | Runner run-chains.js | — | — | Header thật lost → thought tiếp theo perceives LEFT_36 carrier under pressure tại t=6.24 |

### 3a. Expectation từng action + flag có hay không

| Action (normalized) | Expectation | Flag từ flags module? | Gate catalog |
|---|---|---|---|
| pass | Ball within 3.0 m of a teammate (file 54) | CÓ (pass_reaches_teammate) + component line_broken + line_break_pass khi phá line (main luôn BLANK vì keypass không đo được) | pass |
| high pass | Như pass (biến thể) | KHÔNG (flags module chỉ match action == 'pass') — node flag BLANK, ghi rõ | pass (mapped) |
| cross | Ball reaches a teammate in the box (file 54 early-cross main flag) | KHÔNG — cross không phải pass class, không có record | cross (own catalog) |
| dribble | PROVISIONAL (flags module): keeps ball within 3.0 m AND acts next | CÓ (dribble_keeps_ball_then_acts) | dribble |
| drive | PROVISIONAL (dribble-family): như dribble | KHÔNG — flags module skip drive; gate dùng dribble gate nhưng flag KHÔNG được map lén sang dribble flag | dribble (mapped, flag BLANK) |
| shot | xGoT ≥ xG (file 54) | CÓ record nhưng LUÔN BLANK (không xG/xGoT) | shot |
| tackle | Tackler himself becomes carrier within 1.0 s (file 34) | CÓ (tackle_wins_ball) | tackle |
| player successful tackle | Như tackle | KHÔNG (label khác 'tackle') — flag BLANK, ghi rõ | tackle (mapped) |
| ball player block | Như tackle | KHÔNG — flag BLANK, ghi rõ | tackle (mapped, PROVISIONAL) |
| header | PROVISIONAL: reaches teammate or clears danger — không có định nghĩa flag đơn trong flags module; outcome chỉ tracking-derived | KHÔNG | header |
| receive / control | PROVISIONAL: controlled within 3.0 m | KHÔNG | receive |
| press | Presser himself wins the ball (file 34) | KHÔNG (pressing module đo episode, không phải flag từng press) | press |
| goalkeeper | PROVISIONAL: claims ball or parries to safety | KHÔNG | goalkeeper |
| out / goal / free kick / throw in | Không có expectation (outcome/restart, không phải quyết định) | KHÔNG | Không gate (UNKNOWN + lý do) |

---

## 4. Thuật ngữ đo chung (dùng khắp 3 chain)

| Thuật ngữ | Định nghĩa chính xác | Đo | Ngưỡng / Nguồn | BLANK khi | Ví dụ |
|---|---|---|---|---|---|
| HAS_BALL (có bóng) | Actor là body gần bóng nhất VÀ trong control reach | Actor → bóng | ≤ 3.0 m, PROVISIONAL (engine calibration 2.5 → 3.0 m) | Ball null | Pass thật t=6.24: LEFT_36 has ball (gates GO). Pass mẫu DM: actor-ball 8.67 m → NOT has ball → BLOCKED |
| CONTROL (kiểm soát) | Bóng trong 3.0 m của cầu thủ — cùng ngưỡng has_ball, dùng cho cả reception và carry | Bóng → cầu thủ | 3.0 m PROVISIONAL | Ball null | Pass thật success: min teammate 1.36 m / 2.29 m ≤ 3.0 m |
| UNDER PRESSURE (bị pressing) | Nearest opponent ≤ 3 m lúc đó | Nearest opponent | ≤ 3 m, file 61/50 | Không có opponent row | Pass thật t=6.24 (2.04 m) và t=10.12 (1.72 m) đều under pressure — và đều success, nên "under pressure" không đồng nghĩa "sẽ hỏng" |
| PROGRESSIVE (tiến triển) | Bóng tiến ≥ 10 m theo attackX (hoặc lineBroken) | Ball start → end attackX | ≥ 10 m, file 50 qua file 61 | Ball null ở đầu/cuối | Pass thật t=6.24: progress 4.2 m → KHÔNG progressive (nhưng vẫn final-third/general success — class và success là hai câu khác nhau) |
| ZONE | Own / mid / final theo attackX trên sân 110 m | attackX = dir*x + 55 | own < 36.7, mid < 73.3, final còn lại (file 61) | Attack direction unknown | CAVEAT: GSR dài 105 m (không phải 110 m) nên zone trên dữ liệu thật lệch tối đa 2.5 m ở hai đầu — chains dùng chung scale với analysis modules, không tự đặt scale thứ hai |
| PHASE | Nhãn phase của frame (build_up / progression / final_third) | frame.phase | BAS-derived segment label | Frame không có phase | Thật chỉ có build_up + final_third (không có progression — đoạn 15 s toàn final third sau 1 s đầu). LƯU Ý: đây là nhãn segment, KHÔNG phải engine phase detection (sim chưa có phase detection — file 62 QC) |
| LINE BROKEN (phá tuyến) | Ball end attack coord vượt centroid của cluster line đối thủ gần nhất phía trước ball start | Hình học gap-cluster (analysis common.js deriveLineBroken) | PROVISIONAL derivation — file 54 KHÔNG định nghĩa hình học cho lineBroken (lineBroken gốc là tag của sim) | Không có opponent line phía trước ball start | Pass thật t=6.24 và t=10.12: line_broken_derived false (không phá line nhưng vẫn success — phá line và tới đồng đội là hai cờ khác nhau, file 54 giữ cả hai) |
| EFFECTIVE (pressing hiệu quả) | Episode kết thúc bằng việc đội pressing giành bóng VÀ người giành bóng CHÍNH LÀ presser đó. Đếm 1 cho đúng người đó, không đếm cả đội | Pressing episodes (analysis module) | File 34 (bản lỗi cũ đếm cả đội → 58–62% đã sửa) | — | Thật: 5 effective / 33 episode. SAI: đếm mọi presser của đội giành bóng đều effective |
| BYPASSED (bị vượt qua) | Đối phương chuyền thành công trong khi presser đang pressing — đếm 1 cho presser GẦN NHẤT, không đếm mọi presser | Pressing episodes | File 34 (bản lỗi cũ đếm 11 lần/chuyền đã sửa) | — | Thật: 0 bypassed / 33 (không phải "pressing hoàn hảo" — 28 unresolved, xem dưới) |
| UNRESOLVED | Episode kết thúc mà không effective cũng không bypassed (bóng đổi team nhưng người giành không phải presser này, hoặc episode hết vì lý do khác) | Pressing episodes | File 34 (chỉ new carrier mới effective) | — | Thật: 28/33 unresolved → effectiveness_all 0.152 nhưng effectiveness_resolved 1.0 (5/5) — hai mẫu số khác nhau, phải ghi cả hai, không chọn số đẹp |
| COORDINATED / SOLO | Coordinated: lúc episode bắt đầu có ≥ 1 presser khác trong 5 m quanh carrier. Solo: không ai khác trong 5 m | Episode start | 5 m, file 34 (bán kính 15–35 m bị file 34 tự bác vì làm gần như episode nào cũng coordinated) | — | Thật: coordinated 27/33. Sim mẫu cũ: MU solo 82% (1104/1340) — solo là dạng pressing không hiệu quả chủ đạo trong sim |
| APPROACH: straight / curved | Path length / straight-line distance của presser trong episode | Trajectory | ≤ 1.15 straight, else curved (PROVISIONAL, pressing module) | — | — |
| DECELERATED | Mean speed nửa sau episode < 0.7 × mean speed nửa đầu | Trajectory | 0.7 PROVISIONAL (pressing module) | Episode quá ngắn | Thật: đa số episode ngắn nên approach UNKNOWN — ghi UNKNOWN, không đoán approach |
| COMMITMENT: committed / containment | Committed: min carrier distance < 1.5 m HOẶC có tackle anim trong episode. Containment: còn lại (không bao giờ áp sát trong 1.5 m) | Trajectory + anim | 1.5 m PROVISIONAL commit radius (pressing module) | — | Containment ≠ "không pressing" — containment là pressing giữ vị trí, không lao vào |
| REST DEFENCE | Số cầu thủ đội cầm bóng ở sau bóng (chỉ đo cho đội cầm bóng từng frame; shape module) | Positions + carrier team | — (đếm, median theo phase) | Ball null → BLANK (không đo được đội nào cầm bóng) | Thật: final_third LEFT rest defence median 4 (97 frame có bóng); build_up cả hai đội BLANK vì 10 frame đầu bóng null |
| LANE CLEAR / LANE OPEN | Không có đối thủ trong 3 m của đoạn thẳng (actor → receiver, hoặc actor → tâm goal). "Thoáng" không có nghĩa nào khác trong chains — thoáng mà không kèm 3 m là CHƯA XONG | Đoạn thẳng + opponent positions | 3 m PROVISIONAL (tái dùng pressure radius) | Thiếu vị trí | — |
| WIDE ORIGIN | Vị trí tạt: \|z\| ≥ 22 m (cộng với final third) | Actor z | 22 m PROVISIONAL (analysis README) | — | Cross thật t=1.0: vị trí không đo được vì ball null (gate UNKNOWN), không phải vì "không wide" |
| BOX | Vùng đích: sâu 16.5 m, rộng 40.32 m (nửa rộng 20.16 m) | Laws standard | Laws (qua analysis common.js) | Attack direction unknown | — |
| SECOND-LAST LINE / OFFSIDE | Line = attackX lớn thứ 2 trong 11 đối thủ (kể cả GK). Receiver việt vị khi attackX > line VÀ attackX > 55 (sang sân đối phương), xử tại thời điểm chuyền (first contact, file 69) | Pass-time frame | Laws | < 2 đối thủ; receiver pos / attack direction unknown | Test tổng hợp: receiver 103 vs line 95 → FAIL not_offside → BLOCKED (đây là ví dụ tổng hợp, không phải event thật) |
| TRANSITION WINDOW | Cửa sổ sau khi giành bóng open-play (tackle/interception/clearance/GK parry) trong đó chuyền advancing = TRANSITION | Sim ticks | 150 tick @30Hz = 5 s, PROVISIONAL (file 61; sim đã có lastPossessionTick nhưng chưa emit ticksSinceRegain) | Timeline không có thông tin giành bóng → transition class KHÔNG BAO GIỜ xuất hiện từ timeline (không phải 0 lần vì không có transition, mà vì không đo được) | — |
| PRESS ESCAPE (flag) | Chuyền tiến triển khi bị pressing (pressing + advancing) — là FLAG, không phải class (file 61 hiệu đính file 50) | Pass | File 61 | — | — |
| ESCAPE (class) | Chuyền sống sót thuần: pressing + sân nhà + KHÔNG advancing — chỉ chứng minh sống sót, không chứng minh build-up giỏi | Pass | File 61 | — | Cầu thủ 100 chuyền mà 65 circulation + 20 escape thì accuracy 92% cũng không nói gì về build-up (demo file 61, minh họa) |
| EFFECTIVE SHARE / STERILE SHARE | effectiveShare = (build-up + progression + final-third + transition thành công) / tổng attempts; sterileShare = (circulation + escape thành công) / tổng attempts. Mẫu số = attempts của class, GỒM cả chuyền hỏng | Pass classes | File 61 | Không có minutes → per90 BLANK | Mẫu: effectiveShare 0.25 (1/4 success là final-third). SAI: tính share trên success-only (mẫu số sai) |
| FORMATION (từ shape module) | Median line counts theo phase từ cụm gap (2 gap lớn nhất) — là MÔ TẢ cụm vị trí, không phải đội hình chiến thuật đã xác nhận. Trên dữ liệu thật cụm gap suy biến khi đội giăng dài (1-1-9, 1-8-1) → KHÔNG được trích làm formation thật cho tới khi QC lại shape | Positions | File 55 Shape(phase); shape module | — | Thật: LEFT 1-1-9 / RIGHT 1-8-1 = SUY BIẾN, cấm vẽ lên UI. Width/depth/compactness thì dùng được. Chains KHÔNG dùng formation làm input cho thought/conditions (chỉ dùng geometry trực tiếp) — tránh lây suy biến |

---

## CHAIN OF PREDICTIONS — mỗi option một chuỗi dự đoán, không phải một dự đoán đơn

| Thuật ngữ | Định nghĩa chính xác | Đo | Ngưỡng / Nguồn | BLANK khi | Ví dụ |
|---|---|---|---|---|---|
| Prediction chain | Dãy trạng thái dự đoán cho MỘT option, gồm 2 nhánh: success_branch (expectation đạt) và failure_branch (expectation trượt). Mỗi nhánh tối đa 2 state: (1) outcome trực tiếp của option, (2) tình huống tiếp theo từ outcome đó | Snapshot hiện tại + expectation của option | DEPTH_LIMIT = 2 (PROVISIONAL: state thứ 3 là dự đoán về dự đoán về dự đoán — uncertainty cộng dồn, evidence không tăng) | — | Pass thật t=6.24: success → "ball reaches teammate" → "receiver becomes carrier in final (pressure now 2.1 m)"; failure → "pass cut" → "opponent carrier" |
| Predicted state | Một trạng thái tương lai: mô tả + actor + team + requires (condition ids phải đúng để state này xảy ra) + note + epistemic INFERRED | Snapshot hiện tại | — | — | State 2 của pass success dùng pressure của receiver ĐO TẠI frame hiện tại (không đọc frame tương lai) |
| Requires (của state) | Condition ids phải PASS để state xảy ra (vd pass success requires has_ball + receiver_exists). Openness KHÔNG nằm trong requires của pass success — pass bị pressing vẫn success thật (2 pass thật chứng minh), openness chỉ ảnh hưởng credibility ở tầng evaluation | Catalog conditions | — | — | — |
| Predicted receiver | Receiver dự đoán cho pass = teammate gần actor nhất. Đây là GIẢ ĐỊNH PROVISIONAL ghi rõ trên state, không phải fact — thought không xác định receiver nên prediction phải nêu giả định thay vì giấu | Snapshot nearest teammate | — | Không có teammate trong frame → receiver unknown | Pass header-loop: predicted receiver RIGHT_6 (pressure now 3.4 m) |
| KHÔNG xác suất số | Không có numeric probability hay % nào trong predictions — không có model calibrated nào đứng sau con số, nên số sẽ là precision bịa. Credibility đến từ viability + gates verdict ở tầng evaluation, không phải % | — | — | — | Test assert: JSON predictions không chứa 'probability' hay '%' |
| Header option (carrier) | Carrier CÓ THỂ header (GK heading cross là ví dụ thật). Viability luôn 'unknown' vì ball height không có trong dữ liệu — option TỒN TẠI (để recorded header match được) nhưng không bao giờ được rank trên option đã judge được | — | Ball height missing → unknown | — | Header thật: option header viability unknown → unranked trong evaluation; evaluation chọn pass và ghi diverge (trung thực, không giấu) |
| Family matching | BAS label khác option label thì match theo họ khi tra rationale: drive = dribble, high pass = pass, successful tackle / block = tackle, control = receive. CHOICE giữ nguyên raw action; chỉ lookup rationale dùng họ | — | Chains | — | Drive thật: decide match dribble option, ghi rõ "matched via drive = dribble family" |

## EVALUATION — cầu nối giữa predictions và actions (không được nhảy qua)

| Thuật ngữ | Định nghĩa chính xác | Đo | Ngưỡng / Nguồn | BLANK khi | Ví dụ |
|---|---|---|---|---|---|
| Credibility | Success branch có đáng tin không, từ viability + gates verdict: high = viable + GO; medium = viable + UNKNOWN hoặc risky + GO; low = risky + UNKNOWN, hoặc blocked, hoặc gates BLOCKED; viability unknown → unranked (không judge được) | Thought viability + conditions verdict | Chains | Viability unknown → credibility unranked | Pass thật t=6.24: risky + GO → medium. Pass loop header: viable + GO → high |
| Phase fit | Phase risk acceptance có ủng hộ option không: risky option fits ở high/highest, against ở low, neutral ở medium; viable/blocked/unknown neutral ở mọi phase; set_piece → mismatch cho mọi open-play option (routine chi phối) | Phase lens | — | Phase unknown → neutral (không judge fit theo hướng nào) | Cùng risky pass: build_up → against (tier 3), final_third → fits (tier 2). Viable pass luôn neutral |
| Ranking tiers | Tier 1: credibility high + fit fits/neutral. Tier 2: medium + fits/neutral. Tier 3: high/medium + against. Tier 4: low (mọi fit) hoặc mismatch. Unranked: viability unknown. Trong cùng tier, thứ tự thought giữ nguyên (stable) | Credibility + fit | Chains | — | Loop pass 10.12: cross tier 1 (viable + GO) thắng pass tier 2 (risky + GO) → evaluation chọn cross, recorded là pass → diverge |
| Chosen | Option tier thấp nhất (số nhỏ nhất); nếu không có option nào ranked → chosen null + lý do "no rankable option" (hold/wait là hệ quả, không phải action được chọn) | Ranking | — | — | Loop cross/shot/out ball-null: no-choice (không option nào để rank vì situation unknown) |
| Divergence | So sánh chosen với recorded action (khi có record): agree / diverge / no-choice. Diverge ghi rõ "model and player disagree; the player is NOT declared wrong" — model có thể sai, hoặc cầu thủ thấy thứ dữ liệu không có | Chosen vs recorded | — | — | Thật: agree 1 (pass 6.24), diverge 4 (header, drive ×2, pass 10.12), no-choice 3 (ball-null loops) |
| Tie-break (GIỚI HẠN) | Trong cùng tier, thứ tự thought quyết định (pass trước dribble). Đây là tie-break theo THỨ TỰ, không phải theo evidence — ghi rõ là giới hạn, không mạo nhận là lựa chọn có cơ sở sâu hơn (xem U17) | — | — | — | Loop drive: pass và dribble cùng tier 1 → chọn pass vì pass đứng trước trong thought order |

## PIPELINE — 4 chains + vòng lặp (thứ tự Danny chốt)

Thứ tự bắt buộc, không được nhảy bước:

```
definitions (DEFINITIONS.md + phase catalog)
  → chain of conditions (điều kiện nào đạt ngay lúc này)
  → chain of thought (từ conditions đạt, định nghĩa tình huống — đóng khung bởi phase of play — và suy luận)
  → chain of predictions (mỗi option một chuỗi dự đoán các trạng thái tiếp theo)
  → EVALUATION (cầu nối: đánh giá kết quả dự đoán từng option theo expectation file 54 rồi mới chọn)
  → chain of actions (từ đánh giá mà chọn action, thực thi)
  → trạng thái đánh giá toàn bộ (whole evaluation state)
  → LOOP lại thành tình huống tiếp theo (không phải điểm kết thúc)
```

| Mắt xích | Input | Output | Điều kiện vào | BLANK khi |
|---|---|---|---|---|
| definitions | File 54/61/34/55/62, atlas, analysis-modules | Catalog này + phase catalog | — | Định nghĩa chưa siết → mục CHƯA XONG, không ghi là xong |
| conditions | Snapshot (phase là input đầu tiên) | Per-condition PASS/FAIL/BLANK + verdict + blocking links | Snapshot có actor + ball (tùy condition) | Ball null / actor vắng / receiver unknown → condition BLANK, verdict UNKNOWN |
| thought | Conditions đạt + snapshot + phase lens | Situation + options + decide (WHY INFERRED) | Situation xác định được (ball known) | Ball null → situation unknown, 0 option, 0 prediction |
| predictions | Thought options + snapshot | Mỗi option: success chain + failure chain (≤ 2 state/nhánh, INFERRED, không %) | Option tồn tại trong thought | Thought rỗng → predictions rỗng (không bịa option để dự đoán) |
| evaluation | Predictions + viability + gates + phase lens | Ranked options + chosen + divergence | Ít nhất 1 option ranked được | Mọi option viability unknown → chosen null |
| actions | Evaluation + event (recorded) | Node: expectation + outcome + flag + link + branch | Event tồn tại | Flag BLANK khi không có record hoặc expectation không đo được |
| whole evaluation state | Chosen + recorded + actual outcome + flag | {chosen, recorded, agreement, actual outcome/flag, predicted outcome for chosen, match (success/failure/BLANK), next_situation, loop_note} | — | Actual flag BLANK → match không judge được (không ép vào success/failure) |
| loop | Evaluation state | Tình huống mới cho perceive của loop sau (next thought) | Có event tiếp theo | Event cuối → next_situation null, loop dừng tại timeline này |

Vòng lặp chạy ở MỖI ĐIỂM QUYẾT ĐỊNH (mỗi event), không phải một
lần/trận. Runner in phase trước tiên, rồi từng loop theo đúng
thứ tự trên.

---

## 5. Siết so với bản cũ (những chỗ chains chặt hơn trước)

1. **Ball-unknown → UNKNOWN, không phải off-ball.** Bản nháp thought gán
   actor ball-null là "off-ball". Siết: off-ball nghĩa là bóng đã biết
   và ở chỗ khác; ball null → situation `unknown`, không option nào
   được cân. (Code + test đã sửa.)
2. **NEXT_CARRIER_RULE: đọc tại next event frame, không phải frame
   đầu tiên sau event.** Luật cũ đọc header thật thành "retained"
   (bóng còn gần GK 0.1 s sau chạm đầu). Siết: outcome là nơi bóng
   KẾT THÚC (tại next event), header thật → lost. (Code + test đã sửa.)
3. **GATE_MOMENT: gate chấm tại event frame, không lấy min window.**
   Tackle mẫu: gate BLOCKED 24.52 m tại t=9.0, trong khi số cũ 9.42 m
   (window min tại t=9.9) vẫn đúng theo luật window của nó. Hai số
   khác nhau vì hai câu hỏi khác nhau — catalog ghi rõ, không chọn
   số thuận lợi. (Code + test đã sửa.)
4. **Gate vs flag tách bạch.** Gate GO + flag failed (CB1 mẫu) và gate
   BLOCKED + flag success (LW cuối mẫu, artifact timestamp mẫu)
   không phải mâu thuẫn — gate hỏi khả thi tại thời điểm, flag hỏi
   outcome cả đoạn. Bản cũ dễ đọc hai thứ này như một.
5. **Drive ≠ dribble ở tầng flag.** Drive dùng dribble GATE (cùng họ
   carry) nhưng flag vẫn BLANK — không map lén flag dribble sang
   drive. Cross cũng vậy: có gate riêng, không bị gộp vào pass class.
6. **Context FAIL không block.** Receiver_open / lane_clear / in range
   là context: pass cho receiver bị kèm vẫn GO. Bản cũ nếu làm
   required sẽ BLOCK gần hết pass thật.
7. **Pressing radius = 5 m, không phải 15–35 m.** File 34 nhắc 15–35 m
   chỉ để bác (làm gần như episode nào cũng coordinated); chains
   chốt 5 m như analysis modules đã dùng, ghi rõ.
8. **Under pressure = 3 m, không phải 10 m.** Sim có tín hiệu
   breaksPress 10 m là tín hiệu khác lỏng hơn; file 61/50 chốt 3 m
   cho ngữ cảnh chuyền. Chains dùng 3 m, ghi rõ không dùng 10 m.
9. **Viability `blocked` ≠ không thể vật lý.** Shot ngoài 30 m,
   cross sai vị trí là "không đáng cân làm option", không phải
   "không sút/tạt được". Bản cũ dễ đọc blocked thành impossible.
10. **INTERPRET_PRIORITY: possession thắng nhãn vai trò.** GK chạm
    đầu là carrier, không phải "goalkeeper". Bản cũ (test nháp) kỳ
    vọng nhãn goalkeeper — đã sửa test theo định nghĩa siết.
11. **Thought cho outcome/restart chỉ tái cấu trúc tình huống.**
    Thêm applicability `outcome-or-restart` cho out/goal/free
    kick/throw in — trước đó thought cho OUT vẫn cân option như
    một quyết định, là sai loại.
13. **Phase là input đầu tiên (lệnh Task 3).** Snapshot tính
    `phase` (detected trước, label frame làm fallback) + phase_source
    + phase_detail; thought mang phase fields + phase_note từng
    option + phase clause trong decide.why; conditions mang phase
    + phase_source + phase_note (gates KHÔNG đổi theo phase, theo
    nguyên tắc physics/legality không đổi); action node mang phase
    + phase_source + phase_detected.
14. **Signal chuyển phase sửa.** Bản nháp so phase của hai đội
    khác nhau rồi ghi "ball zone crossing" là sai logic; nay
    possession change được báo riêng là possession change, signal
    ghi rõ `signal_inference: 'derived'`.
15. **Header là option + family matching.** Carrier và GK đều có
    option header (viability luôn unknown vì aerial unknown) để
    recorded header match được option thay vì rơi vào
    "unreconstructable". Drive/high pass/tackle-family match option
    theo họ (drive = dribble, high pass = pass) — choice giữ
    nguyên raw action, chỉ rationale lookup dùng họ.
16. **Predictions + evaluation + pipeline thêm vào.** Depth limit
    2, không xác suất số, evaluation là cầu nối bắt buộc, whole
    evaluation state loop vào tình huống tiếp theo — tất cả có
    section riêng trong catalog này, không chỉ trong code.
17. **LUẬT PHASE 2026-10-31 — viết lại toàn bộ phase theo 5 luật
    của Danny (ghi đè mô hình cũ).** (a) Không suy ngược: defensive
    state key theo OWN loss time, không mirror nhãn đối thủ.
    (b) Không trùng state: phase là CẶP bất đối xứng cấp trận đấu,
    PAIR_CATALOG là đơn vị catalog, `assertAsymmetricPair` throw
    khi detector cho ra trùng (không xuất cặp trùng). (c) Bóng
    chết cũ "set_piece cho cả hai đội" BỊ XÓA — thay bằng restart
    pair (taking/defending). (d) Restart tách hai moment: stoppage
    (out/goal) mở dead ball, execution (throw in/corner/goal
    kick/free kick/penalty) mở post-restart build-up window —
    bản nháp đầu gộp hai moment này nên throw-in bị đọc thành
    stoppage thứ hai, đã sửa. (e) Transition window chỉ tính từ
    OPEN-PLAY regain/loss — flip carrier do restart gây ra bị loại,
    nếu không ném biên sâu sẽ fake attacking_transition.
    (f) Entry đầu tiên của possession timeline là quan sát ban đầu,
    KHÔNG phải regain — lastRegain bỏ qua nó, nếu không mọi timeline
    đều fake một transition window ngay từ đầu.
18. **STABLE POSSESSION RULE thay nearest-body-mỗi-frame.**
    Possession = đội của cầu thủ cuối cùng trong 3.0 m của bóng
    với tư cách nearest body, mang tiếp qua bóng bay và frame
    ball-null. Flicker cũ (U16) đã fix ở tầng possession — nhưng
    contest identification vẫn nhạy với evidence (xem U16 mới).
19. **Contest pair + UNNAMED OBSERVATION (Luật 5).** Bóng lỏng
    sau defensive action không còn đọc là "cả hai cùng tranh chấp"
    (vi phạm Luật 2) — mà là (contest_press, contest_shield) xác
    định từ khoảng cách + closing, hoặc BLANK + evidence record khi
    bằng chứng không tách được hai đội. Closing đo bằng player
    movement (cùng một vị trí bóng cho cả hai thời điểm) — đo bằng
    ball position từng frame sẽ tính cả ball movement vào closing,
    đã sửa.
20. **Signal chuyển phase sửa thêm 2 chỗ.** Ball-null → "phase
    BLANK (blind gap)", không phải "window expired". Defensive
    side organization → transition trong khi possession team không
    đổi → "loss occurred between event samples" (carrier flip rồi
    flip lại giữa hai event), không phải "zone crossing".
    Possession_team hiển thị = null khi ball-null / dead ball /
    contest — không dùng last carrier cũ mạo nhận possession hiện tại.
12. **Zone trên GSR lệch tối đa 2.5 m.** Scale file 61 là sân 110 m,
    GSR dài 105 m. Chains không tự đặt scale thứ hai (tránh hai
    chuẩn zone), nhưng ghi caveat công khai thay vì im lặng.

---

## 6. CHƯA XONG (không giấu, không ghi là xong)

| # | Định nghĩa / khả năng | Thiếu dữ liệu gì | Ảnh hưởng |
|---|---|---|---|
| U1 | Energy gate (fatigue ảnh hưởng quyết định/sút/tackle ra sao) | Không có energy từng cầu thủ trong bất kỳ format timeline nào | Mọi verdict đều có verdict_scope "không bao gồm energy" — verdict GO nghĩa là "đủ gate bóng/vị trí", không phải "đủ mọi gate" |
| U2 | Body orientation gate (nhận bóng side-on/back, shielding, head scanning) | heading_deg là hướng di chuyển, không phải hướng thân; không có skeleton | body_facing luôn BLANK; side/back receive (atlas MISSING) không xác nhận được |
| U3 | Ball height / aerial gate (header trên không, chip, volley) | Ball y cố định 0.16, không có chiều cao thật | ball_aerial luôn BLANK; header gate chỉ kiểm reach ngang |
| U4 | Shot quality flag (xGoT ≥ xG) và hackXg | Không có xG/xGoT trong timeline | Shot flag luôn BLANK; không có proxy nào được dùng thay |
| U5 | Keypass (line_break_pass main flag) | Cần hành động tiếp theo của receiver là sút — timeline không cho biết chắc chắn | line_break_pass luôn BLANK phần keypass (chỉ khi phá line mới emit record) |
| U6 | Transition class từ timeline | Cần thông tin giành bóng + cửa sổ 5 s — format không có | Transition không bao giờ xuất hiện từ timeline (không phải "0 lần vì không có", mà vì không đo được) |
| U7 | GK identification trên timeline thật | GSR role không được mang sang format demo; id không có suffix GK (vd RIGHT_99 là GK nhưng id không nói vậy) | is_goalkeeper BLANK trên timeline thật; GK gate chỉ chạy chắc trên mẫu có id MU_GK |
| U8 | Formation thật từ shape module | Cụm gap suy biến khi đội giăng dài (1-1-9, 1-8-1) | Formation từ shape CHƯA được tin cậy — cấm vẽ lên UI; cần QC lại shape trước khi dùng |
| U9 | Liberation, off-ball run, duel modules | Chưa xây (cần định nghĩa kỳ vọng riêng trước, theo mẫu file 54/61) | Chains chưa có node liberation / chạy chỗ / tranh chấp tay đôi |
| U10 | Cross flag (cross tới đồng đội trong box, success/failed) | Flags module chưa định nghĩa record cho cross | Cross node flag luôn BLANK; outcome chỉ tracking-derived |
| U11 | Header flag (header tới đồng đội / phá nguy hiểm) | Flags module chưa định nghĩa record cho header | Như U10 |
| U12 | Press flag từng lần press | Pressing module đo episode, không phải flag từng press | Press node flag luôn BLANK; dùng episode summary thay thế |
| U13 | Sample timestamp convention | Event cuối mẫu (t=10.0) đánh dấu lúc NHẬN, không phải lúc sút → gate BLOCKED dù flag success | Sample không dùng để kết luận gate thật; chỉ dùng để demo gate-vs-flag khác nhau |
| U14 | Energy/fatigue expression trong thought | Không có dữ liệu energy (như U1) + không có clip hands-on-hips trong timeline | Thought không bao giờ viện dẫn fatigue — fatigue trong thought là bịa nếu ghi |
| U15 | Offside trên dữ liệu thật khi attack direction mơ hồ | GSR mirror caveat (viewer_x = GSR_x, chưa đối chiếu camera truyền hình) | Offside gate trên timeline thật mang caveat mirror — line đúng theo tọa độ đã map, chưa xác minh hướng tấn công tuyệt đối |
| U16 | Contest identification nhạy với evidence (possession flicker CŨ đã fix bằng stable rule) | Khoảng cách + closing trên lưới GSR thô; ngưỡng separation 1.0 m / closing 0.5 m là PROVISIONAL, chưa validate trên trận thật | Cặp contest là PROVISIONAL; khi evidence không tách được → BLANK + unnamed observation, không ép nhãn. (U16 cũ — possession flicker do nearest-body-mỗi-frame — ĐÃ FIX bằng stable possession rule 2026-10-31.) |
| U17 | Tie-break trong cùng ranking tier theo thứ tự thought (pass trước dribble), không phải theo evidence | Chưa có tie-break rule có cơ sở (vd predicted value theo phase fit chi tiết) | Evaluation chọn pass trên dribble khi cùng tier 1 — ghi rõ là order tie-break, không mạo nhận lựa chọn sâu hơn |
| U18 | Phase transitions chỉ sample tại event time | Phase trung gian giữa hai event (vd progression giữa build_up và final_third) không được liệt kê | Transition list là sample tại event, không phải toàn bộ lịch sử phase |
| U19 | Set-piece execution không có phase riêng (nay là post-restart build-up) | Action thực thi (vd header từ quả phạt góc) là open-play action đầu tiên sau restart nên được đọc là build_up (Luật 3/4), không phải một state "set-piece execution" riêng | Corner-header đọc là build_up entry, không phải "trong set-piece" — execution có routine riêng nhưng routine không có trong tracking nên không model được |
| U20 | Option coverage chưa đầy đủ | Clearance như option riêng, GK distribution options, set-piece routines — chưa có expectation model | Không option nào cho routine/set-piece; thought không claim đầy đủ mọi option có thể |
| U21 | Chuỗi restart → build-up → switch CHƯA quan sát được trên dữ liệu thật | Đoạn thật duy nhất (117093) kết thúc ở OUT 14.28 — restart không xảy ra trong dữ liệu | Chuỗi chỉ có test tổng hợp (throw-in sâu trong final third vẫn build_up trước, rồi switch ở event tiếp theo; goal kick tương tự). Cần đoạn thật có restart đầy đủ mới established |
| U22 | Cặp contest CHƯA quan sát được trên dữ liệu thật | Đoạn thật 117093: sau header, 0 frame có bóng xa mọi cầu thủ trên 3.0 m (min nearest 0.00 m tại t=5.3) — bóng luôn sát người nên contest không mở | Contest pair chỉ có test tổng hợp, PROVISIONAL; cần đoạn thật có bóng lỏng thật sự (không ai trong 3.0 m sau defensive action) mới established |
| U23 | Stoppage không có stoppage event ghi nhãn là vô hình | Foul dẫn tới free kick không có event foul trong BAS 12 class — dead ball trước execution không detect được | Free kick/corner/penalty/goal kick đơn lẻ vẫn mở post-restart window (execution), nhưng khoảng dead ball trước nó đọc là open play (giới hạn dữ liệu) |
| U24 | Contest neo vào defensive-open EVENT | Deflection / bóng bật ra không có event ghi nhãn thì không mở contest | Đọc là possession-in-transit (carrier team mang tiếp), không phải contest — có thể sai khi bóng thật sự lỏng mà không có event |
| U25 | Frame-phase label fallback dùng vocabulary cũ | Label frame trong format demo chỉ có build_up/final_third, không có pair | Snapshot fallback (phase_source='label') chỉ để hiển thị, không qua Law 2 enforcement, không dùng làm detection |

---

## 7. Ví dụ đúng / sai (từ 2 lần chạy đã kiểm chứng)

**Timeline thật — 1 chain (c0), 8 node, branch tại n1 + n2, end ball out.
Gates: GO 5, BLOCKED 0, UNKNOWN 3. Flags: success 2, failed 0, BLANK 6.**

| Node | Thought (INFERRED) | Gates | Flag / Outcome | Link |
|---|---|---|---|---|
| n0 CROSS t=1.0 LEFT_7 | unknown (ball null) — KHÔNG option | UNKNOWN: ball_known + has_ball BLANK | BLANK (no record) / tracking lost → RIGHT_99 tại next event frame 2.9 (0.68 m) | opponent-path (next là RIGHT header) |
| n1 HEADER t=2.88 RIGHT_99 | carrier with time in own | GO (head reach đạt; ball_aerial BLANK nhưng là context) | BLANK (no record) / tracking lost → LEFT_36 tại next event frame 6.2 (1.72 m) | opponent-path (next là LEFT pass) — possession change nhưng cùng chain |
| n2 PASS t=6.24 LEFT_36 | carrier under pressure in final | GO | success (min teammate 1.36 m) | retained-path |
| n3 DRIVE t=7.32 LEFT_7 | carrier with time in final | GO (dribble gate) | BLANK (drive không có flag) / tracking retained | retained-path |
| n4 PASS t=10.12 LEFT_7 | carrier under pressure in final | GO | success (2.29 m) | retained-path |
| n5 DRIVE t=11.96 LEFT_27 | carrier with time in final | GO | BLANK / tracking retained | retained-path |
| n6 SHOT t=13.28 LEFT_27 | unknown (ball null) — KHÔNG option | UNKNOWN: ball_known + has_ball BLANK | BLANK shot_quality (không xG/xGoT) | retained-path |
| n7 OUT t=14.28 LEFT_27 | unknown (ball null), applicability outcome-or-restart | UNKNOWN (ungated: out là outcome) | BLANK / tracking unknown (không còn ball sau event) | chain-end |

**Timeline mẫu — 1 chain, 6 node, end timeline-end.
Gates: GO 1, BLOCKED 5, UNKNOWN 0. Flags: success 1, failed 5, BLANK 0.**

| Node | Gates | Flag | Bài học định nghĩa |
|---|---|---|---|
| n0 PASS CB1 t=0 | GO (bóng ở chân lúc t=0) | failed (min teammate 3.73 m > 3.0 m) | Gate ≠ flag: khả thi lúc đó, outcome cả đoạn hỏng (bóng mẫu trôi) |
| n1 PASS DM t=2.5 | BLOCKED has_ball 8.67 m | failed (8.64 m) | Bóng mẫu trôi khỏi chân — gate và flag cùng nói "không", bằng hai luật khác nhau |
| n2 PASS CM1 t=5.0 | BLOCKED has_ball 11.54 m | failed (11.54 m) | Như trên |
| n3 DRIBBLE LW t=7.0 | BLOCKED has_ball (bóng 8.41–17.28 m) | failed | Mẫu scripted đặt bóng xa chân trong cả đoạn dribble |
| n4 TACKLE BOU_DM t=9.0 | BLOCKED ball_within_tackle_reach 24.52 m (event frame) | failed (không thành carrier trong 1 s) | Số cũ 9.42 m là window min tại t=9.9 — đúng theo luật window, gate dùng luật event frame (GATE_MOMENT) |
| n5 PASS LW t=10.0 | BLOCKED has_ball 22.09 m (bóng đã tới chân ST) | success (tới ST 0.00 m) | Artifact timestamp mẫu: event t=10.0 là lúc NHẬN, gate tưởng là lúc sút → BLOCKED giả. Mẫu không dùng để kết luận gate thật |

**Ví dụ SAI cần tránh (đã gặp trong sprint, đã sửa):**

- SAI: "Thought đo được từ tracking" → ĐÚNG: thought luôn INFERRED.
- SAI: "Ball null → cầu thủ off-ball" → ĐÚNG: ball null → unknown.
- SAI: "Header GK rơi cho đối thủ nhưng outcome retained (vì 0.1 s sau bóng còn gần GK)" → ĐÚNG: outcome lost (đọc tại next event frame).
- SAI: "Tackle mẫu PASS vì window min 9.42 m < ngưỡng nào đó" → ĐÚNG: gate BLOCKED 24.52 m tại event frame; 9.42 m là số của luật khác.
- SAI: "Pressing thật hiệu quả 0 bypassed = pressing hoàn hảo" → ĐÚNG: 0 bypassed nhưng 28/33 unresolved — effectiveness_all 0.152, không phải 1.0.
- SAI: "Formation thật là 1-1-9" → ĐÚNG: cụm gap suy biến, cấm trích.
- SAI: "Under pressure = sẽ hỏng" → ĐÚNG: 2 pass thật đều under pressure (2.04 m, 1.72 m) và đều success.
- SAI: "Shot ngoài 30 m là không sút được" → ĐÚNG: blocked-as-option, không phải impossible.

---

## Pipeline validation trên timeline thật (CROSS→HEADER→SHOT, 8 event, 1 chain)

Phase được in TRƯỚC mọi loop, dưới dạng CẶP BẤT ĐỐI XỨNG (Luật
2). Gates: GO 5, BLOCKED 0, UNKNOWN 3. Flags: success 2, failed 0,
BLANK 6. Evaluation: agree 1, diverge 4, no-choice 3. Law 2
validation ở MỌI frame: 155 frame, 0 violation, 33 blank frame (=
33 frame ball-null), 0 unnamed observation.

| Loop | Event | Pair (Luật 2) | Conditions | Thought (INFERRED) | Evaluation → recorded | Action / link |
|---|---|---|---|---|---|---|
| 0 | cross t=1.0 LEFT_7 | (null, null) — ball null | UNKNOWN (ball_known BLANK) | unknown, 0 option | no-choice | expectation: tới teammate trong box; outcome lost (RIGHT_99 tại next event frame, 0.68 m); flag BLANK; link opponent-path |
| 1 | header t=2.88 RIGHT_99 | (LEFT defensive_transition, RIGHT build_up) | GO | carrier with time in own | evaluation chọn pass (tier 1) → recorded header: diverge (header unranked vì aerial unknown — trung thực, không giấu) | outcome lost (LEFT_36, 1.72 m); flag BLANK; link opponent-path |
| 2 | pass t=6.24 LEFT_36 | (LEFT final_third, RIGHT defensive_transition) | GO | carrier under pressure in final | evaluation chọn pass (tier 2: medium + fits) → recorded pass: AGREE | flag success (teammate 1.36 m); link retained-path; actual outcome khớp predicted SUCCESS branch |
| 3 | drive t=7.32 LEFT_7 | (LEFT final_third, RIGHT defensive_transition) | GO | carrier with time in final | evaluation chọn pass (tier 1, tie-break order) → recorded drive: diverge (model không tuyên bố cầu thủ sai) | outcome retained (LEFT_7, 1.72 m); flag BLANK (drive không có flag) |
| 4 | pass t=10.12 LEFT_7 | (LEFT final_third, RIGHT defensive_organization) | GO | carrier under pressure in final | evaluation chọn cross (tier 1: viable + GO) → recorded pass: diverge | flag success (teammate 2.29 m); link retained-path |
| 5 | drive t=11.96 LEFT_27 | (LEFT final_third, RIGHT defensive_transition) | GO | (xem JSON output) | diverge | flag BLANK |
| 6 | shot t=13.28 LEFT_27 | (null, null) — ball null | UNKNOWN | unknown, 0 option | no-choice | flag BLANK (shot_quality: không xG/xGoT) |
| 7 | out t=14.28 LEFT_27 | (LEFT restart_defending, RIGHT restart_taking) — OUT bởi LEFT_27 → RIGHT lấy restart | UNKNOWN (ungated) | outcome-or-restart (không weigh option) | no-choice | chain-end (terminator) |

Phase transitions quan sát tại event time (cấp độ cặp): t=2.88
(null, null) → (defensive_transition, build_up) [possession change
to RIGHT]; t=6.24 → (final_third, defensive_transition)
[possession change to LEFT]; t=10.12 → (final_third,
defensive_organization) [transition window expired]; t=11.96 →
(final_third, defensive_transition) [defensive side re-entered
transition — loss giữa hai event sample]; t=13.28 → (null, null)
[ball unknown — phase BLANK]; t=14.28 → (restart_defending,
restart_taking) [stoppage event]. Đáng chú ý: header t=2.88 có
frame label là final_third nhưng pair detected cho RIGHT là
build_up — detected đúng theo lens của đội cầm bóng, label frame
không dùng khi detected có mặt. Phân bố cặp cả timeline:
(final_third, defensive_transition) 66 frame; (final_third,
defensive_organization) 17; (defensive_transition,
attacking_transition) 14 — counter pair thật; (defensive_transition,
build_up) 11; (defensive_organization, build_up) 2;
(restart_defending, restart_taking) 12; (null, null) 33.
**Mô hình cũ (trước luật phase) ghi t=14.28 là "set_piece cả hai
đội" — đã SUPERSEDED, nay là restart pair. Mô hình cũ cũng ghi
t=11.96 là defensive_transition do flicker nearest-body; nay cùng
kết quả nhưng qua stable possession rule + signal "loss between
event samples" (lý do khác, đáng tin hơn).**

Timeline mẫu (6 event, 1 chain, end timeline-end): gates GO 1,
BLOCKED 5, UNKNOWN 0; flags success 1, failed 5; evaluation agree
1, diverge 5; Law 2 validation 101 frame, 0 violation. 5 BLOCKED
là hậu quả ball drift của mẫu (không phải lỗi chain). Phase mẫu
nay ổn định hơn nhờ stable possession rule (MU possession ở
t=0/2.5/5, BOU ở t=7/9, MU lại ở t=10) nhưng vẫn chỉ mang tính
demo — mẫu scripted không dùng để kết luận phase thật.
