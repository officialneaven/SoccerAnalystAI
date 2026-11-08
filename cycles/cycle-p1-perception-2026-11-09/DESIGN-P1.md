# DESIGN-P1 v4.1 — Perception B3 + M1 anchor fix — ☐ Not done

- Ngày: 2026-11-09 (v4.1: sửa theo QC-DESIGN-P1-round4 — verdict PASS, 0 Chặn, 5 Cần sửa C23–C27 + 4 Khuyến nghị R16–R19).
- Lệnh ba: "P1 Perception trước" (2026-11-09 00:21, chọn giữa L6 và P1).
- Baseline: v10, commit `94697f0` (sim.ts md5 `d91d11b6…`). Branch turnk3 KHÔNG merge — P1 làm trên v10, không đụng TURN_MAX/TURN_K/D_PIVOT/ABRAKE. Defect peakSpeedInstant (de Ligt 146,75 m/s) là chẩn đoán riêng, KHÔNG thuộc P1.
- Nguồn: FIFA plan P1 (PLAN-ENGINE-MISSING-FIFA.md); brain round-02 (PER-01–PER-04); MAPPING.md B3 (MISSING); DIAG-PHASE-POSITIONS.md M1/M2/M4.
- Trạng thái: ☐ Not done. Không ghi Done / green_bug_free.

## 0. Phạm vi — tối thiểu-khả thi, một vòng, một cơ chế chủ

P1 tấn công gốc rễ đứng yên từ phía perception (brain round-02: đứng yên 18,2s = 3 starvation — decision + perception + intent). Vòng này implement **một lát dọc duy nhất**: substrate perception + async clocks + persistent intent + M1. Không lấn P2 (space: không Voronoi/pitch-control/lane làm input quyết định — `laneClear` giữ nguyên làm cổng sprint), không L6 (passer-side filter), không EP56 (chưa ra), không P3/P4/P5.

Thứ tự trong vòng (6 bước, mỗi bước đo được, không gộp mù):
1. **M1** — fix anchor (bảng + mirror-y + fixture JSON) + flank sanity test.
2. **P1-SUB** — substrate perception: mental map + scan + confidence decay (module mới `perception.ts`, pure).
3. **P1-CLK** — async micro-decide clocks + persistent intent lifecycle (intent phủ cả cửa sổ carrier-null).
4. **P1-HOLD** — HOLD_SHAPE ≠ đứng yên: DF/GK micro-movement.
5. **P1-REC** — receiver 3 giai đoạn (anticipation / commitment / ball tracking).
6. **P1-USE** — MỘT consumer duy nhất của perceived state: chấm điểm target chuyền trong `decide()` (+ M2 store đi kèm). Mọi quyết định khác giữ true positions trong vòng này (liệt kê ở §7).

**Luật pipeline (R6): toàn bộ perception (scan, stagger, decay, micro-decide) KHÔNG tiêu thụ RNG** — mọi lịch trình là hàm deterministic của tick + player index. A/B reproduction digit-for-digit (§9) phụ thuộc vào luật này.

**Defer có chủ đích:** occlusion (OcclusionResolver, round-02 §5) — defer sang R2, không phải quên. Foveal ±5° (round-02 §1.4) — không dùng trong R1 (chỉ functional ±60° + peripheral ±100°). Uncertainty radius `unc` — không dùng trong R1 (R2).

## 1. M1 — fix anchor (cơ chế đã biết, sửa 3 chỗ — bảng + mirror + fixture)

**Lỗi (DIAG-PHASE-POSITIONS §4 M1):** bảng `ANCHORS` (sim.ts:171) đặt DR [25,10]/DL [25,58] — ngược quy ước so với AML [65,12]/AMR [65,56] (y<34 = cánh trái khi đội tấn công +x). `anchorFor` chỉ mirror x cho đội khách, giữ nguyên y. Hậu quả: Mazraoui, Shaw (MU) + Saka, Tzolis (ARS) sai cánh 100% (20.475 player-frames).

**Chặn QC-1 B1 — fixture dùng custom anchor, table fix bị bypass:** cả 22 cầu thủ ở cả 2 fixture JSON đều có custom `anchor`, và `anchorForPlayer` (sim.ts:197-201) ưu tiên custom anchor hơn bảng. Chỉ sửa bảng + mirror-y thì Mazraoui/Shaw vẫn sai, còn lật Timber/Calafiori (đang đúng) thành sai. Vì vậy M1 sửa **3 chỗ**:

- (a) Đổi bảng `ANCHORS`: DR [25,58], DL [25,10]. (DC/DM/MC/AMC/STC/GK ở y=34 không đổi; WBL [40,8]/WBR [40,60], ML [50,12]/MR [50,56] đã đúng quy ước — chỉ kiểm tra lại, không đổi giá trị.)
- (b) `anchorFor` (sim.ts:194) + `anchorForPlayer` (sim.ts:199): đội khách mirror cả y: `[PITCH_LENGTH − a[0], PITCH_WIDTH − a[1]]`. Kiểm chứng tay sau sửa (đã tính lại đầy đủ 14 vị trí × 2 đội, QC-1 Phụ lục A — đều đúng): home DR y=58 (phải ✓), DL y=10 (trái ✓); away DR [85,10] (phải của đội tấn công −x ✓), DL [85,58] (trái ✓); away AML [45,56] (trái ✓), AMR [45,12] (phải ✓).
- (c) **`anchorFor`/`anchorForPlayer` phải được `export`** (hiện là module-private — test unit cần import).
- (d) **Sửa custom anchor trong cả 2 fixture JSON** (fixture là data, xem `engine/src/fixtures.ts:1-3` "The JSON is data, not code" — đây là thay đổi data có lý do riêng): DR `[25,10]` → `[25,58]`, DL `[25,58]` → `[25,10]`, cho cả home lẫn away. **Tổng 6 giá trị** (đã đếm tay từ file, QC-2 §E xác nhận: `fixtures-mu-vs-arsenal.json` 4 giá trị — home DR/DL + away DR/DL; `fixtures-mu-3421-vs-arsenal.json` 2 giá trị — away DR/DL; đội home 3421 đá 3-4-2-1 nên không có DR/DL). AML/AMR custom `[65,12]`/`[65,56]` đã khớp bảng, không đổi.
- (e) Cập nhật comment `engine/src/types.ts:78-79` ("Away mirrors x" → "Away mirrors x and y").
- (f) **Tác dụng phụ đã biết (QC-2 C16 — đính chính v2):** mirror-y hoán đổi cặp custom anchor đối xứng cho đội khách — **chỉ cặp DC away `[24,26]`/`[24,42]` đổi bên trái/phải cho nhau (mỗi fixture 1 cặp)**. MC/AMC away đều ở y=34 (DM `[38,34]`, MC `[52,34]`, AMC `[65,34]`) nên không đổi; đội home không bị mirror; MC/AMC home ở fixture 3421 (`[45,26]`/`[45,42]`, `[68,26]`/`[68,42]`) là home nên không đổi. Vô hại về role (cùng vị trí DC) nhưng đổi identity theo cánh — test nào assert cầu thủ theo tên + cánh phải kiểm tra lại (ghi vào IMPLEMENT-P1.md nếu có test lật).
- (g) `adjustedAnchor` (sim.ts:568): `Math.sign(y − PITCH_WIDTH/2)` dùng y đã mirror — tự đúng sau (b), không đổi code; ghi test khẳng định.
- **Không đụng:** mọi chỗ mirror-x khác (attackFrame, wall, goalX — sim.ts:668, :1606, :1731, :2414, :2496-2497, :3872) là frame tấn công, không phải anchor — giữ nguyên.

**Flank sanity test (chạy mỗi lần suite) — QC-2 R7:** assertion "0 frame sai cánh" trên vị trí runtime mọi frame là flaky (winger cắt vào trong, defender bám mark qua cánh — chuyển động hợp lệ). Test mới `flank.test.ts` có 3 lớp:
- (i) unit `anchorFor` 14 vị trí × 2 đội (export theo (c)) — **0 sai (hard gate)**.
- (ii) `adjustedAnchor` runtime: 0 sai (hard gate) — đây là cái M1 sửa.
- (iii) vị trí runtime trong **cửa sổ settle**: sample snapshot 1/s trong 3s sau kickoff và 3s sau mỗi restart — assert **0 frame sai cánh** cho wide roles (|anchor y − 34| ≥ 20) trong các cửa sổ này (cầu thủ ở gần anchor lúc settle; cắt vào trong lúc open play không tính). Cổng M1 ở §8 dùng đúng định nghĩa này.

## 2. P1-SUB — substrate perception (`engine/src/perception.ts`, mới, pure)

**Nguyên tắc (round-02 PER-01/PER-02), có qualifier R1 (QC-1 C13):** World State (sự thật engine biết) TÁCH KHỎI Perception State (cái từng cầu thủ biết). **Trong R1, chỉ pass scoring (+ M2 store đi kèm) dùng perception; các quyết định khác giữ true positions theo §7.** Không giả vờ không biết bằng cách random vị trí (PER-02).

**Dữ liệu — per-player mental map (lưu trên SimPlayer, field mới `perception`):**
```ts
interface PerceivedTrack {
  lastX: number; lastY: number;   // vị trí quan sát gần nhất
  vx: number; vy: number;         // vận tốc quan sát gần nhất (m/s)
  lastSeenTick: number;
  visibility: "DIRECT" | "PERIPHERAL" | "MEMORY"; // lớp của lần cập nhật gần nhất
}
interface PlayerPerception {
  ball: PerceivedTrack;
  mates: Map<number, PerceivedTrack>;  // key = player index trong Sim.players (0–21)
  opps: Map<number, PerceivedTrack>;
  nextScanTick: number;
  scanCount: number;                   // per-player, cho metrics
}
```
- **Lazy evaluation (quyết định thiết kế — ghi rõ):** giữa các lần scan, track KHÔNG cập nhật mỗi tick. Vị trí ước lượng + confidence chỉ tính khi ĐỌC: `estPos = last + v·dt`, `dt = (tick − lastSeenTick)/30`. Cost ước lượng bằng số (QC-1 R2): scan ~0,3–0,4 lần/tick toàn đội × ~22 check góc/khoảng cách ≈ 10 check/tick; peripheral 10Hz: ~7 cầu thủ/tick × 21 entity squared-distance ≈ 150 check/tick; đọc est/conf khi decide/micro-decide thêm vài chục flop — tổng vài trăm phép/tick, rẻ nhưng KHÔNG phải "≈ 0".
- **Không noise vị trí trong R1:** giới hạn perception thể hiện bằng (a) staleness — vị trí dự đoán lệch dần khỏi thật, (b) confidence-gated usability — BLANK thì dùng role prior (vị trí kỳ vọng theo anchor), không dùng tọa độ thật, (c) lớp visibility. Không thêm nhiễu giả — nhiễu làm A/B ồn và không kiểm chứng được.
- **UNKNOWN_POSITION ≠ UNKNOWN_ROLE:** khi track BLANK, cầu thủ vẫn biết role/zone kỳ vọng của đối tượng (anchor của nó) — chỉ không biết tọa độ chính xác.

**Scan scheduler (PER-01, PER-03):**
- Mỗi cầu thủ có clock scan riêng, lệch pha theo index (không rng — deterministic, không làm xáo RNG stream của sim): `interval[position]` + `(playerIndex % 5) × 3` tick stagger. `playerIndex` = index trong `Sim.players` (0–21, home 0–10, away 11–21). Interval lưu trên player (tính 1 lần lúc init theo vị trí; GK tính lại mỗi lần scan theo danger — xem dưới).
- Khoảng scan theo vị trí (PROVISIONAL — tuning range của round-02, KHÔNG phải dữ liệu đo; midpoint đã kiểm đúng round-02 §2.2): CM/DM 1,7s; CB 2,0s; FB/WB 2,25s; Winger 2,6s; ST 2,85s; GK 1,75s mặc định. **Mapping đầy đủ 14 vị trí:** ML/MR → Winger (2,6s); AMC → CM/DM (1,7s); WBL/WBR → FB/WB (2,25s); STC → ST (2,85s); AML/AMR → Winger (2,6s); DC/DL/DR → CB/FB theo nhóm (DL/DR 2,25s, DC 2,0s); DM/MC → CM/DM (1,7s). **GK theo pha bóng:** bóng trong 1/3 sân nhà của GK (`dangerAttack > 73`, sim.ts:1729) → 1,0s; ngược lại → 2,5s.
- **Facing (PROVISIONAL, đơn giản hóa R1 + caveat QC-1 C4):** hướng nhìn = `headingCurr` khi non-null VÀ cầu thủ đã di chuyển trong 30 tick gần nhất; ngược lại = hướng về phía bóng. `headingCurr` null (trước tick đầu sau reset — sim.ts:295-298, :756, :1906) → hướng về bóng. **Caveat ghi rõ:** heading là movement-direction proxy, KHÔNG phải facing thật (code comment sim.ts:241-243: vx/vy là PROXY cho facing, "never presented as facing itself"); khi jockey/mark, cầu thủ chạy một hướng nhưng mặt hướng về bóng/carrier — R1 chấp nhận xấp xỉ này có chủ đích. Foveal ±5° (round-02 §1.4) không dùng trong R1.
- **Phạm vi DIRECT (QC-1 C5/R1):** cone chức năng ±60° quanh facing, **giới hạn 40m** (PROVISIONAL — ngoài 40m, entity trong cone cũng chỉ được PERIPHERAL: presence + vị trí thô). Entity trong ±100° hoặc trong 15m (bất kể hướng) được PERIPHERAL (confidence `C0 = 0,5`); ngoài ra giữ MEMORY (dự đoán).
- **Event-driven (PER-01):** kick → ball track của MỌI cầu thủ = DIRECT tại vị trí/vận tốc bóng lúc kick (bóng bay ai cũng thấy). Turnover / reception / duel → các cầu thủ liên quan (carrier mới, receiver, 2 defender gần nhất) được scan ngay (`nextScanTick = tick`).
- **Peripheral 10Hz:** mỗi 3 tick, cầu thủ kiểm tra entity trong 15m (stagger `tick % 3 === playerIndex % 3`), cập nhật PERIPHERAL. Dùng squared-distance pre-filter.

**Confidence decay (PER-02):** `C(t) = C0 · e^(−λt)`, `λ = ln2 / halfLife`. **`C0 = 1,0` cho DIRECT, `C0 = 0,5` cho PERIPHERAL** (C0 là confidence TẠI lúc update; decay áp dụng sau đó). Half-life (PROVISIONAL, round-02 §2.4 — đã kiểm đúng): bóng đang bay 0,4s; bóng trên sân 0,7s; đối thủ gần 1,2s; đồng đội gần 2,0s; đối thủ xa 2,0s; đồng đội xa 3,0s; GK đối phương 1,5s. BLANK khi C < 0,15. **Ghi nhận lệch (QC-1 C3):** với threshold C < 0,15, BLANK xảy ra tại t ≈ 2,74 × halfLife — bóng bay 1,09s (round-02: 1,2s ✓), bóng sân 1,92s (2,0s ✓), đối gần 3,28s (3,5s ✓), đồng gần 5,47s (5,0s, lệch ~9%), đối xa 5,47s (5,5s ✓), **đồng xa 8,21s (round-02: 7,0s, lệch ~17%)**, GK đối 4,11s (4,0s ✓). Thiết kế chọn threshold thay cho bảng BLANK times của round-02 (§2.4) — lệch đồng xa được ghi nhận, không giấu.
- "Gần" = khoảng cách ước lượng < 15m tại lúc đọc; "xa" còn lại.

## 3. P1-CLK — async clocks + persistent intent (VIẾT LẠI theo QC-1 B2 + QC-2 B8/C17 + QC-3 R11/R14/R15)

**Tiền đề cũ SAI — ghi rõ để không lặp lại:** v1 viết "run hết cap 10m (M1) / 3m (M2) thì mất run → drift về neo/đứng". **Sai với code v10.** `currentRun` (sim.ts:593-600) khi run hết cap thì fall through NGAY trong cùng call, cùng tick, tới nhánh M2 rồi M1 và issue run mới từ vị trí hiện tại (`issue()` đặt `runStartX/Y = p.x/p.y`, sim.ts:634-635). Với mọi role in-possession (Attack/Progress/BuildUp), `m1Direction`/`attackRunGate` luôn trả hướng ≠ `[0,0]` — **re-issue luôn thành công**; `currentRun` thực tế không bao giờ trả `null` vì hết cap giữa trận (chỉ trả `null` khi `!carrier`, sim.ts:595). "Extend run từ vị trí hiện tại" (§3(b)(i) v1) = hành vi hiện có, không phải thay đổi mới. Claim "hết cap → về neo" là DIAG M4 trích số dòng cũ, được lặp lại mà không re-verify trên code v10.

**Các đường về anchor drift còn tồn tại trong v10 (đây mới là mục tiêu thật của §3):**
1. **Cửa sổ carrier-null (G1 — nguồn lớn nhất, P1 nay đặt tên và xử lý):** flight (carrier ALWAYS null trong flight — comment sim.ts:1186), loose ball, dead ball/restart. Trong các cửa sổ này, nhánh carrier-side VÀ nhánh defend đều yêu cầu `this.carrier` nên bị bỏ qua hoàn toàn; `tx/ty` giữ mặc định anchor (sim.ts:1496-1498). Ước lượng thô: ~850 pass/trận × flight trung bình ~0,75s (pass ~15m @ `PASS_SPEED_M_S = 20`, pass.ts:13) → ~640s/5400s ≈ **12% thời gian trận**, trong đó 20/22 cầu thủ ở anchor drift. Chỉ flight receiver + loose-ball chasers (dist < 15m, sim.ts:~1787) + GK là ngoại lệ.
2. **GK/WBL/WBR point-based** (sim.ts:1528-1544): target = anchor + offset tĩnh (runM 8/4/0m) — không gọi `currentRun`.
3. **Defending-side Holding Line / Covering / Guarding = anchor target** (sim.ts:1638-1656): mark xa hơn 12m → về anchor (hoặc anchor − 2m).
4. **Arrival braking `vAllow → 0` tại static target** (sim.ts:906-920): target tĩnh → cầu thủ tới nơi rồi đứng; đây là cơ chế khóa đứng yên sau khi đã về neo.

**Thay đổi — successor intent (định nghĩa lại, chỉ sửa các đường trên):**
- (a) **Micro-decide 5Hz lệch pha:** `microPhase` tính tại chỗ = `playerIndex % 6` (KHÔNG lưu thành field — QC-1 C7). **Predicate kích hoạt (QC-4 C23):** micro-decide của cầu thủ chạy khi `tick % 6 === microPhase` (không phải `tick % 6 === 0` cho mọi cầu thủ — stagger phải giữ). **Thứ tự đầy đủ trong `step()` (QC-2 C17(ii)):** `assignEffort()` (sim.ts:1446) → `refreshTeamRoles(tick)` (:1467) → **scan** (chạy trước micro-decide — micro-decide đọc perception) → **micro-decide** (trước movement loop, intent có hiệu lực cùng tick) → movement loop (:1488+) → `decide()` (tick % 90 === 0, :2214, chạy sau movement loop; rebuild store — overwrite store micro-refresh CHỈ khi carrier có `microPhase === 0` (tick 90 chỉ là micro tick của carrier có `playerIndex % 6 === 0`, tức 4/22 carrier); các tick `decide()` còn lại không có micro-refresh cùng tick — vô hại vì `decide()` tự rebuild store. Helper gọi 2 lần trong cùng tick trùng là an toàn (lần 2 đọc `oldPlayers` = store micro, không reset `m2Entry` của cầu thủ còn trong store — idempotent).) → snapshot (tick % 30). Micro-decide CHỈ re-evaluate intent (đọc perception + chọn 1 trong 4 trạng thái §3(c)) — không chạy full decision tree, không scoring lại toàn bộ mates (trừ refresh store của carrier ở §5 — và refresh đó cũng là scoring thuần, không roll; QC-1 R3).
- (b) **Successor intent — phát khi nào, đọc khi nào (tách 2 điều kiện — QC-2 C17(i)):** micro-decide KHÔNG gọi `currentRun` để "thử" (hàm có side-effect issue run, sim.ts:613-646). Thay vào đó: **micro-decide phát intent rộng** — cho mọi cầu thủ không chấn thương, không phải restart taker, tại micro tick của họ (refresh target theo kind); **movement loop đọc intent hẹp** — chỉ khi điều kiện đọc §3(d) thỏa. Intent phát mà không được đọc thì nằm chờ (tối đa tới hạn §3(c)); không gây hại vì loop không đọc nó khi run/defend/point-based đã nhận. `intentEndReason` `superseded-by-run` / `superseded-by-defend` đếm các trường hợp này.
- (c) **OffBallBehavior tối thiểu R1 — 4 trạng thái, KHÔNG chồng chéo state có sẵn (QC-1 C8):**
  - `SUPPORT` — **định nghĩa lại (QC-2 B8):** target = anchor + 25% về phía **vị trí ước lượng của bóng** (ball track), cap 6m. Một công thức cho cả 2 cửa sổ: khi có carrier, bóng ở chân carrier nên ball track ≈ carrier; khi carrier-null, bóng là reference duy nhất tin cậy được. Không cần carrier để tính SUPPORT.
  - `RECOVER` — về shape khi bóng đổi cánh / sau turnover; target = anchor + micro-adjust theo §4 (intent có thời hạn + micro-adjust, không phải drift thụ động).
  - `HOLD_SHAPE` — giữ cấu trúc + micro-adjust liên tục theo §4.
  - `HOLD` — trạng thái chờ của §5: receiver đã đủ cap anticipation, giữ vị trí hiện tại tới kick.
  - **COVER bị loại khỏi intent** — Covering đã tồn tại trong nhánh defend (sim.ts:1641-1646, lùi 2m khi đồng đội press); intent không duplicate nó.
  - Intent lưu trên SimPlayer: `offBallIntent: { kind, tx, ty, issuedTick, untilTick } | null`.
  - **Hạn intent (QC-2 C17(iii)):** HOLD_SHAPE / SUPPORT: `untilTick = issuedTick + 90` tick (3s, micro-decide re-issue); RECOVER: `issuedTick + 180` tick (6s) hoặc tới target (cái nào trước); HOLD: tới kick tiếp theo hoặc store refresh, tối đa 90 tick. **Mọi intent hết hạn khi possession đổi** (end reason `possession-change`).
  - **Loại trừ (QC-2 C17(iv)):** cầu thủ chấn thương (`p.injured`) không được phát intent (nhánh run cũng bỏ qua injured, sim.ts:1551); restart taker không được phát intent.
- (d) **Điều kiện đọc intent — theo TRẠNG THÁI, không theo giá trị tx/ty (QC-2 B8 — viết lại hoàn toàn; QC-3 R11 bổ sung disjunct restriction):** v2 viết "nếu tx/ty vẫn là anchor mặc định" — SAI vì Holding Line/Guarding đặt target đúng bằng anchor (sim.ts:1647-1656), điều kiện đó sẽ ghi đè nhánh defend, mâu thuẫn thứ tự defend > intent. Điều kiện đúng (4 điều kiện, tất cả phải thỏa):
  1. **Không có live run** — `currentRun` trả `null` (hoặc không được gọi: GK/WBL/WBR, injured, restart) — ghi bằng cờ `runDecided === false` trong loop (per-tick local, sim.ts:1508, set :1563; không phải so sánh tx/ty).
  2. **`p.defState === null` HOẶC đang trong restart restriction mà carrier là taker** — không nhánh defend nào nhận cầu thủ trong tick này (bao gồm Holding Line/Guarding/Covering). Phân biệt duy nhất giữa "không nhánh nào nhận" và "nhánh defend nhận nhưng target = anchor" là `defState`, không phải giá trị tx/ty. (defState được reset về null khi `!carrier` ở sim.ts:1518 và trước nhánh carrier-side ở :1520, nên điều kiện này đúng cả trong cửa sổ carrier-null.) **Disjunct restriction (QC-3 R11):** nhánh defend không chạy khi `this.restartRestriction && this.carrier === this.restartRestriction.taker` (sim.ts:1581-1582), và `defState` giữ giá trị cũ (stale — comment `episodeKey` :831-837) vì không gì clear nó trong cửa sổ này (clear thật ở sim.ts:1518 khi `!carrier`, :1520 phía carrier, :1674 nhánh defend else — KHÔNG phải :1212/:1214, QC-4 C27). Không có disjunct này, cầu thủ đối phương có `defState` stale (ví dụ `"Pressing"`) sẽ bị chặn đọc intent suốt cửa sổ restriction (~90 tick) dù không nhánh defend nào thực sự nhận họ — chỉ mất coverage intent, không sinh chuyển động sai. Disjunct này an toàn: restart override vẫn thắng intent cho cầu thủ trong zone (nó chạy sau intent trong loop, last-wins).
  3. **Không bị point-based claim** — cầu thủ KHÔNG thuộc nhóm point-based (GK/WBL/WBR) trong tick này. **Xếp hạng (QC-2 B8): point-based THẮNG intent** — WBL/WBR point-based là role được thiết kế tĩnh (code comment: "DEFERRED by design … needing its own design + gates"); intent không ghi đè role có chủ đích này. G5 giữ nguyên là gap ngoài P1. GK cũng được GK block (:1721-1786) ghi đè sau đó — cờ point-based là belt-and-braces.
  4. **Có intent sống** — `offBallIntent !== null && tick <= untilTick`.
  - **Vị trí chèn trong loop:** sau nhánh carrier-side/defend, **trước nhánh flight** (sim.ts:1681) — để flight / GK / loose-ball / restart / corner / wall (đều ở sau) vẫn ghi đè intent theo thứ tự đã nêu. Thứ tự đầy đủ: wall > corner > restart > loose-ball > GK > flight > defend > run > **intent** > anchor drift (khớp comment `episodeKey` sim.ts:772 và last-wins trong loop — QC-2 §E đã đối chiếu).
- (e) **Intent kết thúc khi nào — enum `intentEndReason` (Sim-level counter map, không phải field per-player; QC-3 R14 thêm lý do thứ 9):** `carrier-change | possession-change | target-reached | event-kick | event-turnover | superseded-by-run | superseded-by-defend | superseded-by-flight | expired`. `superseded-by-flight` đếm trường hợp flight branch (:1681) ghi đè intent — intent được chèn trước flight nên flight override không có lý do nào trong 8 lý do cũ bao phủ. `scanCount`: field per-player (§2) + tổng Sim-level suy ra bằng tổng — ghi rõ 2 tầng để khỏi mơ hồ.
- (f) **Guard chống đóng băng — viết lại (QC-1 C9 + QC-2 R9 + QC-3 R15):** guard chỉ phát khi cầu thủ KHÔNG có intent/run/defending state VÀ ở trong 0,5m của target ≥ 90 tick liên tiếp (3s). Khi đó: target = vị trí hiện tại + 2m về phía **vị trí hiện tại của bóng (vector, không phải trục y)** — sửa no-op khi `ballY ≈ playerY`; effort jog; hiệu lực 30 tick. **Fallback (QC-3 R15):** nếu `dist(cầu thủ, bóng) < 0,5m` thì vector hướng suy biến (normalize vector 0 → NaN) — guard KHÔNG phát trong tick đó (bỏ qua, kiểm tra lại tick sau). Sau guard, cầu thủ nhận HOLD_SHAPE intent mới (không drift về anchor — không yo-yo). Loại trừ: GK đang Holding Ball (`gkState === "Holding Ball"`), restart taker, cầu thủ chấn thương. **Counters riêng (Sim-level):** `guardAdjustCount` (số lần kích hoạt) + `guardActiveTicks` (số player-tick guard đang hiệu lực) + `guardStandTicks` (số player-tick guard hiệu lực mà cầu thủ vẫn đứng — subset của guardActiveTicks). A/B báo stand% 2 số: `standPct` (tổng) và `standPctExGuard = (standTicks − guardStandTicks) / (totalPlayerTicks − guardActiveTicks)` — phân biệt "stand% giảm nhờ intent" vs "nhờ guard". Guard được ghi rõ là last-resort anti-freeze, không phải hành vi chiến thuật (round-02 §8: không ép chuyển động giả để qua cổng).
- (g) **Episode key (QC-2 C19 + QC-3 R12):** `episodeKey()` (sim.ts:772) thêm nhánh `intent:<kind>` — vị trí trong first-match-wins: **sau run, trước anchor** (khớp thứ tự §3(d): wall > corner > restart > loose-ball > GK > flight > defend > run > intent > anchor). Nhánh chỉ kích hoạt khi intent tồn tại (`p.offBallIntent !== null`); không có intent thì capped run vẫn key `'anchor'` (fallback đúng). **Test (QC-3 R12): giữ nguyên assertion `'anchor'` tại `l8-accel-ramp.test.ts:88-93`** (vẫn đúng dưới v4 khi không set intent — đây là test duy nhất khẳng định "capped run → `'anchor'`") và **thêm một test/assert riêng cho nhánh `intent:*`** (set `p.offBallIntent = { kind: "HOLD_SHAPE", tx, ty, issuedTick, untilTick }` rồi assert key `intent:HOLD_SHAPE`). Các assert `'anchor'` khác (`:105`, `:127`) vẫn đúng vì không có intent được set — ghi rõ điều kiện này trong §9.

## 4. P1-HOLD — HOLD_SHAPE ≠ đứng yên (DF/GK micro-movement)

**Vấn đề (DIAG M2/M7):** DF đứng yên 57,5%, GK 71,1% — Holding Line/Guarding/Covering target = đúng điểm neo → tới nơi là đứng.

**Thay đổi (chỉ 2 chỗ, PROVISIONAL, biên nhỏ):**
- (a) **Defensive line shift (QC-1 B3 — định nghĩa lại theo phía; QC-2 C18 + QC-3 R13 — công thức tường minh):** `ballAttackX = attackX(defSide, ballX)` — attack-frame của **đội đang phòng thủ** = khoảng cách từ bóng tới cầu môn của đội thủ. Shift tính theo attack-frame: `sxAttack = clamp(ballAttackX − 55, −10, +10) × 0,3`. **Công thức đổi dấu tường minh (QC-3 R13):** `sx = dir × sxAttack` với `dir = +1` (home) / `−1` (away), rồi `tx = ax + sx`. `sy = clamp(ballY − ay, −5, +5) × 0,3` (y tuyệt đối, không vấn đề). Biên tối đa ±3m x / ±1,5m y. **`ax/ay` là `adjustedAnchor`** (đã gồm lineHeight/width shift), không phải anchor thô.
  - Công thức tường minh: Holding Line / Guarding: `tx = ax + sx, ty = ay + sy`; Covering: `tx = ax + sx − dir·2, ty = ay + sy` (giữ offset −dir·2 của Covering, cộng thêm shift — không thay thế offset).
  - Ví dụ số 1 — bóng ở x=80, home đang tấn công, away thủ: defSide=away, ballAttackX = 110−80 = 30 → sxAttack = clamp(−25) × 0,3 = −3 → `sx = (−1) × (−3) = +3` → anchor away x≈85 thành **88** (lùi 3m về cầu môn khi bóng cách cầu môn 30m).
  - Ví dụ số 2 — bóng ở x=30, away đang tấn công, home thủ: defSide=home, ballAttackX = 30 → sxAttack = −3 → `sx = (+1) × (−3) = −3` → anchor home x≈25 thành **22** (lùi 3m). Nhất quán cả 2 đội: bóng càng gần cầu môn mình thì line càng lùi; bóng xa (ballAttackX=80) → sxAttack = +3 (dâng 3m).
- (b) **GK set-position (QC-1 B4 + QC-2 C15 — viết lại theo phía + đủ delta 2 nhánh + lý do chiều depth):** home `tx = 1,5 + depth`, away `tx = 108,5 − depth`; `depth = 1,5 × clamp((dangerAttack − 73) / 37, 0, 1)` — 0 khi dangerAttack ≤ 73, 1,5m khi dangerAttack = 110.
  - **Delta đủ 2 nhánh:** nhánh sweep (không nguy hiểm): `tx = ax ≈ 5m` → `1,5m`; nhánh danger: `tx = 1,5m cố định` (sim.ts:1731) → `1,5–3,0m`. `ty` đã align theo bóng mọi tick (nhánh danger :1731 + nhánh sweep :1774-1786 `ty = clamp(ballY, 30, 38)`) — không đổi.
  - **Lý do chiều depth tăng theo danger (PROVISIONAL):** bóng càng gần cầu môn thì GK càng dâng ra để **cắt góc sút** (góc sút thu hẹp khi GK tiến lên); cap 3,0m để GK vẫn trong tầm cover miệng cầu môn (reach ~3,3m theo code comment sim.ts:1722-1728 — 6m mới là khoảng không cover được, 3,0m vẫn cover được). Đi ngược "càng nguy hiểm càng bám vạch" có chủ đích, ghi lý do rõ.
  - **Test phải cập nhật, nêu tên cả 2 (QC-2 C15):** `amend-d.test.ts:338` T8 sweep — assertion `tx` đổi từ anchor x sang `1,5 + depth` (trong scenario này depth = 0 → 1,5m); `ty` giữ nguyên. `amend-d.test.ts:362-377` T8 danger — bóng ở x=10 → `dangerAttack = attackX(away, 10) = 100` → `depth ≈ 1,09` → `tx mới ≈ 2,59` → assertion cũ `|gk.x − 1,5| < 0,5` FAIL; assertion mới `tx = 1,5 + depth` (≈ 2,6 tại bóng x=10). T8 shot (`:380+`) không bị ảnh hưởng (shot-tracking thắng sweep, `tx` không đổi — đã kiểm). Cập nhật với lý do thay đổi hành vi có chủ đích.

## 5. P1-REC — receiver 3 giai đoạn (PER-04) — VIẾT LẠI §5(a) theo QC-3 B9/B10

**Định nghĩa đo (đã xác lập):** recvDisp = độ dời ròng của receiver từ vị trí lúc kick đến vị trí lúc reception (cửa sổ bóng bay). Thật median 2,3m; engine L5c ~5,2m.

### 5.0 Cơ chế chặn M1 — luật chung (QC-2 B6/B7, sửa lại theo QC-3 B9/B10)

**Vấn đề gốc:** `currentRun` fall through M2 → M1 (comment sim.ts:676 "M2 refused (guard/exclusion) → fall through to M1"), và live-run continuation (:604-606) trả về trước mọi kiểm tra store. V3 đặt set `m2Entry` trong nhánh M2 — **sai vị trí** (QC-3 B9): nhánh M2 chỉ tới được khi KHÔNG có live run, nên receiver vào store giữa chừng một run M1 (cap 10m) thì chạy M1 tới hết cap rồi `m2Entry` mới được set tại vị trí đã dời — bound 1,5m đo sai điểm bắt đầu. V3 đặt clear `m2Entry` "trong block :597-600" — **sai phạm vi** (QC-3 B10): block này kích hoạt cả khi `runKind === null`, nên sau invalidation B7 đặt `runKind = null` ở tick T, tick T+1 block xóa `m2Entry` → luật chặn chỉ tồn tại đúng 1 tick.

**Fields mới (SimPlayer):**
```ts
m2EntryX: number | null; m2EntryY: number | null;   // vị trí lúc lần đầu vào store trong context hiện tại
m2EntryPoss: TeamSide | null;                        // stamp context: possession lúc set
m2EntryCarrier: SimPlayer | null;                    // stamp context: carrier lúc set
```
`distFromEntry(p) = dist(p.x, p.y, p.m2EntryX, p.m2EntryY)` — **net displacement** từ điểm entry (đây chính là cái recvDisp đo; QC-2 R10: bound trên net displacement pre-kick, KHÔNG bound tổng quãng đường). `capRemaining(p) = 1,5 − distFromEntry(p)`.

**Điều kiện chặn (một predicate duy nhất, dùng ở 2 chỗ):**
```
m2BlockHolds(p) = p.m2EntryX !== null
  AND (capRemaining(p) ≤ 0
    OR (ant tồn tại AND ant.side === p.side AND !ant.players.includes(p)))   // store-drop
```
**KHÔNG chặn** khi M2 bị từ chối vì `pressedNoLane`/`lineOk` trong lúc cầu thủ đang trong store và cap còn dư — 2 trường hợp này vẫn fall through M1 như hiện tại (đó là press-escape, không phải anticipation — xem §5(a)(ii) cuối).

**Set/clear — 3 vị trí, mỗi vị trí một vai trò (không trùng, đều idempotent):**
1. **Set chính — helper `updateAnticipation(newStore, tick)` (QC-3 B9.1):** store CHỈ được gán qua helper này (thay cho gán trực tiếp `this.anticipation = …` ở `decide()` :2570 và micro-decide refresh). Helper:
   - (i) Đọc context hiện tại (`this.possession`, `this.carrier`), so với `anticipationContext` (field mới trên Sim: `{ possession, carrier } | null`, cập nhật mỗi lần helper chạy). Nếu context đổi → clear `m2Entry` (+ stamp) cho **mọi cầu thủ**, và coi mọi member của store mới là "newly entered" (oldPlayers = []).
   - (ii) Ngược lại, oldPlayers = `this.anticipation ? this.anticipation.players : []`.
   - (iii) Với mỗi `p` trong `newStore.players` mà KHÔNG có trong oldPlayers (newly entered, hoặc context mới): nếu `p.m2EntryX === null` → set `m2Entry = (p.x, p.y)` + stamp (possession, carrier) hiện tại; nếu `p.runKind === "m1"` → **hủy live M1** (`p.runKind = null; p.runBranch = null`) — anticipation regime tiếp quản ngay khi carrier muốn chuyền cho cầu thủ này. Nếu `m2Entry !== null` (re-entry cùng context) → KHÔNG reset m2Entry (luật B6: bound theo context không vỡ), vẫn hủy live M1 nếu có (trong thực tế là vacuous — khi bị drop, luật chặn trả null nên không có M1 run — nhưng ghi rõ cho đủ).
   - (iv) Cầu thủ trong old store mà không có trong new store (dropped): helper không làm gì (B7 invalidation trong `currentRun` xử lý live M2 của họ ở tick sau; `m2Entry` giữ nguyên — luật chặn cần nó).
   - (v) `this.anticipation = newStore; this.anticipationContext = { possession: this.possession, carrier }`. Null store (`target` null → store null) cũng đi qua helper (chỉ có bước (i)/(v), không có newly-entered).
   - **`currentRun` chỉ ĐỌC `m2Entry`, không set** — trừ fallback (3) dưới đây.
2. **Clear eager — trong `currentRun`, ngay sau block :597-600 (QC-3 B10):** clear `m2Entry` (+ stamp) CHỈ khi stamp mismatch context hiện tại:
   ```ts
   if (p.m2EntryX !== null && (p.m2EntryPoss !== this.possession || p.m2EntryCarrier !== carrier)) {
     p.m2EntryX = null; p.m2EntryY = null; p.m2EntryPoss = null; p.m2EntryCarrier = null;
   }
   ```
   Stamp làm clear này chỉ kích hoạt **đúng 1 lần mỗi lần đổi context** (sau khi clear, `m2EntryX === null` nên điều kiện sai) — không bao giờ clear lại một `m2Entry` vừa set, và **không bao giờ** kích hoạt ở nhánh `runKind === null` đơn thuần (stamp vẫn khớp context → không clear). Vai trò: dọn entry cũ trong cửa sổ stale-store (giữa lúc context đổi và lần build store tiếp theo, `currentRun` vẫn dùng store cũ — phải clear trước khi nhánh M2 đọc entry cũ). Helper (1) là clear có thẩm quyền cho toàn đội (kể cả cầu thủ không gọi `currentRun` — WBL/WBR); hai clear idempotent với nhau.
3. **Fallback set — trong nhánh M2 của `currentRun`, CHỈ cho cửa sổ stale-store sau đổi carrier CÙNG PHÍA (QC-4 C24):** nếu cầu thủ trong store VÀ `m2EntryX === null` (context vừa đổi, helper chưa chạy, clear eager (2) vừa xóa) → set `m2Entry = vị trí hiện tại` + stamp. Phạm vi: fallback CHỈ áp cho đổi carrier cùng phía (chuyền/tackle trong cùng possession) — khi đó `ant.side` vẫn khớp nên nhánh M2 tới được. **Đổi possession thì fallback là dead code:** store cũ mang `side` của phía cầm bóng cũ, cầu thủ phía mới có `p.side !== ant.side` nên nhánh M2 bị bỏ qua (`:656`); entry của phía mới do helper set ở lần refresh tiếp theo (micro ≤ 6 tick / decide ≤ 90 tick), không qua fallback. An toàn vì: sau đổi context, `:597-600` đã invalidate `runKind` (null) nên **không có live M1 run** trì hoãn lần tới nhánh M2 đầu tiên — lần tới đó xảy ra trong 1 tick sau đổi context, **khi cầu thủ gọi `currentRun` ở tick tiếp theo (không bị restart/injured chặn — nếu bị chặn thì lần tới dời tới khi restriction hết, vẫn đúng về mặt logic vì không có M2 issue nào trong lúc đó)**. Đây là set duy nhất trong `currentRun`, và chỉ tồn tại cho cửa sổ ≤ 1 tick này (trong ca cùng-phía, không bị chặn).

**Luật chặn M1 — 2 điểm chèn (bổ sung cho nhau, không phải 2 phương án thay thế — QC-3 B9.2):**
- **(A) Hủy live M1 lúc vào store** (helper (1)(iii)): cắt run M1 đang sống ngay tại thời điểm vào store. Áp cho trường hợp **entry-time**.
- **(B) Kiểm tra chặn TRƯỚC continuation (trong `currentRun`, trước :604-606):** nếu `p.runKind === "m1"` VÀ `m2BlockHolds(p)` → KHÔNG trả về live run, fall through xuống nhánh M2 (nhánh này gặp luật chặn → return null → loop đọc intent). Áp cho trường hợp **mid-run**: run M1 được issue SAU khi vào store qua đường pressedNoLane/lineOk refusal (xem §5(a)(ii) cuối), rồi cap hết dần trong lúc chạy. Chỉ cắt live run **M1** của store member; live run **M2** KHÔNG bị cắt ở đây — M2 do B7 invalidation + hết cap tự nhiên điều khiển. **Hoist `ant` (QC-4 R16):** `ant` hiện khai báo ở sim.ts:655, SAU continuation :604-606; cả (B) lẫn invalidation B7 đều cần `ant` cho disjunct store-drop của `m2BlockHolds` — implementer phải hoist `const ant = this.anticipation;` lên trước (B) (hoặc `m2BlockHolds` nhận `ant` làm tham số / đọc `this.anticipation` trực tiếp).
- Hai cơ chế này không phải 2 phương án thay thế cho cùng một ca cắt (như QC-3 yêu cầu "chọn một"): (A) xử lý entry-time, (B) xử lý mid-run — thiếu một trong hai là bound thủng ở đúng ca đó. Ghi rõ phân công này để khỏi đọc là "để cả hai lửng lơ".

**Invalidation live-run (B7 — hành vi MỚI, nêu rõ chỗ code):** trong live-run continuation (sim.ts:604-606), TRƯỚC khi trả về run đang sống: nếu `p.runKind === "m2"` VÀ `ant` tồn tại VÀ `ant.side === p.side` VÀ `!ant.players.includes(p)` → invalidate (`p.runKind = null; p.runBranch = null`) và fall through xuống nhánh M2 (nhánh này sẽ gặp luật chặn → return null → loop đọc intent). Không invalidate khi `ant` là null (chưa có store trong possession này — không có thông tin để kết luận stale) hoặc `ant.side !== p.side`. **Không áp cho run M1** — M1 run issue qua đường pressedNoLane/lineOk refusal là press-escape, không phải anticipation, và không bị store-gate (xem §5(a)(ii) cuối); nó chạy tới cap tự nhiên của nó, trừ khi (B) cắt nó vì cap anticipation đã hết. **Ngữ nghĩa cửa sổ store-null (QC-4 R17):** khi store null (`target` null → helper set `anticipation = null`), disjunct store-drop của `m2BlockHolds` chết (cần `ant` tồn tại); chỉ disjunct cap còn ràng buộc — cầu thủ từng trong store mà cap còn dư có thể chạy M1 trong cửa sổ này. Đây là hệ quả đúng theo định nghĩa (không còn anticipation regime), và bound tích lũy vẫn bắt lại khi họ vào lại store (re-entry cùng context KHÔNG reset `m2Entry` → `capRemaining` đã cạn → HOLD ngay). Ghi rõ để khỏi đọc đây là lỗ hổng khi gặp trong A/B.

**Luật chặn M1 (trong `currentRun`, sau nhánh M2, trước nhánh M1):** nếu `m2BlockHolds(p)` → return null (bỏ qua M1). Đặt sau nhánh M2 vì cần `ant` trong scope (:655) cho điều kiện store-drop.

**Thay đổi theo giai đoạn:**
- (a) **Anticipation (trước kick):** M2 store đã tồn tại (top-K từ decide, pre-pass run 3m). R1: (i) **store refresh thêm ở micro-decide của carrier** — đòi hỏi **tách vòng scoring (sim.ts:2437-2560, ~130 dòng) thành method dùng chung `scorePassTargets(carrier, tick)`** trong Sim (scoring thuần, KHÔNG roll); `decide()` giữ shot rolls, dribble roll 35%, tempo skip (sim.ts:2235, :2393) và chỉ gọi method này để lấy scored list; micro-decide của carrier gọi cùng method để refresh store (scoring-only) — **cả 2 chỗ gán store đều qua helper `updateAnticipation`** (§5.0(1)). Trên tick trùng (`tick % 90 === 0` VÀ carrier có `microPhase === 0`), `decide()` chạy sau movement loop và rebuild store, overwrite store micro-refresh (xem §3(a) — chỉ 4/22 carrier trùng tick; helper gọi 2 lần trong cùng tick là idempotent). **Flicker — sửa theo B7:** receiver đang chạy M2 mà bị micro-refresh loại khỏi store thì run M2 **kết thúc ngay** (invalidation ở live-run continuation + luật chặn M1 → return null → loop đọc intent HOLD_SHAPE/SUPPORT). Câu v2/v3 "membership kiểm tra mỗi tick, sim.ts:650" là **sai trích dẫn** — :650 chỉ kiểm tra lúc issue; check membership của live run là cơ chế mới thêm vào :604-606. **Độ bền của block (QC-3 B10):** sau invalidation ở tick T (`runKind = null`), tick T+1 block :597-600 kích hoạt vì `runKind === null` — nhưng clear eager (2) dùng **stamp**, không dùng block đó, nên `m2Entry` KHÔNG bị xóa; luật chặn vẫn thỏa ở T+1, T+2, … cho tới khi context đổi hoặc cầu thủ vào lại store với cap còn dư. (ii) **Cap pre-kick 1,5m là CUMULATIVE (QC-2 B6 — viết lại):** M2 issue cap = `min(RUN_CAP_M2_M, capRemaining(p))`; nếu `capRemaining ≤ 0` thì không issue M2 (không gọi `issue()` với cap ≤ 0) → luật chặn M1 kích hoạt → `currentRun` return null → loop đọc intent **HOLD** (target = vị trí hiện tại, effort walk) tới kick/store refresh. "Chờ" = HOLD intent, không phải đứng không lý do — HOLD được đếm riêng (`anticipationHoldTicks`). **Phạm vi của cap (ghi rõ):** cap 1,5m bound **M2 anticipation runs**; M1 run issue qua đường pressedNoLane/lineOk refusal là **press-escape** (receiver bị press < 2m, không lane — `nearestOpponent(p)` :657 + `laneClear`), không phải anticipation, và không bị cap này bound trực tiếp theo nghĩa "được chạy 10m" — thực tế (B) cắt live M1 ngay tick đầu tiên `distFromEntry ≥ 1,5m`, nên press-escape của store member tối đa ~1,8m từ entry (1,5m + ≤ 1 tick overshoot ~0,3m); cap 10m chỉ áp cho M1 của cầu thủ ngoài store. (QC-4 R18: câu cũ dễ đọc thành "press-escape được chạy 10m" trong khi cơ chế mạnh hơn lời văn.) A/B đo recvDisp cho MỌI receiver nên nếu press-escape làm recvDisp phình thì số đo sẽ thấy — không giấu trong định nghĩa.
- (b) **Commitment (lúc kick) — chốt mâu thuẫn QC-1 C2:** flight target = lead đã tính từ **perceived** positions (bóng bay tới chỗ passer nhắm theo perception — lệch khỏi thật tới vài mét là có thể). Receiver chạy tới **flight target thật** (vị trí thật của bóng — DIRECT sau kick, qua flight branch). Tradeoff ghi rõ: perceived lead error → nguy cơ NOT_REACHED tăng — đúng falsification tripwire §8; `perceivedErrorAtKick` đo chính lệch này.
- (c) **Ball tracking (trong flight):** giữ nguyên; đo split pre-kick/post-kick displacement (xem §8).
- **M2 guard inputs giữ TRUE trong R1 (QC-2 C14):** `nearestOpponent(p)` (sim.ts:657) và `secondLastAttackX(opps, …)` (:669) dùng tọa độ thật — không perception hóa trong R1 (guard offside cần line thật).
- **Không cho receiver dùng thông tin không thể biết (PER-04):** receiver chỉ vào store khi carrier của nó có tín hiệu chuyền hợp lệ (đã ở trong top-K scored — giữ nguyên điều kiện hiện tại); nếu passer đổi ý (target khác được chọn), receiver rời store ngay ở decide tiếp theo (đã có qua invalidation) — không đổi code, ghi test khẳng định.

## 6. P1-USE — consumer duy nhất: chấm điểm target chuyền (DANH SÁCH ĐÓNG — QC-1 C1 + QC-2 C14 + QC-3 C21)

**Hook:** vòng scoring trong `decide()` (sim.ts:2437-2560). Liệt kê ĐẦY ĐỦ mọi input tọa độ và quyết định perceived/true cho từng cái:

| Input (dòng) | Quyết định R1 |
|---|---|
| `c.x, c.y` — vị trí bản thân carrier (`:2458` mT0, `:2468/:2483` computeLeadPoint, `:2510` distToLead, `:2629` passDist) | **TRUE** (carrier biết mình ở đâu; self-track không định nghĩa trong R1) |
| `m.x, m.y` — vị trí receiver (`:2458` mT0, `:2468/:2483` computeLeadPoint) | **PERCEIVED** (ước lượng của carrier về `m`) |
| `m.vx, m.vy` — vận tốc receiver (computeLeadPoint input) | **PERCEIVED** (track vx/vy) |
| `m.runDirX, m.runDirY` + `mLiveRun` / `m.runSpeed` — hướng run sống của receiver (`:2472-2482`, `runDirX: mLiveRun ? m.runDirX : undefined`) | **TRUE** (locomotion state — cùng lý do với `m.vCurr`: carrier thấy hướng chạy của đồng đội là trực quan, không phải vị trí tuyệt đối) |
| `m.vCurr, mVTop, mTau` — ramp state receiver (`:2452-2456`) | **TRUE** (locomotion state; xấp xỉ có chủ đích — carrier không thể biết chính xác tốc độ receiver, nhưng tốc độ ít nhạy perception hơn vị trí) |
| `nearestOpponentAt(mLead.x, mLead.y, c.side)` — openness (`:2494`) | **PERCEIVED** — cần method mới `nearestOpponentAtPerceived(x, y, side, viewer)` dùng opp tracks của carrier (helper hiện tại sim.ts:495-507 đọc tọa độ thật, không dùng trực tiếp) |
| `unreachableLeadDiscount(m.x, m.y, …)` — reach discount (`:2530`) | **PERCEIVED** (vị trí receiver) |
| `targetPressure` — `nearestOpponentAt(lead.x, lead.y, c.side)` (`:2630`, feeding `passProb`) | **PERCEIVED** (cùng helper với openness — nhất quán, không để một chỗ true một chỗ perceived tại cùng lead point) |
| Carrier pressure `nearestOpponent(c)` (`:2238` và `:2734` `carrierNear`) — feeding shot pOnTarget + dribble/pass branch | **TRUE** (đối thủ press carrier ở trong vài mét = DIRECT theo định nghĩa) |
| Offside check `attackFrame(target)` (`:2617`) + second-last line từ vị trí thật của đối thủ (`:2607-2614` `opps.map(attackFrame)`) | **TRUE** (luật — §7) |
| `distToLead`, `gkPenalty(distToLead)`, `relProg`, `lateralShare` | Suy ra từ lead (perceived) — không quyết định riêng |
| `roleBonus` | Không input vị trí |
- **BLANK fallback + penalty:** nếu track của receiver BLANK (C < 0,15) → dùng role prior: vị trí kỳ vọng = anchor của receiver (+ shift hiện tại của đội) — KHÔNG dùng tọa độ thật; và **score − 0,15** (PROVISIONAL — passer kém tự tin hơn khi không locate được receiver). Ghi counter `blankFallbackCount`.
- **Counters debug mới (đọc bởi measure script, không phải match result):** `perceivedScoreCount`, `perceivedErrorAtKick` (mean |est − true| của receiver được chọn lúc kick — diagnostic, KHÔNG phải FAR), `blankFallbackCount`, `intentEndCounts` (map lý do §3(e)), `guardAdjustCount`, `guardActiveTicks`, `guardStandTicks`, `anticipationHoldTicks`, `scanCountTotal` (tổng 22 cầu thủ), **`falseAwarePassNum`, `falseAwarePassDen`, `falseAwareIntentNum`, `falseAwareIntentDen`** (4 counters FAR — điểm bắt ở §8; QC-2 C19: liệt kê ở đây để implementer không sót khi đọc §6).

## 7. World State vs Perception State — contract đọc (R1)

| Đọc | Nguồn | Ghi chú |
|---|---|---|
| Pass scoring (lead/open/reach) | Perception (carrier) | §6 — consumer duy nhất R1 |
| M2 anticipation store | Perception (qua §6) | Cùng vòng scoring |
| Micro-decide intent target | Perception (ball track + mate track) | §3(c) — SUPPORT dùng ball track; intent khác dùng ball track; carrier track khi có carrier |
| Receiver flight run | World (flight target) | Bóng đã bay = DIRECT |
| Carrier pressure (nearest opp) | World (true) | Đối thủ press ở cự ly gần = DIRECT |
| Pressing / marking / jockey | World (true) | HOÃN sang R2 — blast radius, cần đo riêng |
| Offside line / wall / backstop | World (true) | Luật — không perception hóa luật trong R1 |
| GK save / shot tracking | World (true) | HOÃN sang R2 |
| Physics / flight / goal detection | World (true) | Sự thật vật lý, không perception |
| Snapshot / exporter / stats | World (true) | Timeline xuất sự thật, không xuất perception |

## 8. Đo — metrics mới + cổng + falsification

**Tái dùng:** `measure-headline.ts`, `measure-lead-seeds.ts` (cycles/cycle-ramp-calibration-2026-11-08/) cho bảng headline + lead; thêm `measure-perception.ts` mới (đọc counters + snapshots): stand% toàn trận + theo nhóm (GK/DF/MF/FW), stationary spell duration (mean + p95), recvStatic, recvDisp median + split pre-kick/post-kick, scans/player/min, mean confidence lúc kick, False Awareness Rate.

**False Awareness Rate (định nghĩa vận hành R1 — đo được từ sim, không cần annotate video; QC-1 C11 + QC-2 C19 + QC-3 C22):** 4 số (2 tử + 2 mẫu), **điểm bắt nêu tên**:
- (a) `falseAwarePassNum` / `falseAwarePassDen` — số pass đã đá mà vị trí ước lượng của receiver lúc kick lệch khỏi thật > 3m / tổng số pass đã đá. Điểm bắt: **2 lệnh `launchFlight("pass", …)` có `targetPlayer` trong `decide()` (sim.ts:2788, :2829)** — tính `|est − true|` của receiver được chọn tại đúng tick kick (target/lead vẫn trong scope tại đó). **`:2779` LOẠI khỏi mẫu (QC-4 C26):** đó là nhánh clearance (`launchFlight("pass", …, { passer: c, clearance: true })`, `target` là `clearanceTarget(...)`, KHÔNG có `targetPlayer`) — clearance không phải pass tới receiver, không đếm vào `falseAwarePassDen`. (QC-3 C22: `:2629-2650` chỉ là lúc tính xong target/lead, chưa phải lúc kick — không trích đó nữa.)
- (b) `falseAwareIntentNum` / `falseAwareIntentDen` — số micro-decide intent phát ra khi ball-track confidence < 0,5 / tổng số micro-decide intent. Điểm bắt: micro-decide (§3(a)) — đọc confidence của ball track tại lúc phát intent.
- `perceivedErrorAtKick` (mean) chỉ là diagnostic kèm theo. (Video annotation thật cho FAR là việc R2/P7, không bịa số.)

**8 cổng cứng (như vòng trước):** pass% ≥ 75,6%; offsides ≤ 4,5; throw-in [4, 12]; save [63,8%, 73,8%]; mean lead ≤ 6,15m; NOT_REACHED ≤ 12; suite foul-fields PASS; suite goal-kick floor PASS. **Cổng P1 riêng (QC-1 C11 — một ngưỡng số duy nhất): stand% < 44,2%** trên trung bình 3 seed 42/1/2 (v10 46,2% trừ band nhiễu 2pp). Thêm cổng M1: **0 frame sai cánh trong cửa sổ settle** (định nghĩa §1(iii) — kickoff + 3s sau mỗi restart) trên adjustedAnchor + runtime.

**Lệnh chạy suite (QC-2 C20 — đã xác minh bằng chạy thật):** `node --test test/*.test.ts` từ `engine/` — dạng glob. **KHÔNG dùng** `node --test test/` / `npm test` (lỗi trên Node v24.22.1: `Cannot find module '…/engine/test'`). Baseline v10 đã chạy thật: **168 tests, 164 pass, 4 fail** (2 d3-gk, 1 foul-fields, 1 goal-kick floor — đúng các fail đã biết). Ngưỡng falsification "suite < 160/168" đã có cơ sở số thật.

**Falsification — STOP + chẩn đoán, không deploy:** pass% giảm > 2pp so với v10, HOẶC NOT_REACHED > 12, HOẶC suite < 160/168, HOẶC stand% ≥ 44,2% mà không có cổng nào cải thiện → STOP; nghi phạm đầu tiên là §6 (perceived scoring) → mở branch control `p1/true-score` (scoring lại bằng true positions, giữ substrate + clocks) để so sánh. Không tune số để qua cổng. **Nhánh chưa định (QC-2 R8):** stand gate fail NHƯNG một cổng khác cải thiện (ví dụ pass% lên) → vòng kết thúc ở trạng thái "inconclusive — partial": STOP (không merge/deploy), ghi bước DIAGNOSE (cơ chế nào đã động, vòng tiếp theo nhắm vào đâu), vòng tiếp theo do Danny/parent chọn — không tự tune tiếp trong vòng này.

**5-seed:** nếu variant tốt nhất qua đủ cổng trên 3 seed thì chạy xác nhận 5 seed (42/1/2/7/13) trước khi kết luận (bài học biên mong manh vòng trước: pass% 0,2pp, lead 0,03m đã lật).

## 9. Tests

- `perception.test.ts` (mới, pure, không Sim): decay C(t) tại các half-life (C0=1,0 DIRECT / 0,5 PERIPHERAL); estimatedPosition với velocity; BLANK threshold C < 0,15 (kể cả lệch đồng xa 8,2s vs 7,0s); FOV cone (trong/ngoài ±60°/±100°, range DIRECT 40m); scan interval theo vị trí + stagger deterministic (cùng index → cùng lịch); fallback role prior khi BLANK + penalty −0,15.
- `flank.test.ts` (mới): unit `anchorFor` 14 vị trí × 2 đội (cần export §1(c)) + `adjustedAnchor` 0 sai + trận 180s seed 42, 0 frame sai cánh trong **cửa sổ settle** (3s sau kickoff + 3s sau mỗi restart).
- **Test cho cơ chế chặn M1 (QC-3 B9/B10 — Sim-level, assert qua `episodeKey` public + displacement):**
  - **B9 — store entry hủy live M1 (QC-4 C25):** receiver đang chạy M1 (episodeKey `run:m1:*`) thì vào store (decide build store chứa cầu thủ này) → tick sau, episodeKey KHÔNG còn `run:m1:*` (run bị hủy) và cầu thủ chuyển sang `run:m2:*` hoặc `intent:*`. **Tiền điều kiện:** M2 guards phải pass (receiver không bị press < 2m, line ok) — nếu M2 bị từ chối vì `pressedNoLane`/`lineOk` thì code fall through M1 press-escape hợp lệ và episodeKey lại là `run:m1:*` (test FAIL giả nếu không sắp xếp tiền điều kiện). **Assertion chính là độ dời, episodeKey là phụ:** độ dời pre-kick tính từ lúc vào store ≤ **1,5m + 1 tick di chuyển (~0,3m) + phần flight** (không còn ~10m M1 cộng thêm) — (B) chỉ cắt live M1 ở tick đầu tiên `distFromEntry ≥ 1,5m` nên overshoot tối đa 1 tick (~0,27–0,32m ở sprint 8–9,5 m/s ÷ 30 tick/s).
  - **B10 — store-drop block bền qua nhiều tick (QC-4 R19):** receiver đang chạy M2 thì bị loại khỏi store (micro-refresh) → episodeKey `intent:*` ở tick T (invalidation), **và vẫn `intent:*` ở T+1, T+2** (không quay lại `run:m1:*` — block không mất sau 1 tick). Assert cả 3 tick. **Tiền điều kiện:** intent phải đang sống ở tick T (chạy đủ tick để micro-decide phát intent, hoặc set `offBallIntent` trực tiếp như test R12) — nếu không key rơi về `'anchor'` và test FAIL giả dù invalidation + block đều đúng.
  - **B9 fallback — stale-store window (QC-4 C24):** sau đổi carrier **CÙNG PHÍA** (không phải đổi possession — đổi possession thì nhánh M2 không tới được do `ant.side` mismatch), tick đầu tiên receiver trong store cũ vẫn được issue M2 (không rơi sang M1) — `m2Entry` fallback set trong nhánh M2.
- **Test phải cập nhật, nêu tên (QC-1 C12/B4 + QC-2 C15/C19 + QC-3 R12):**
  - `amend-d.test.ts:338` T8 sweep — GK `tx` assertion đổi từ anchor x sang `1,5 + depth` (§4(b)); `ty` giữ nguyên.
  - `amend-d.test.ts:362-377` T8 danger — assertion đổi sang `tx = 1,5 + depth` (≈ 2,6 tại bóng x=10); lý do §4(b).
  - `l8-accel-ramp.test.ts:88-93` — **GIỮ NGUYÊN assertion `'anchor'`** (vẫn đúng dưới v4 khi không set intent — test duy nhất khẳng định "capped run → `'anchor'`"); **thêm test/assert riêng cho nhánh `intent:*`** (set `p.offBallIntent = { kind: "HOLD_SHAPE", tx, ty, issuedTick, untilTick }` rồi assert key `intent:HOLD_SHAPE`) — QC-3 R12. Các assert `'anchor'` khác (`:105`, `:127`) vẫn đúng vì không có intent được set (ghi rõ điều kiện này, grep thêm lúc implement).
  - Cập nhật với lý do thay đổi hành vi có chủ đích — không sửa test để giấu fail; ghi rõ test nào đổi và vì sao trong IMPLEMENT-P1.md.
- Suite hiện tại: M1 fix đổi anchor của 4/22 cầu thủ (runtime) + mirror-y đổi identity theo cánh của cặp DC away (fixture 3421) — chạy full suite, test nào assert vị trí/anchor cũ thì cập nhật theo đúng cơ chế mới (ghi rõ trong IMPLEMENT-P1.md).
- Determinism: A/B reproduction check digit-for-digit (như vòng chẩn đoán/hiệu chuẩn) — thay cho test determinism 90 phút đầy đủ (3 test nền P0 vẫn là remainder, không thuộc P1). **Luật RNG (R6): perception pipeline không gọi `this.rng`.**

## 10. Quyết định mở — branch-and-compare (luật ba 22:06)

- **D-P1-1 (chính):** perceived vs true positions trong pass scoring. Mặc định: perceived (§6). Nếu falsification (§8) kích hoạt → branch `p1/true-score` so sánh.
- **D-P1-2:** scan interval banded theo vị trí vs flat 2,0s. Mặc định: banded (§2).
- **D-P1-3:** biên micro-adjust DF/GK 0,3 vs 0,5. Mặc định: 0,3 (§4).
- **D-P1-4:** micro-decide 5Hz (6 tick) vs 3Hz (10 tick). Mặc định: 5Hz (§3a).
- Các branch chỉ mở KHI số A/B không phân định được — không mở trước.

## 11. Thứ tự implement trong vòng + file chạm (QC-1 R4/R5)

1. M1 fix (bảng + mirror-y + **fixture JSON 6 giá trị** + types.ts comment) + flank test → suite → commit riêng trên branch `feat/p1-perception`.
2. `perception.ts` mới + unit tests → commit riêng.
3. SimPlayer fields (`perception`, `offBallIntent`, `m2EntryX/m2EntryY/m2EntryPoss/m2EntryCarrier`) + Sim-level field `anticipationContext` (`{ possession, carrier } | null` — KHÔNG phải SimPlayer field, QC-4 C27) + scan tick trong `step()` + kick/turnover event hooks → commit riêng.
4. P1-CLK (micro-decide + successor intent + intent target, kể cả nhánh carrier-null) → suite → commit riêng.
5. P1-HOLD (DF/GK micro-move) → suite → commit riêng.
6. P1-REC (helper `updateAnticipation` + hủy live M1 lúc vào store + kiểm tra chặn trước continuation + invalidation live-run + luật chặn M1 + cap cumulative 1,5m + store refresh ở micro-decide qua `scorePassTargets` tách ra) → suite → commit riêng.
7. P1-USE (decide hook §6 + counters + FAR counters) → suite → A/B 3 seed → commit riêng.
8. IMPLEMENT-P1.md + A/B 5 seed nếu qua đủ cổng 3 seed.

**File chạm:** `engine/src/perception.ts` (mới); `engine/src/sim.ts` (M1, export anchorFor, fields, scan tick, micro-decide, decide hook, intent, DF/GK, tách `scorePassTargets(carrier, tick)` từ `decide()`, helper `updateAnticipation`, luật chặn M1 + invalidation live-run + kiểm tra chặn trước continuation trong `currentRun`); `engine/src/types.ts` (comment mirror); `engine/fixtures-mu-vs-arsenal.json` + `engine/fixtures-mu-3421-vs-arsenal.json` (6 anchor DR/DL); `engine/test/perception.test.ts` + `flank.test.ts` (mới); `cycles/cycle-p1-perception-2026-11-09/measure-perception.ts` (mới). **Không đụng:** `pass.ts` (computeLeadPoint/score giữ nguyên — hook + scoring tách ra đều ở sim.ts), TURN_MAX/TURN_K/D_PIVOT/ABRAKE, `team-roles.ts`, viewer, `timeline-export.ts`. `offball.ts` chỉ đụng nếu cần helper thuần cho intent target — ghi rõ nếu đụng.

## Phụ lục — bảng hằng số PROVISIONAL (nguồn)

| Hằng số | Giá trị R1 | Nguồn |
|---|---|---|
| Scan interval CM/DM (DM/MC/AMC) | 1,7s | round-02 range 1,2–2,2s, lấy giữa |
| Scan interval CB (DC) | 2,0s | round-02 range 1,5–2,5s |
| Scan interval FB/WB (DL/DR/WBL/WBR) | 2,25s | round-02 range 1,7–2,8s |
| Scan interval Winger (AML/AMR/ML/MR) | 2,6s | round-02 range 2,0–3,2s |
| Scan interval ST (STC) | 2,85s | round-02 range 2,2–3,5s |
| Scan interval GK | 1,0s (nguy hiểm) / 2,5s (còn lại) | round-02 range 1,0–2,5s "tùy pha bóng" — định nghĩa pha ở §2 |
| FOV functional / peripheral | ±60° / ±100°, DIRECT range 40m | round-02 — tham số tuning, KHÔNG phải dữ liệu; foveal ±5° không dùng R1 |
| Peripheral radius | 15m | round-02 — tham số, KHÔNG phải dữ liệu |
| Half-life bóng bay / bóng sân | 0,4s / 0,7s | round-02 — tuning |
| Half-life đối gần / đồng gần | 1,2s / 2,0s | round-02 — tuning |
| Half-life đối xa / đồng xa | 2,0s / 3,0s | round-02 — tuning |
| Half-life GK đối phương | 1,5s | round-02 — tuning |
| BLANK threshold C | 0,15 (C0=1,0 DIRECT / 0,5 PERIPHERAL) | round-02 — tuning; lệch đồng xa 8,2s vs 7,0s đã ghi nhận §2 |
| Micro-decide | 6 tick (5Hz) | round-02 §3.2 — tuning |
| Pre-kick anticipation cap (cumulative, net) | 1,5m | round-02 §4.3 "mức dịch chuyển nhỏ" — tuning; 0,1–0,4s ở tốc độ jog ≈ 0,2–1,2m nên 1,5m hơi cao hơn band suy ra |
| DF/GK micro-adjust hệ số | 0,3 | mới — tuning, branch D-P1-3 |
| BLANK fallback score penalty | −0,15 | mới — tuning |
| Scan thực đo được (Jordet) | 0,44 lần/s ≈ 1/2,27s | dữ liệu nghiên cứu thật — chỉ dùng làm mốc đối chiếu, KHÔNG dùng làm hằng số engine |
| Scan duration thực (Aksum) | mean 0,397s | dữ liệu nghiên cứu thật — mốc đối chiếu |

## Phụ lục — thay đổi v4 → v4.1 (theo QC-DESIGN-P1-round4, verdict PASS)

- C23: §3(a) predicate micro tick `tick % 6 === microPhase` + sửa câu "tick trùng" (overwrite chỉ khi carrier có `microPhase === 0`) + double-call helper idempotent.
- C24: §5.0(3) fallback chỉ áp đổi carrier cùng phía (đổi possession → dead code, entry do helper set); qualifier "khi gọi `currentRun` ở tick tiếp theo"; test B9 fallback ghi rõ cùng phía.
- C25: test B9 — tiền điều kiện M2 guards pass + assertion chính là độ dời ≤ 1,5m + ~0,3m overshoot 1 tick + flight.
- C26: §8(a) loại `:2779` (clearance, không `targetPlayer`) khỏi mẫu FAR; chỉ `:2788/:2829` đếm.
- C27: sửa lô trích dẫn dòng — block invalidation `:597-600`, continuation `:604-606`, `nearestOpponent(p)` M2 `:657`, comment fall-through `:676`, `runStartX/Y` `:634-635`, clear `defState` thật `:1518/:1520/:1674`, tempo skip `:2235`, dribble roll `:2393`, `anticipationContext` là Sim-level field.
- R16: §5.0 hoist `ant` lên trước (B) (khai báo hiện tại ở :655, sau continuation).
- R17: §5.0 ngữ nghĩa cửa sổ store-null (disjunct store-drop chết khi `ant === null`, chỉ cap còn ràng buộc; bound bắt lại khi re-entry).
- R18: §5(a)(ii) sửa câu press-escape — (B) cắt ở 1,5m + ≤ 1 tick overshoot (~1,8m tối đa); cap 10m chỉ cho M1 ngoài store.
- R19: test B10 — tiền điều kiện intent đang sống ở tick T.

## Phụ lục — thay đổi v3 → v4 (theo QC-DESIGN-P1-round3)

- B9: §5.0 helper `updateAnticipation` (set m2Entry tại store assignment, không phải trong `currentRun`) + hủy live M1 lúc vào store (A) + kiểm tra chặn trước continuation (B) — hai cơ chế bổ sung cho nhau (entry-time vs mid-run), không phải 2 phương án thay thế; fallback set trong nhánh M2 chỉ cho cửa sổ stale-store ≤ 1 tick; stamp context `m2EntryPoss/m2EntryCarrier`.
- B10: clear `m2Entry` bằng stamp (chỉ khi possession/carrier đổi, đúng 1 lần mỗi lần đổi) — không clear ở nhánh `runKind === null`; test khẳng định block bền T, T+1, T+2.
- C21: §6 trích dẫn carrier pressure `:2237` → `:2238`.
- C22: §8 điểm bắt FAR (a) → launchFlight `:2779/:2788/:2829`.
- R11: §3(d) điều kiện 2 thêm disjunct restriction (defState stale).
- R12: giữ nguyên assertion `'anchor'` l8 :88-93 + thêm test riêng `intent:*`.
- R13: §4(a) công thức `sx = dir × sxAttack` tường minh.
- R14: enum `intentEndReason` thêm `superseded-by-flight` (9 lý do).
- R15: §3(f) guard fallback khi `dist(cầu thủ, bóng) < 0,5m` (bỏ qua tick).
- §5(a)(ii): phạm vi cap ghi rõ — cap bound M2 anticipation; M1 press-escape (pressedNoLane/lineOk) không bị cap bound trực tiếp, chỉ bị (B) cắt khi `m2BlockHolds` thỏa.
