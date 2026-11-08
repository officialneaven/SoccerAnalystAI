# QC-DESIGN-P1 — QC độc lập thiết kế Perception B3 + M1 — ☐ Not done

- Ngày QC: 2026-11-09. QC: subagent độc lập (không phải builder). Không sửa file thiết kế, không implement, không merge/deploy/push.
- Đối tượng: `cycles/cycle-p1-perception-2026-11-09/DESIGN-P1.md` (~21KB).
- Baseline đối chiếu: repo `~/workspace/SoccerAnalystAI`, commit `94697f0`, `engine/src/sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (khớp thiết kế), 4249 dòng.
- Phương pháp: đọc code thật trên disk (sim.ts, offball.ts, team-roles.ts, types.ts, fixtures JSON, tests, round-02, DIAG-PHASE-POSITIONS, CALIB-TURN-CAP.md). Không tin lời thiết kế.

## Verdict: FAIL — CHẶN IMPLEMENT

Thiết kế **không được implement ở dạng hiện tại**. Có 5 finding Chặn, trong đó 2 cái làm sai lệch kết quả đo ngay từ bước đầu (B1: M1 fix không sửa được trận live, thậm chí lật ngược 2 cầu thủ đang đúng thành sai; B2: tiền đề trung tâm của §3 sai so với code v10 — cơ chế "hết cap → về neo" không tồn tại với nhóm cầu thủ mà §3 nhắm tới). Các finding Chặn đều sửa được bằng sửa thiết kế (định nghĩa lại, bổ sung bước, ghi rõ công thức), không cần đổi hướng P1 — nhưng phải sửa xong rồi QC lại trước khi implement.

- Chặn: B1, B2, B3, B4, B5 (5).
- Cần sửa: C1–C13 (13).
- Khuyến nghị: R1–R6 (6).
- Gap ghi nhận (không bắt ôm hết trong P1): G1–G5.

---

## A. Findings Chặn (phải sửa trong thiết kế trước khi implement)

### B1 — M1 fix (§1) không sửa được trận live: fixture dùng custom anchor, table fix bị bypass; mirror-y còn lật ngược 2 cầu thủ đang đúng thành sai

**Bằng chứng:**
- `engine/src/sim.ts:197-201` `anchorForPlayer`: `if (p.anchor) return ...` — custom anchor được ưu tiên, bảng `ANCHORS` chỉ là fallback.
- Cả 22 cầu thủ trong cả 2 fixture live đều có custom anchor (`engine/fixtures-mu-vs-arsenal.json`, `engine/fixtures-mu-3421-vs-arsenal.json` — kiểm bằng script đọc JSON):
  - Home: Mazraoui DR `[25, 10]`, Shaw DL `[25, 58]`; Away: Timber DR `[25, 10]`, Calafiori DL `[25, 58]`, Tzolis AML `[65, 12]`, Saka AMR `[65, 56]` — đúng các giá trị sai mà DIAG M1 nêu.
- Thiết kế §1 chỉ sửa (a) bảng `ANCHORS` và (b) mirror-y trong `anchorFor`/`anchorForPlayer`, **không nhắc tới fixture JSON ở bất cứ đâu** (§1, §11 đều không có bước sửa fixture).

**Hậu quả tính tay (quy ước đã xác lập: tấn công +x thì trái = y<34; tấn công −x thì trái = y>34):**

| Cầu thủ | Trước sửa | Sau sửa theo thiết kế (chỉ table + mirror-y) | Đúng? |
|---|---|---|---|
| Mazraoui home DR custom `[25,10]` | y=10 = trái — SAI | table không chạm tới (custom bypass) → vẫn `[25,10]` — SAI | ❌ vẫn sai |
| Shaw home DL custom `[25,58]` | y=58 = phải — SAI | vẫn `[25,58]` — SAI | ❌ vẫn sai |
| Timber away DR custom `[25,10]` | mirror-x cũ → `[85,10]` = phải — ĐÚNG | mirror-y mới → `[85,58]` = trái — SAI | ❌ đúng → sai |
| Calafiori away DL custom `[25,58]` | mirror-x cũ → `[85,58]` = trái — ĐÚNG | mirror-y mới → `[85,10]` = phải — SAI | ❌ đúng → sai |
| Tzolis away AML custom `[65,12]` | `[45,12]` = phải — SAI | `[45,56]` = trái — ĐÚNG | ✅ sửa được |
| Saka away AMR custom `[65,56]` | `[45,56]` = trái — SAI | `[45,12]` = phải — ĐÚNG | ✅ sửa được |

- Ròng: vẫn 4/22 cầu thủ sai cánh, chỉ đổi phân bố (home FB sai + away FB sai, thay vì home FB sai + away winger sai). Cổng "M1: 0 frame sai cánh" (§8) **không thể pass** với thiết kế này — flank test (§1, trận 180s seed 42, fixture mặc định) sẽ FAIL ngay từ bước 1 của §11.
- Lưu ý phụ: mirror-y cũng hoán đổi cặp custom anchor đối xứng (2 DC `[24,26]`/`[24,42]`, 2 MC, 2 AMC ở fixture 3421: away Saliba/Gabriel đổi bên trái/phải cho nhau). Vô hại về role (cùng vị trí) nhưng đổi identity theo cánh — test nào assert cầu thủ theo tên + cánh sẽ lật; thiết kế không nhắc.

**Yêu cầu sửa:** §1 phải thêm bước (d): sửa custom anchor trong **cả 2 fixture JSON** (home orientation): DR `[25,10]` → `[25,58]`, DL `[25,58]` → `[25,10]`, cho cả home lẫn away (8 giá trị DR/DL trong 2 file; AML/AMR custom đã khớp bảng, không đổi). Ghi rõ fixture là data (xem `engine/src/fixtures.ts:1-3` "The JSON is data, not code") nên đây là thay đổi data có lý do riêng, và cập nhật comment `engine/src/types.ts:78-79` ("Away mirrors x" → "Away mirrors x and y"). Flank test phải assert trên runtime position (không chỉ unit test `anchorFor` với bảng), vì table đúng không suy ra fixture đúng.

### B2 — Tiền đề §3 sai so với code v10: run hết cap KHÔNG rơi về anchor drift; "successor intent / extend" đã là hành vi hiện có

**Bằng chứng:**
- `engine/src/sim.ts:593-600` `currentRun`: run sống thì tiếp tục tới cap; khi hết cap, code **rơi xuống (fall through) ngay trong cùng call, cùng tick** tới nhánh M2 rồi M1 và issue run mới từ vị trí hiện tại (`issue()` đặt `runStartX/Y = p.x/p.y`, `sim.ts:636-637`).
- `engine/src/offball.ts` `m1Direction`/`attackRunGate`: với mọi role in-possession (Attack/Progress/BuildUp) hướng trả về luôn khác `[0,0]` (Attack: gate luôn trả goalward/lateral/retreat; Progress: `norm(dir, flank)`; BuildUp: `[0, flank]` hoặc norm). `m1Direction` chỉ trả `[0,0]` cho role ngoài 3 role này.
- `engine/src/sim.ts:1492-1560` movement loop: `currentRun` chỉ gọi cho cầu thủ cùng phía carrier; `team-roles.ts:43-69` `roleInPossession` chỉ trả Goalkeeper/BuildUp/Progress/Attack cho phía cầm bóng; GK và WBL/WBR không gọi `currentRun` (đi nhánh point-based, `sim.ts:1528-1544`). Vậy với **mọi cầu thủ gọi `currentRun`, re-issue luôn thành công** — `currentRun` thực tế không bao giờ trả `null` vì hết cap giữa trận (chỉ trả `null` khi `!carrier`, `sim.ts:595`).
- Comment trong code xác nhận: `sim.ts:589-592` "a run is a DIRECTION, not a point. The movement target is re-issued ahead of the player every tick, so a runner never arrives-and-stops at a static point"; `offball.ts:1-6` cùng ý.

**Hậu quả:**
- Thiết kế §3 mở đầu: "run hết cap 10m (M1) / 3m (M2) thì mất run → drift về neo/đứng" — **sai với v10**. Đây là claim DIAG M4 (`DIAG-PHASE-POSITIONS.md:171`, trích `sim.ts:551-562` số dòng cũ) được thiết kế lặp lại mà không re-verify trên code v10.
- §3(b)(i) "extend run từ vị trí hiện tại (cap mới từ vị trí mới)" = **đúng hành vi hiện có**, không phải thay đổi mới.
- §3(c) intent chỉ có tác dụng nếu movement loop đọc nó; loop hiện tại chỉ đọc run/defend/flight trong nhánh có carrier (`sim.ts:1492-1920`). Trong các cửa sổ **carrier null — flight, loose ball, dead ball/restart** — nhánh carrier-side bị bỏ qua hoàn toàn, `tx/ty` giữ mặc định anchor (`sim.ts:1496-1498`). Thiết kế không hề nói tới việc đọc intent trong cửa sổ carrier-null, cũng không nói tới việc đổi default `tx=ax, ty=ay`. Xem thêm G1: flight là nguồn đứng yên lớn chưa được đặt tên.

**Yêu cầu sửa:** viết lại §3 từ cơ chế thật: (1) nêu đúng các đường về anchor drift còn tồn tại trong v10 (carrier-null windows; GK/WBL/WBR point-based; defending-side Holding Line/Covering/Guarding = anchor target; arrival braking `vAllow → 0` tại static target, `sim.ts:906-920`); (2) định nghĩa chính xác successor intent sửa cái nào trong số đó (và chỉ rõ read-site trong movement loop, kể cả nhánh `!carrier` nếu muốn intent phủ flight window); (3) bỏ hoặc sửa claim "hết cap → về neo". Nếu §3 chỉ còn là "thêm intent cho nhóm chưa có run" thì phải nói rõ nhóm đó là ai (GK/WBL/WBR/defenders — không phải M1 runners).

### B3 — §4(a): `ballAttackX` không định nghĩa; một công thức không thể đúng cho cả 2 đội

**Bằng chứng:**
- Thiết kế §4(a): `sx = clamp(ballAttackX − 55, −10, +10) × 0,3`. Không định nghĩa `ballAttackX` là attack-frame của đội nào, và `sx` cộng vào `x` tuyệt đối hay attack-frame.
- Code có **hai** định nghĩa cạnh tranh: `sim.ts:1247` `ballAttack = attackX(possSide, ballX)` (frame đội cầm bóng, trong `phaseAt`); `sim.ts:1729` `dangerAttack = attackX(dangerSide, ballX)` (frame đội bị tấn công, trong GK block). `attackX` ở `sim.ts:3872`: home → `x`, away → `110 − x`.
- Ví dụ số (bóng ở x=80, home đang tấn công, đội thủ là away, line away quanh x≈85): frame đội cầm bóng cho `ballAttackX=80` → `sx=+3`; frame đội thủ cho `ballAttackX=30` → `sx=−3`. Cộng `+3` tuyệt đối vào anchor away (x≈85 → 88) là dâng lên về phía cầu môn away (x=110) khi bóng đang tiến tới — ngược với "lùi theo bóng" nếu ý đồ là drop; cộng `−3` thì ngược lại. Thiết kế không cho ví dụ số cho đội away, không nêu dấu theo phía — implementer đoán mò với xác suất sai 50% cho một đội.

**Yêu cầu sửa:** định nghĩa `ballAttackX` (khuyến nghị: attack-frame của **đội đang phòng thủ**, tức `attackX(defSide, ballX)`), nêu rõ `sx` áp theo attack-frame (đổi dấu theo phía khi cộng vào x tuyệt đối), và cho ví dụ số cho **cả 2 đội** (bóng ở x=80 và x=30). `sy` (theo y tuyệt đối) thì không vấn đề.

### B4 — §4(b): công thức GK `tx = goalLine + 1,5m + depth` sai dấu phía away (ra ngoài sân); mâu thuẫn test T8; mô tả sai hành vi GK hiện tại

**Bằng chứng:**
- Code hiện tại `sim.ts:1731`: `tx = p.side === "home" ? 1.5 : PITCH_LENGTH - 1.5` — đã xử lý dấu theo phía. Thiết kế viết `goalLine + 1,5m + depth` không định nghĩa `goalLine` theo phía: away `goalLine=110` → `tx = 111,5–113m`, ngoài sân 110m (chỉ được cứu bởi `clamp` ở `adjustedAnchor` — nhưng clamp đó không áp cho `tx` trong GK block; GK sẽ đứng ở x>110 hoặc bị kẹt ở biên).
- `depth = 0–1,5m theo ballAttack`: không có hàm mapping nào (ballAttack nào? dangerAttack? tuyến tính trên khoảng nào?). Không implement được như viết.
- Thiết kế nói "GK luôn align theo bóng (không chỉ khi dangerAttack > 73)" — **sai mô tả code hiện tại**: nhánh sweep `sim.ts:1774-1786` (`dangerAttack <= 73 && !gkShotHandled`) đã làm `ty = clamp(ballY, 30, 38)` mọi tick; chỉ `tx` là khác (hiện tại `tx = ax` ≈ 5m, thiết kế muốn 1,5–3m). Cái mới thật sự chỉ là `tx`, không phải "align theo bóng".
- Mâu thuẫn test: `engine/test/amend-d.test.ts:338` T8 "GK sweeps sideways with the ball (ty = clamp(ballY, 30, 38), tx = anchor x)" assert `Math.abs(gk.x - x0) < 0.5` với x0 = anchor x. §4(b) đổi `tx` khỏi anchor x → T8 FAIL. Thiết kế §9 nói chung "test nào assert vị trí/anchor cũ thì cập nhật" mà không nêu tên T8.

**Yêu cầu sửa:** viết lại §4(b) theo phía: home `tx = 1,5 + depth`, away `tx = 108,5 − depth`; định nghĩa `depth` bằng công thức cụ thể (đầu vào + khoảng); nói đúng delta so với hiện tại (chỉ đổi `tx` 5m → 1,5–3m, `ty` đã align); nêu tên T8 phải cập nhật và vì sao (thay đổi hành vi có chủ đích, không phải sửa test để giấu fail).

### B5 — §5(a)(ii): cap pre-kick 1,5m không implement được như viết — re-issue reset cap mỗi lần

**Bằng chứng:**
- M2 run issue ở `sim.ts:673`: `issue(mdx, mdy, RUN_CAP_M2_M, "m2", speed)` với `RUN_CAP_M2_M = 3` (`engine/src/offball.ts:15`). Khi run chạm cap, `currentRun` (`sim.ts:650-680`) kiểm tra lại store và **issue lại M2 mới với cap tươi** (xem B2). Cap 1,5m áp vào `issue()` chỉ giới hạn **mỗi lần issue**, không giới hạn tổng độ dời pre-kick: receiver trong store sẽ chạy 1,5m, re-issue, chạy tiếp 1,5m nữa, … cho tới kick. Tổng pre-kick displacement vẫn có thể ≥3m như cũ.
- Thiết kế không hề nhắc tới cumulative tracking (không có field nào đo tổng độ dời pre-kick; `runStartX/Y` bị reset mỗi issue). "Vượt cap → chờ commitment" cũng không định nghĩa "chờ" là trạng thái gì (đứng? drift? giữ intent?) — mà "chờ" (đứng) thì tái tạo đúng standing mà P1 muốn diệt, chỉ ngắn hơn.

**Yêu cầu sửa:** định nghĩa cap 1,5m là **cumulative** từ lúc vào store (cần field mới, ví dụ `m2DispAccum` hoặc mốc `storeEntryX/Y` + chặn re-issue M2 khi đã đủ 1,5m), hoặc đổi cơ chế (ví dụ: M2 run cap 1,5m + sau khi chạm cap thì receiver không được issue M2 nữa cho tới kick, target chuyển sang hold tại chỗ với lý do ghi rõ). Ghi rõ receiver làm gì trong lúc "chờ".

---

## B. Findings Cần sửa

### C1 — §6 hook chưa đủ: `targetPressure` và các input true-position khác không được liệt kê
- Vòng scoring `sim.ts:2437-2560` dùng tọa độ thật ở nhiều chỗ hơn 3 chỗ thiết kế nêu:
  - (i) lead projection: `computeLeadPoint(c.x, c.y, m.x, m.y, m.vx, m.vy, …)` gọi 2 lần (`sim.ts:2468`, `:2483`) + `mT0 = dist(c.x, c.y, m.x, m.y)/PASS_SPEED_M_S` (`:2458`). Thiết kế nêu `mT0` nhưng **không nói `m.vx/m.vy` thay bằng gì** — `PerceivedTrack` có `vx/vy` (perceived) nhưng lead còn dùng `mV0 = m.vCurr`, `mVTop`, `mTau` (`:2452-2456`) là state thật. Dùng perceived position + true velocity là nửa vời không định nghĩa.
  - (ii) openness: `mNear = nearestOpponentAt(mLead.x, mLead.y, c.side)` (`:2494`) — helper này đọc **tọa độ thật** của đối thủ (`sim.ts:495-507`). Thiết kế nói "đối thủ gần lead cũng dùng vị trí ước lượng" nhưng không nêu phải viết lại/tham số hóa helper này.
  - (iii) reach discount: `unreachableLeadDiscount(m.x, m.y, …)` (`:2530`) — đã nêu ✓.
  - **Không nêu:** `targetPressure` (`sim.ts:2630`) — `nearestOpponentAt(lead.x, lead.y, c.side)` với đối thủ thật, feeding trực tiếp vào `passProb` (kick roll). Đây là lần dùng true-opponent thứ hai tại cùng lead point, chỉ 70 dòng sau openness — thiết kế im lặng thì implementer giữ true ở đây trong khi openness dùng perceived: mâu thuẫn nội bộ không giải thích.
  - **Không nêu:** carrier pressure `nearestOpponent(c)` (`sim.ts:2237`) feeding shot `pOnTarget` + dribble/pass branch; và offside check dùng `attackFrame(target)` true (`sim.ts:2617`) — cái này thì §7 đã xếp World (true) ✓, nhưng carrier pressure không có dòng nào trong bảng §7.
- Yêu cầu: liệt kê **đầy đủ** mọi input tọa độ trong `decide()` và quyết định perceived/true cho từng cái (kể cả velocity state), hoặc thu hẹp claim §6 thành "3 chỗ" có danh sách đóng kèm dòng code.

### C2 — §5(b) mâu thuẫn §6 về lead point bóng bay tới
- §5(b): "receiver chạy tới lead point **thật**". §6: "flight target vẫn là lead đã tính (bóng bay tới lead đó)" — lead đó được tính từ **perceived** positions. Hai câu không thể cùng đúng: bóng bay tới perceived lead (lệch khỏi thật tới vài mét) hay true lead? Nếu là perceived lead, `NOT_REACHED` có nguy cơ tăng — đúng falsification tripwire §8 — mà thiết kế không hề thảo luận tradeoff này. Phải chốt một bên và ghi hệ quả đo (perceived lead → đo `perceivedErrorAtKick` tại kick chính là để bắt lệch này).

### C3 — §2: `C0` không định nghĩa; "confidence 0,5" của PERIPHERAL mơ hồ; BLANK threshold vs round-02 BLANK times lệch ở mate-far
- Công thức `C(t) = C0·e^(−λt)` dùng `C0` nhưng thiết kế không cho giá trị `C0` cho DIRECT (ngầm hiểu 1,0?) và "PERIPHERAL (presence + vị trí thô, confidence 0,5)" không nói 0,5 là `C0` hay `C` tại lúc update.
- Với `C0=1`, BLANK `C<0,15` xảy ra tại `t ≈ 2,74 × halfLife`: bóng bay 1,09s (round-02: 1,2s ✓), bóng sân 1,92s (2,0s ✓), đối gần 3,28s (3,5s ✓), đồng gần 5,47s (5,0s, lệch ~9%), đối xa 5,47s (5,5s ✓), **đồng xa 8,21s (round-02: 7,0s, lệch ~17%)**, GK đối 4,11s (4,0s ✓). Phần lớn khớp, nhưng thiết kế nên ghi nhận đã chọn threshold thay cho bảng BLANK times của round-02 (§2.4) và lệch mate-far, thay vì để người đọc tự phát hiện.
- `unc = 0,5 + speed·dt·0,5` được định nghĩa nhưng **không có consumer nào** trong thiết kế dùng `unc` để quyết định gì. Hoặc nối `unc` vào scoring/fallback, hoặc bỏ khỏi R1.

### C4 — §2: facing = `headingCurr` — trường hợp null không nêu; code cấm trình bày proxy này như facing thật
- `headingCurr: number | null` (`sim.ts:295-298`: "null before the first tick after a reset"); khởi tạo `null` (`sim.ts:465/470`), reset về `null` ở `resetL8State` (`:756`) và teleport (`:1906`). Thiết kế nói "headingCurr khi đang chạy, ngược lại = hướng về phía bóng" mà không nêu null → hướng về bóng. Implementer dùng thẳng `headingCurr` sẽ gặp null (cone check với null → NaN → không entity nào DIRECT).
- Comment code `sim.ts:241-243` (vx/vy): "Used as a PROXY for facing … never presented as facing itself". Thiết kế nâng proxy (movement direction, còn bị turn-cap làm trễ) thành "hướng nhìn" mà không ghi caveat này; khi jockey/mark, cầu thủ chạy một hướng nhưng mặt hướng về bóng/carrier — facing ≠ heading. Ghi rõ: facing R1 = movement-direction proxy + fallback ball khi null/đứng, và đây là xấp xỉ có chủ đích.

### C5 — §2: cone DIRECT không giới hạn khoảng cách; occlusion bị bỏ im lặng
- Scan DIRECT: mọi entity trong cone ±60° — **không có giới hạn range**. Một CB "thấy trực tiếp" winger cách 100m với độ chính xác đầy đủ. Trong khi PERIPHERAL lại giới hạn 15m. Thiết kế nên đặt range cho DIRECT (hoặc ghi rõ là không giới hạn có chủ đích + hệ quả).
- "25m" trong câu hỏi QC: **không có trong §2** — thiết kế không hề nhắc 25m cho scan. (25% chỉ xuất hiện ở SUPPORT shift §3(c).) Vấn đề thật là chiều ngược lại: DIRECT vô hạn.
- Round-02 §5 liệt kê `OcclusionResolver` trong kiến trúc; thiết kế P1-SUB bỏ occlusion mà không ghi là "defer có chủ đích". Ghi một dòng vào §0/§2 (defer sang R2) để khỏi bị đọc là quên.

### C6 — §2: mapping vị trí → band scan chưa đủ; `playerIndex` chưa định nghĩa; GK "tùy pha bóng" chưa định nghĩa
- Band có 6 nhóm (CM/DM, CB, FB/WB, Winger, ST, GK) nhưng có 14 vị trí: **ML/MR** (tiền vệ biên — FB/WB hay Winger?) và **AMC** (CM/DM hay ST?) không map được; WBL/WBR → FB/WB là suy luận được nhưng không ghi. STC → ST ✓, AML/AMR → Winger ✓.
- `(playerIndex % 5) × 3` và `tick % 3 === playerIndex % 3`: `playerIndex` không định nghĩa (index trong `Sim.players` 0–21? số áo?). `interval[position]` lưu ở đâu, tính lại mỗi scan hay cố định? Chưa nói.
- GK band "1,0–2,5s tùy pha bóng": pha nào → đầu nào của band? Chưa nói.
- Midpoint các band đã kiểm đúng round-02 §2.2 (CM/DM 1,7; CB 2,0; FB/WB 2,25; Winger 2,6; ST 2,85; GK 1,75 — xem Phụ lục C). Half-life đã kiểm đúng round-02 §2.4 (xem Phụ lục C). Hai phần này **đúng**, chỉ thiếu mapping.

### C7 — §3: micro-decide chèn ở đâu, thứ tự với decide()/snapshot?; `microPhase` thừa
- `step()` hiện tại: `assignEffort → refreshTeamRoles → movement loop → … → decide() (tick%90===0, sim.ts:2214) → snapshot (tick%30===0, :2217)`. Thiết kế không nói micro-decide chạy trước hay sau movement loop (quyết định intent có hiệu lực cùng tick hay tick sau), và không nói thứ tự với `decide()` tại tick trùng (`tick%90===0` cũng là `tick%6===0` với `microPhase=0` — carrier refresh store (§5) chạy trước hay sau `decide()` sẽ cho store khác nhau ngay trong tick đó).
- `microPhase = playerIndex % 6` là hàm suy ra từ index — lưu thành field `SimPlayer` là thừa (tính tại chỗ được); không chặn, nhưng ghi rõ để khỏi thêm state.
- Thiết kế nói stagger "không rng — deterministic, không làm xáo RNG stream" chỉ cho stagger; phải nói rõ **toàn bộ scan/micro-decide không tiêu thụ RNG** (nếu không A/B reproduction digit-for-digit §9 vỡ).

### C8 — §3(c): `offBallIntent` chồng chéo `runKind`/`teamRole`/`defState`; thứ tự ưu tiên thiếu các override thật
- COVER ≈ `defState="Covering"` (defender lùi 2m — `sim.ts:1641-1646` đã làm đúng việc này); RECOVER (target = anchor) **đồng nhất với anchor drift** — chỉ là nhãn mới cho hành vi cũ; SUPPORT (anchor + 25% về carrier) = `shiftedReference` đã có trong M1 BuildUp (`offball.ts:39-56`). Thiết kế nói "tái dùng logic Covering có sẵn" nhưng không định nghĩa khi nào COVER intent chạy thay vì nhánh defend (nhánh defend thắng intent theo thứ tự đã nêu → COVER intent không bao giờ tới lượt).
- Thứ tự "restart > flight > run > defend > intent > anchor drift" thiếu các override thật trong loop (`sim.ts:769-774` comment + code): **wall > corner > restart > loose-ball > GK > flight > defend > run > anchor**. Intent phải xếp dưới wall/corner/loose-ball/GK nữa — thiết kế không nhắc, implementer đặt intent sai chỗ sẽ phá corner/loose-ball.
- `intentEndReason`: enum lý do không liệt kê (đổi carrier? đổi possession? tới target? event? cap?). `intentEndReason` (§3) vs `scanCount` (§2 per-player vs §6 tổng) — cùng tên, hai tầng, mơ hồ. Định nghĩa enum + tầng lưu trữ (Sim-level map vs per-player field).

### C9 — §3(d): guard "ép micro-adjust 1m theo trục y" — no-op trong trường hợp biên, yo-yo với Holding Line, và tự nó game được metric stand%
- "Dịch 1m về phía bóng **theo trục y**": nếu `ballY ≈ playerY` thì guard không di chuyển gì (no-op im lặng); nếu bóng ở cùng cánh, 1m y là đủ, nhưng thiết kế không xử lý trường hợp `|ballY − y| ≈ 0`.
- Guard áp cho cả defender đang Holding Line (target = anchor): cầu thủ bị đẩy 1m khỏi anchor, rồi drift về anchor, rồi guard lại bắn — **yo-yo 1m** quanh anchor thay vì micro-movement có ý nghĩa. Không có counter riêng cho guard nên A/B không phân biệt được "stand% giảm nhờ intent" vs "stand% giảm nhờ guard đẩy".
- Round-02 §8 cảnh báo "không phải cổng được phép ép bằng cách thêm chuyển động giả" — guard này đúng là chuyển động ép (tự thiết kế cũng gọi là "guard, không phải hành vi chiến thuật"). Nếu giữ, phải đếm riêng (counter `guardAdjustCount`) và báo riêng trong A/B; nếu không, falsification §8 mất ý nghĩa (stand% giảm mà không cổng nào cải thiện vẫn có thể do guard).
- "GK-holding": không định nghĩa (gkState nào? "Holding Ball"? GK giữ vị trí?). Không có test hiện tại assert trực tiếp hành vi guard (đã grep: các test anchor-standing là pure-function hoặc assert theo trục x — T8 amend-D chỉ assert `gk.x`), nhưng guard tương tác với Holding Line/Covering chưa có test nào bao phủ.

### C10 — §5(a)(i): store refresh ở micro-decide là refactor lớn không được nêu; mâu thuẫn §3(a)
- Store `this.anticipation` (`sim.ts:1385-1399`) được build **inline trong `decide()`** như by-product của vòng scoring `sim.ts:2437-2560` (~130 dòng), cùng hàm với shot rolls, dribble roll 35%, tempo skip (`sim.ts:2236`, `:2394`). "Refresh thêm ở micro-decide của carrier" đòi hỏi **tách vòng scoring thành hàm thuần dùng chung** cho cả `decide()` và micro-decide — thiết kế không nhắc tới việc tách này trong §11/file chạm (chỉ nói "hook ở sim.ts"), và không nói micro-refresh có được roll lại shot/dribble không (đương nhiên là không — nhưng phải ghi).
- Mâu thuẫn nội bộ: §3(a) "Strategic decide 90 tick GIỮ NGUYÊN (carrier pass/shot + anticipation store)" vs §5(a)(i) store refresh ở micro-decide — store không còn chỉ từ decide nữa. Chốt một câu: store build từ decide, refresh từ micro-decide bằng cùng hàm scoring.
- Rủi ro flicker: micro-refresh dùng perceived scores (§6) có thể đổi membership store giữa 2 lần decide — thiết kế không nói store refresh có thay `anticipation.players` ngay lập tức (và M2 run đang chạy của receiver bị loại khỏi store thì sao — `currentRun` kiểm tra `ant.players.includes(p)` mỗi tick, `sim.ts:650` — receiver đang chạy M2 sẽ mất run giữa chừng).

### C11 — §8: False Awareness Rate không đo được từ counters đã liệt kê; cổng stand% không có ngưỡng số
- FAR định nghĩa 2 số: (a) tỉ lệ pass đã đá mà est receiver lệch thật >3m lúc kick; (b) tỉ lệ micro-decide intent phát ra khi ball-track confidence <0,5. Counters §6: `perceivedErrorAtKick` là **mean** (không phải tỉ lệ >3m), `falseAwarePasses` không nói đếm (a) hay (b) hay cả hai, và **cả 2 tỉ lệ đều thiếu mẫu số** (tổng số pass / tổng số micro-decide intent). Cần 4 số (2 tử + 2 mẫu) — thiết kế liệt kê 2 counter mơ hồ.
- Cổng P1 "stand% phải GIẢM so với v10 (46,2%)" không có ngưỡng: giảm 0,1pp có pass không? Falsification nói "stand% không giảm (±2pp)" — ngầm hiểu band nhiễu 2pp, tức pass thực tế là giảm >2pp (stand% < 44,2% trung bình 3 seed). Hai chỗ nói khác nhau về độ chặt. Chốt một ngưỡng số duy nhất (khuyến nghị: **stand% < 44,2%** trên trung bình 3 seed 42/1/2).
- 8 cổng cứng còn lại đã kiểm đúng CALIB-TURN-CAP.md:14 (pass% ≥75,6%; offsides ≤4,5; throw-in [4,12]; save [63,8%, 73,8%]; mean lead ≤6,15m; NOT_REACHED ≤12; suite foul-fields PASS; suite goal-kick floor PASS) ✓. "Suite <160/168": tổng 168 lấy từ run trước (MEMORY: v10 suite 164/168); đếm tĩnh `test(`+`it(` trong `engine/test/` ra ~171 match thô (có false positive trong string/comment) nên không dùng để bác 168 — nhưng thiết kế nên trích dẫn run cho ra 168 thay vì để số trần.

### C12 — §1/§9: flank test thiếu định nghĩa + `anchorFor` chưa export; §9 bỏ sót 2 test sẽ FAIL vì thay đổi hành vi
- `anchorFor`/`anchorForPlayer` là hàm module-private (`sim.ts:188/197`, không có `export`) — unit test `anchorFor` 14×2 đòi hỏi export (hoặc test qua `Sim`). Thiết kế không nhắc.
- Flank test: "anchor y" là anchor nào — bảng `ANCHORS`, `anchorForPlayer` (custom), hay runtime `y`? Ngưỡng `|anchor y − 34| ≥ 20` bao được DL/DR (24), WBL/WBR (26), AML/AMR/ML/MR (22) ✓, nhưng với B1 chưa sửa thì test này FAIL vì fixture (không phải vì table) — thiết kế không phân biệt 2 lớp.
- Test sẽ FAIL vì thay đổi hành vi mà §9 không nêu tên:
  - `engine/test/amend-d.test.ts:338` T8 (GK `tx` = anchor x — xung đột §4(b), xem B4).
  - `engine/test/l8-accel-ramp.test.ts:88-93` ("Run cap reached: player 11 m from run start -> liveness false -> anchor", assert `episodeKey == 'anchor'`) — **trực tiếp mâu thuẫn §3(b) successor intent**: sau cap, episode phải chuyển sang intent, không còn là anchor. Test này (và các test episodeKey anchor khác) cần được liệt kê để quyết định cập nhật hay giữ (nếu giữ thì §3(b) không thể đổi episodeKey).
- Bảng tay 14×2 trong thiết kế chỉ liệt kê 4 vị trí; bảng đầy đủ đã tính lại ở Phụ lục A (đều đúng — phần này của thiết kế **đúng**, chỉ thiếu fixture).

### C13 — §2: nguyên tắc "không truyền tọa độ thật" viết tuyệt đối, mâu thuẫn bảng §7
- §2: "Không truyền tọa độ thật của 21 cầu thủ còn lại vào decision của một agent." Bảng §7 giữ tọa độ thật cho pressing/marking/jockey, GK save, offside/wall, snapshot — và C1 cho thấy carrier pressure + targetPressure cũng thật. Câu §2 cần qualifier R1 ("trong vòng này, chỉ pass scoring dùng perception; các quyết định khác giữ true positions theo §7") — hiện tại §0 có qualifier đó nhưng §2 viết như nguyên tắc tuyệt đối.

---

## C. Khuyến nghị

### R1 — §2: đặt range cho DIRECT cone; ghi occlusion = defer R2
- DIRECT nên có range (ví dụ: cùng 25m? hay theo thực tế nhìn xa?) — hiện tại vô hạn là không nhất quán với PERIPHERAL 15m. Nếu giữ vô hạn thì ghi rõ lý do + hệ quả (scan của CB thấy hết sân trước mặt).

### R2 — §2: ước lượng cost bằng số, thay "≈ 0"
- Tính tay: scan ~22 entity-check/tick amortized (22 cầu thủ / interval ~51–85 tick ≈ 0,3–0,4 scan/tick, mỗi scan ~22 check góc + khoảng cách ≈ 10 check/tick); peripheral 10Hz: ~7 cầu thủ/tick × 21 entity squared-distance ≈ 150 check/tick; đọc est/conf khi decide/micro-decide thêm vài chục flop. Tổng vài trăm phép/tick — rẻ thật, nhưng "Per-tick cost ≈ 0 (chỉ kiểm tra tick === nextScanTick)" là **sai** (peripheral chạy mỗi 3 tick cho 1/3 đội hình). Viết lại bằng số này.

### R3 — §3(a): nêu rõ micro-decide không chạy full decision tree
- Round-02 §3.2 đã cảnh báo "không được biến nó thành 22 AI chạy full decision tree mỗi tick". Thiết kế nên giới hạn micro-decide: chỉ re-evaluate intent (đọc perception + chọn 1 trong 4 trạng thái), không scoring lại toàn bộ mates (trừ refresh store của carrier ở §5 — và refresh đó cũng phải là scoring thuần, không roll).

### R4 — §11: bổ sung file chạm còn thiếu
- `engine/src/types.ts` (comment mirror + có thể thêm field types), 2 fixture JSON (B1), export `anchorFor` (C12), `measure-perception.ts` mới + counters Sim-level (C11), và hàm scoring tách ra từ `decide()` (C10). "Không đụng: pass.ts" vẫn giữ được (hook ở sim.ts) nhưng phải nói rõ scoring tách ra **trong sim.ts**.

### R5 — §0: liệt kê HOLD vào thứ tự vòng
- §0 tóm tắt "substrate + async clocks + persistent intent + M1" mà không nhắc HOLD (§4); §11 lại chèn HOLD làm bước 5 giữa CLK và REC. Không mâu thuẫn, nhưng §0 nên liệt kê đủ 6 bước (M1 → SUB → CLK → HOLD → REC → USE) để khỏi lệch.

### R6 — §9: determinism — ghi rõ scan + micro-decide + perception không tiêu thụ RNG
- Chỉ stagger được ghi deterministic; toàn bộ perception pipeline phải không gọi `this.rng`, nếu không A/B reproduction digit-for-digit (§9) vỡ. Ghi thành luật một dòng.

---

## D. Gap ghi nhận (không bắt P1 ôm hết — chỉ ghi nhận vì ảnh hưởng trực tiếp tới stand%)

### G1 — Cửa sổ carrier-null (flight / loose ball / restart): nguồn đứng yên lớn, P1 không đặt tên
- Code: `launchFlight` set `carrier = null` (comment `sim.ts:1186` "carrier is ALWAYS null during a flight"; `sim.ts:1367/2894/3914/4018` các điểm null khác). Trong flight, mọi cầu thủ trừ flight receiver + loose-ball chasers + GK đều drift về anchor (`sim.ts:1492-1920` — nhánh carrier-side và defend đều yêu cầu `this.carrier`).
- Ước lượng thô (để ghi nhận, không phải số đo): ~850 pass/trận, flight trung bình ~0,75s (pass ~15m @ `PASS_SPEED_M_S = 20`, `pass.ts:13`) → ~640s/5400s ≈ 12% thời gian trận, trong đó 20/22 cầu thủ ở anchor drift. Đây là một phần lớn của stand% 46,2% mà **không bước P1 nào chạm tới** (intent §3 không được đọc trong cửa sổ này — xem B2). Ghi nhận để khỏi kỳ vọng P1 đóng hết gap đứng yên; xử lý flight-window drift là việc vòng sau (hoặc phải đưa vào §3 ngay từ đầu).

### G2 — DIAG M5: không có model giữ width / cự ly / cover cho đội cầm bóng
- `DIAG-PHASE-POSITIONS.md:172` (M5): `laneClear` chỉ là cổng sprint, không ai chạy để mở lane/kéo giãn. Thiết kế giữ nguyên (`laneClear` giữ làm cổng sprint, §0) và SUPPORT §3(c) chỉ là anchor + 25% về carrier — không tạo width/distance keeping. W3 cụm 649 đoạn (§5 DIAG) không được chạm. Ghi nhận, không bắt sửa trong P1.

### G3 — DIAG M6: pressing — bán kính hậu vệ ≤12m; tiền đạo press không tới thì đứng
- `DIAG-PHASE-POSITIONS.md:173` (M6): back line chỉ press trong 12m (`sim.ts:1577-1580` `effRadius = min(pressRadius, 12)`); FW press hụt → đứng (W4 FW 470 lượt). Intent §3(c) không bao phủ phía phòng thủ (nhánh defend thắng intent), nên M6 ngoài phạm vi P1. Ghi nhận.

### G4 — DIAG M7: GK không có sweep model (chỉ set-position)
- `DIAG-PHASE-POSITIONS.md:174` (M7): GK sweep drift AMEND-D §3.3 CHƯA implement; W5 = 0 (không bao giờ ra xa >10m). §4(b) chỉ đổi `tx` set-position 5m → 1,5–3m, không phải sweep model (coming out / cross anticipation / ra khỏi vạch). Ghi nhận là gap còn mở sau P1.

### G5 — DIAG M3 (mark guard 12m) + WBL/WBR point-based: thiết kế giữ nguyên có chủ đích — ghi nhận là đúng phạm vi
- M3 (`DIAG-PHASE-POSITIONS.md:170`, `sim.ts:1638`): thiết kế §4 nói rõ GIỮ NGUYÊN trong R1 ✓ (quyết định phạm vi hợp lệ, không phải thiếu sót).
- WBL/WBR: nhánh point-based (`sim.ts:1528-1544`, runM tĩnh 8/4/0m) — nhóm này không có run vector và §3/§4 đều không nhắc tới. Trong `organised_attack` role của WBL/WBR là Attack nhưng vẫn đi point-based (comment code: "DEFERRED by design … needing its own design + gates"). Ghi nhận: WBL/WBR là nhóm đứng yên chưa có chủ trong P1.

---

## E. Những điểm đã kiểm và ĐÚNG (để implementer yên tâm giữ)

- Bảng `ANCHORS` trong code khớp thiết kế nêu: DR `[25,10]`/DL `[25,58]`, AML `[65,12]`/AMR `[65,56]` (`sim.ts:171-186`) ✓. `anchorFor` chỉ mirror x (`:194`) ✓, `anchorForPlayer` custom branch chỉ mirror x (`:199`) ✓.
- Bảng tay sau sửa cho 14 vị trí × 2 đội: **tính lại đầy đủ, đều đúng** (Phụ lục A). Lỗi duy nhất của §1 là thiếu fixture (B1), không phải bảng tay.
- `adjustedAnchor` (`sim.ts:568-585`): `Math.sign(y − 34)` dùng y đã mirror — tự đúng sau (b) ✓; widePos list khớp (`DL/DR/WBL/WBR/AML/AMR/ML/MR`) ✓.
- Các chỗ mirror-x khác là attack-frame, không phải anchor — giữ nguyên là đúng: `sim.ts:668` (endAttack), `:1606` (carrierFrame), `:1731` (GK tx), `:2414` (attackFrame), `:2496-2497` (lead/carrierAttack), `:3872` (attackX). Không chỗ nào khác mirror anchor (grep `anchorFor` chỉ ra 3 điểm dùng: init `:464/:469` + `adjustedAnchor` `:569`) ✓.
- Scan intervals lấy giữa khoảng: đúng round-02 §2.2 cả 6 band (Phụ lục C) ✓. Half-life: đúng round-02 §2.4 cả 7 giá trị ✓. FOV ±60°/±100°: đúng round-02 §1.4 ✓. Jordet 0,44 lần/s và Aksum 0,397s: đúng round-02 §1.1, và thiết kế gắn nhãn đúng là "mốc đối chiếu, KHÔNG dùng làm hằng số" ✓. Micro 5Hz / peripheral 10Hz / strategic 90 tick: đúng round-02 §3.2 ✓.
- 8 cổng cứng §8 khớp từng chữ `CALIB-TURN-CAP.md:14` ✓. Stand% v10 46,2% khớp `CALIB-TURN-CAP.md:37` ✓. `M2_PRESS_DIST_M = 2`, `RUN_CAP_M2_M = 3` (`offball.ts:15/20`) khớp thiết kế ✓. `decide()` 90 tick (`sim.ts:2214`) ✓; hook scoring `sim.ts:2437-2560` nằm trong khoảng `2400–2580` thiết kế nêu ✓; store M2 `sim.ts:2565-2579` ✓; GK line `sim.ts:1731` ✓; `currentRun` M2 branch `~650` ✓.
- Phạm vi §0/§11: không đụng TURN_MAX/TURN_K/D_PIVOT/ABRAKE (`sim.ts:143-151`), peakSpeedInstant, L6, EP56, P2 (không Voronoi/pitch-control) ✓ — không phát hiện lấn phạm vi. Thứ tự §11 (M1 → SUB → fields/scan → CLK → HOLD → REC → USE) khớp §0 trừ HOLD không có trong tóm tắt §0 (R5).
- Counters mới không trùng tên field hiện có (grep `perceivedScoreCount|perceivedErrorAtKick|blankFallbackCount|intentEndReason|falseAwarePasses|scanCount` trong `engine/src/` = 0 kết quả) ✓.

---

## Phụ lục A — Bảng tay 14 vị trí × 2 đội sau sửa (tính lại độc lập)

Quy ước: tấn công +x → trái = y<34; tấn công −x → trái = y>34. Mirror away: `[110−x, 68−y]`.

| Pos | Home | Away | Home đúng? | Away đúng? |
|---|---|---|---|---|
| GK | [5,34] | [105,34] | centre ✓ | centre ✓ |
| DR | [25,58] | [85,10] | phải ✓ | phải ✓ |
| DC | [25,34] | [85,34] | centre ✓ | centre ✓ |
| DL | [25,10] | [85,58] | trái ✓ | trái ✓ |
| DM | [40,34] | [70,34] | centre ✓ | centre ✓ |
| MC | [50,34] | [60,34] | centre ✓ | centre ✓ |
| AMC | [65,34] | [45,34] | centre ✓ | centre ✓ |
| AML | [65,12] | [45,56] | trái ✓ | trái ✓ |
| AMR | [65,56] | [45,12] | phải ✓ | phải ✓ |
| STC | [80,34] | [30,34] | centre ✓ | centre ✓ |
| WBL | [40,8] | [70,60] | trái ✓ | trái ✓ |
| WBR | [40,60] | [70,8] | phải ✓ | phải ✓ |
| MR | [50,56] | [60,12] | phải ✓ | phải ✓ |
| ML | [50,12] | [60,56] | trái ✓ | trái ✓ |

SW fallback → DC `[25,34]` (mirror `[85,34]`) ✓. Bảng này đúng — nhưng chỉ có hiệu lực với cầu thủ **không** có custom anchor; xem B1.

## Phụ lục B — Line references đã dùng (đối chiếu code v10)

- `ANCHORS` `sim.ts:171`; `anchorFor` `:188-194`; `anchorForPlayer` `:197-201`; init `:464/:469`; `adjustedAnchor` `:568-585`.
- `currentRun` `:593-746` (M2 `:650-680`, M1 Attack gate `:700-717`, BuildUp `:720-745`); movement loop `:1488-1930` (carrier-side `:1520-1560`, defend `:1593-1680`, flight `:1681-1720`, GK `:1721-1786`, loose-ball `:1787-1791`, restart `:1792+`).
- `decide()` `:2214`; scoring loop `:2437-2560` (`mT0` `:2458`, `computeLeadPoint` `:2468/:2483`, `nearestOpponentAt` `:2494`, `reachDiscount` `:2530-2543`, offside `:2617`, `targetPressure` `:2630`); store `:2565-2579`.
- `attackX` `:3872`; `phaseAt` ballAttack `:1247`; GK dangerAttack `:1729-1731`; `attackRunGate`/`m1Direction`/`laneClear` `offball.ts`; `PASS_SPEED_M_S = 20` `pass.ts:13`.
- Fixtures: `engine/fixtures-mu-vs-arsenal.json`, `engine/fixtures-mu-3421-vs-arsenal.json` (22/22 cầu thủ có custom anchor mỗi file).

## Phụ lục C — Đối chiếu round-02 (số nào đúng, số nào lệch)

| Hằng số | Thiết kế | Round-02 | Kết luận |
|---|---|---|---|
| Scan CM/DM | 1,7s (giữa 1,2–2,2) | §2.2: 1,2–2,2s | ✓ đúng |
| Scan CB | 2,0s (giữa 1,5–2,5) | §2.2: 1,5–2,5s | ✓ đúng |
| Scan FB/WB | 2,25s (giữa 1,7–2,8) | §2.2: 1,7–2,8s | ✓ đúng |
| Scan Winger | 2,6s (giữa 2,0–3,2) | §2.2: 2,0–3,2s | ✓ đúng |
| Scan ST | 2,85s (giữa 2,2–3,5) | §2.2: 2,2–3,5s | ✓ đúng |
| Scan GK | 1,75s (giữa 1,0–2,5) | §2.2: 1,0–2,5s | ✓ đúng |
| FOV functional / peripheral | ±60° / ±100° | §1.4: ±60° / ±100° (+ foveal ±5° bị bỏ, không ghi) | ✓ (thiếu foveal note) |
| Half-life bóng bay / sân | 0,4s / 0,7s | §2.4: 0,4s / 0,7s | ✓ đúng |
| Half-life đối gần / đồng gần | 1,2s / 2,0s | §2.4: 1,2s / 2,0s | ✓ đúng |
| Half-life đối xa / đồng xa | 2,0s / 3,0s | §2.4: 2,0s / 3,0s | ✓ đúng |
| Half-life GK đối phương | 1,5s | §2.4: 1,5s | ✓ đúng |
| BLANK | C < 0,15 | §2.4: BLANK times 1,2/2,0/3,5/5,0/5,5/7,0/4,0s | ~khớp, trừ đồng xa (8,2s suy ra vs 7,0s) — xem C3 |
| Micro-decide / peripheral | 5Hz / 10Hz | §3.2: 5Hz / 10Hz | ✓ đúng |
| Jordet scan / Aksum duration | 0,44/s / 0,397s | §1.1: 0,44/s / 0,397s | ✓ đúng, nhãn đúng |
| Pre-kick cap 1,5m | 1,5m | §4.3: chỉ nói "mức dịch chuyển nhỏ" + thời gian 0,1–0,4s (không có số mét) | Số mét là mới, nhãn PROVISIONAL là trung thực; 0,1–0,4s ở tốc độ jog ≈ 0,2–1,2m nên 1,5m hơi cao hơn band suy ra |
| "25m" scan radius | — (không có) | — (không có) | Không tồn tại trong thiết kế; vấn đề thật là DIRECT không giới hạn range (C5) |

---

## Kết luận QC

**FAIL — chặn implement.** Sửa thiết kế theo B1–B5 (cộng C1–C13) rồi QC lại. Ước lượng sửa: B1 là thêm 1 bước + 8 giá trị fixture; B3/B4 là định nghĩa công thức theo phía + ví dụ số 2 đội; B5 là đổi cap thành cumulative + field mới; B2 là viết lại §3 từ cơ chế thật (phần việc lớn nhất — cần quyết định intent phủ cửa sổ carrier-null hay không, vì quyết định đó đổi scope implement). Không có finding nào đòi đổi hướng P1 hay đụng TURN_MAX/TURN_K/D_PIVOT/ABRAKE/peakSpeedInstant.
