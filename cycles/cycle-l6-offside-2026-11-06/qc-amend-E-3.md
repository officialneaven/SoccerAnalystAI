# Re-QC vòng 3 — Nháp AMEND-E (L6: việt vị deterministic + chạy chỗ né việt vị)

- **Nháp:** `cycles/cycle-l6-offside-2026-11-06/design-offball-runs-AMEND-E-DRAFT.md` (416 dòng, md5 `24bf846ea12a2ae02e03dcc5c4f30731`, trạng thái "Đã sửa theo re-QC vòng 2, chờ re-QC vòng 3")
- **QC-2:** `qc-amend-E-2.md` (FAIL — B1 + N1–N3)
- **Người QC:** subagent QC độc lập (verify-only — không sửa nháp, không sửa code, không chạy sim production)
- **Ngày:** 2026-11-06 ~22:55 (+07)
- **Verdict: FAIL — 1 blocking (B1) + 1 non-blocking (N1)**

## Phạm vi + phương pháp

Phạm vi theo đề xuất của fixer: B1 (assert thời điểm T4 ca 2); N1 (điều kiện hình học T4 ca 2 nửa sau); N2 (phương pháp làm chủ T1(c)); N3 (quy tắc D2 ≤ 13 thắng). Chỉ mở rộng ra ngoài phạm vi này nếu phát hiện lỗi mới do chính bản sửa lần 2 gây ra — B1 dưới đây là lỗi như vậy: nó nằm trong cách dựng dự phòng của T1(c) mà fixer viết mới ở vòng 2.

Phương pháp: tính lại từ nguồn, không tin lời nháp hay lời fixer. Đã đọc toàn bộ nháp (416 dòng), QC-2, code thật (`engine/src/sim.ts` — `currentRun` ~546–660, movement loop ~1115–1500, backstop ~1454–1474, decide scoring loop ~1990–2075, offside check ~2091–2134, `startRestart`; `engine/src/pass.ts` — `jogSpeedMS`/`sprintSpeedMS`; `engine/src/offball.ts`; `engine/test/offside-line.test.ts` — `firstMatchWith`). Engine live không đụng: md5 sau vòng QC vẫn đúng L5b (`sim.ts 608abfe549…`, `pass.ts a3c5439d…`, `offball.ts e7eae349…`, `throwin.ts 3bf96fbb…`).

---

## B1 (CHẶN) — T1(c), cách dựng dự phòng (§4, dòng 316): công thức "đặt trực tiếp vị trí" thiếu ba điều kiện — test viết theo đúng chữ sẽ FAIL trên code đúng

**Vị trí:** §4, T1(c), phương án dự phòng: *"dựng scenario bằng cách đặt trực tiếp vị trí target + secondLast vào sim (không chờ RNG rơi vào tình huống): step tới tick 89, đặt vị trí với biên ≥ 1m (movement loop của tick 90 dịch chuyển tối đa một bước ~0,39m trước khi `decide(90)` chạy), rồi `step(90)`"*.

Công thức này chỉ lo vị trí. Ba cơ chế khác — đều chạy giữa lúc đặt vị trí và lúc `decide(90)` xét cờ — có thể phá scenario trước khi cờ kịp nổ. Mỗi điều kiện thiếu dưới đây, một mình nó, đủ làm test fail trên code đúng.

### (a) Run-state / backstop: target bị kéo về vạch trong `step(90)` trước khi decide chạy

Chuỗi code thật (đã đối chiếu):

1. `step(90)` chạy movement loop TRƯỚC `decide(90)` (`sim.ts ~1092` assignEffort → ~1115 movement loop → ~1541 advanceFlight → ~1770 decide).
2. Trong movement loop, với target (non-carrier, cùng phía carrier), `currentRun` được gọi. Nếu target còn live run goalward (`runKind !== null` và `dist(p, runStart) < runCapM`, `sim.ts ~556`) thì `currentRun` trả về đúng hướng đã lưu, không gate lại ("NO re-gate mid-run").
3. `runDecided = true`, `runAttackComp = run.dirX × dir > 0` (`sim.ts ~1194–1200`).
4. Backstop (`sim.ts ~1463–1474`): `if (runDecided && !flightFired && runAttackComp > 0)` → `wallBackstopX` kẹp **vị trí hiện tại** của target về đúng vạch (`p.x = clampedX`).

Hệ quả: target được đặt vượt vạch ≥ 1m ở tick 89, nhưng nếu nó còn live run goalward (trường hợp thường gặp nhất — một tiền đạo role Attack đang onside ở tick 89 thì gate đã phát goalward cho nó), thì ở tick 90 backstop kéo nó về đúng vạch **trước khi** `decide(90)` chạy → ở kick, target onside → không cờ → assert `free_kick` + `possession_change` ở tick 90 fail trên code đúng. Cùng cơ chế này bắt cả:

- Target role Progress: issue mới cho diagonal (`m1Direction` trả `norm(dir, flank)`, `offball.ts:92–95`) với attackComp ≈ +0,71 → backstop nổ.
- Target nhận run M2 có attackComp > 0: backstop kẹp vị trí hiện tại (không phải target của run) nên dù endpoint của M2 đã qua guard `lineOk`, vị trí bắt đầu vượt vạch vẫn bị kéo về vạch.
- Chỉ một trường hợp thoát: target role Attack mà live run đã hết (hết cap) — gate cho retreat (`d < 0` → `runAttackComp < 0`, backstop miễn retreat).

Công thức không hề nhắc tới run state: không dặn xóa live run khi đặt vị trí (vd. set `runKind = null` trong setup test qua `sim: any`), không dặn target phải là role Attack với run đã hết, không dặn assert vị trí target sau `step(90)` vẫn vượt vạch trước khi assert cờ. Implementer làm theo đúng chữ sẽ gặp fail mà không có manh mối nào trong spec chỉ ra nguyên nhân là backstop.

### (b) Chọn mục tiêu: cờ chỉ xét MỤC TIÊU ĐƯỢC CHỌN, không phải bất kỳ ứng viên nào

Chuỗi code thật (đã đối chiếu):

1. Vòng scoring trong `decide()` (`sim.ts ~1990–2075`) tính điểm cho mọi mate rồi chọn **một** target tốt nhất (`bestScore` / `target`).
2. Cờ việt vị (`sim.ts ~2124`) nằm trong `if (target)` **sau** vòng scoring — một lần xét duy nhất trên target đã chọn, không phải xét từng ứng viên.

Hệ quả: đặt target vượt vạch không làm carrier chọn nó. Carrier chọn theo điểm (relProg, openness, roleBonus, lateralShare, GK penalty, outLead, reachDiscount). Nếu carrier chọn một mate khác ở tick 90, `decide(90)` chuyền cho mate đó, không cờ, không indirect FK — test fail trên code đúng. Công thức không nói gì về việc đảm bảo target được chọn (vd. đặt target là lựa chọn rõ ràng tốt nhất — tiến lên nhất + mở nhất — hoặc kiểm tra lại và điều chỉnh nếu carrier chọn người khác).

### (c) Vạch: "đặt secondLast" không tự nó định nghĩa vạch

Vạch là `opps[1]` — attackFrame cao thứ hai trong TẤT CẢ đối thủ — tính lại ở `decide(90)` (`sim.ts ~2114–2119`). Công thức nói "đặt vị trí target + secondLast" nhưng không ghi biên ≥ 1m đo đối với `opps[1]` tính sau khi đặt (hay đối với một hậu vệ cụ thể được đặt), và không ghi phải đảm bảo không đối thủ nào khác đứng cao hơn hậu vệ được đặt. Nếu một đối thủ khác đã cao hơn, vạch thật cao hơn vạch dự định và biên ≥ 1m có thể bay mất. Cần ghi rõ: biên đo đối với `opps[1]` sau khi đặt (hoặc đặt mọi đối thủ khác sau vạch dự định), và assert lại biên sau `step(90)`.

### Vì sao đây là chặn, dù đường dự phòng chỉ chạy khi scan thất bại

Đường dự phòng chạy đúng khi scan không tìm được tình huống nào trên cả 5 seed — tức là khi §2+§3 làm việc **quá tốt** (situations gần bằng 0, đúng hướng D2 ≤ 13 và §7 ≤ 4,5/trận muốn). Fallback không phải đường chết: nó là contingency cho chính trường hợp thành công. Và T1(c) là chứng minh scenario-level duy nhất cho tính deterministic (T1(a)/(b)/(d) là check tĩnh + counter + thống kê). Một công thức không chạy được như viết, ở đúng chỗ nó được viết ra để cứu vòng khi scan bó tay, là lỗi chặn — cùng loại với B1 của QC-2 (spec test fail trên code đúng).

**Sửa yêu cầu:** bổ sung vào công thức dự phòng của T1(c), cả ba điểm, mỗi điểm một câu có trích dẫn code:

1. **Run-state:** khi đặt vị trí thì xóa live run của target (vd. set `runKind = null` trong setup test) HOẶC target phải là role Attack với run đã hết cap — và assert sau `step(90)` target vẫn vượt vạch (trước khi assert cờ), để phân biệt "setup bị backstop phá" với "engine không thổi cờ". Trích dẫn backstop `sim.ts ~1463–1474` + live-run `~556`.
2. **Chọn mục tiêu:** đặt target sao cho nó là lựa chọn tốt nhất của carrier ở `decide(90)` (tiến lên + mở), hoặc ghi rõ cách kiểm tra/điều chỉnh nếu carrier chọn mate khác. Trích dẫn: cờ chỉ xét target đã chọn (`sim.ts ~2091–2124`, sau vòng scoring `~1990–2075`).
3. **Vạch:** biên ≥ 1m đo đối với `opps[1]` tính sau khi đặt (hoặc đặt mọi đối thủ khác sau vạch dự định). Trích dẫn `sim.ts ~2114–2119`.

---

## N1 (không chặn) — T1(c), dòng 316: số "một bước ~0,39m" cao hơn bước tối đa thật trên code hiện tại

**Vị trí:** §4, T1(c), phương án dự phòng: *"movement loop của tick 90 dịch chuyển tối đa một bước ~0,39m"*.

**Tính lại từ code thật:** `movePlayer` (`sim.ts ~666–680`) kẹp độ dời mỗi tick theo độ lớn vector ở `speed = (0,073 + pace/20 × 0,102) × energyFactor × effortMult` (m/tick). Tối đa: pace 20, energy 100 (energyFactor = 1,0), sprint ×1,8 → (0,073 + 0,102) × 1,8 = **0,315 m/tick**. Không có chuyển động nào khác của cầu thủ trong movement loop ngoài `movePlayer` (backstop là kẹp vị trí, không phải bước — xem B1(a)).

**Hệ quả:** số ~0,39m cao hơn thực tế ~24%, nhưng theo chiều an toàn — kết luận của công thức vẫn đứng: trường hợp xấu nhất target bước 0,315m + vạch bước 0,315m = 0,63m < biên 1m. Chỉ cần sửa số (0,315m, pace-20 sprint, `movePlayer`) hoặc ghi biên an toàn theo số đúng. Không chặn, không ảnh hưởng công thức.

---

## Đã kiểm chứng ĐÚNG (không finding)

### B1 (QC-2) — assert thời điểm T4 ca 2: ĐÚNG

- Đã đối chiếu lại code thật: `grep "runKind ="` trong `sim.ts` chỉ có đúng 3 điểm gán — ~551 (trong `currentRun`, invalidate), ~575 (`issue()`), ~1138 (movement loop: carrier → `runKind = null`, `continue`). Receipt set `target.receiptTick = tick` trong `advanceFlight` (`sim.ts:2621`), gọi từ `step` ở ~1541, SAU movement loop. Thứ tự step: assignEffort ~1092 → movement loop ~1115 → advanceFlight ~1541 → decide ~1770.
- Assert mới ở §2.6 dòng 203 ("`runKind` null tại tick đầu tiên sau receipt — tức là sau `step(receiptTick+1)` (movement loop của tick đó null run của carrier, `sim.ts ~1138`); kiểm tra sau `step(receiptTick)` sẽ thấy giá trị m1 cũ và là SAI") đúng với chuỗi code trên: test viết theo assert mới PASS trên code đúng, không còn bắt implementer null `runKind` trong handler receipt.
- §2.4 dòng ~172 đã sửa trích dẫn đúng: cơ chế null run sau receipt là movement loop tick sau (~1138), không phải ~550; điểm ~550 chỉ nổ khi `currentRun` được gọi cho một non-carrier (khi P thành non-carrier trở lại). Phần còn lại của ca 2 giữ nguyên đúng (luận cứ phân biệt "set local tại ~550 sẽ ép lateral sau receipt" và "set + consume trong cùng invocation" — đã đọc code thật `sim.ts:546–560`: live-run check `return` sớm khi run còn sống, điểm set ngay sau đó, trước khối M2 ~581 và nhánh Attack ~631).
- Cụm "ngay sau receipt": grep toàn nháp chỉ còn 1 lần ở changelog dòng 29 (trích lỗi cũ làm lịch sử) — không còn trong phần spec. §2.4 và §2.6 T4 ca 2 cùng trích movement loop ~1138 / `step(receiptTick+1)`, không lệch nhau, không lệch §4 (bảng §4 T4 không chứa assert thời điểm).

### N1 (QC-2) — điều kiện hình học T4 ca 2 nửa sau: ĐÚNG

- §2.6 dòng 203: "kiểm chứng re-issue ở `d > DELAY_M` (runner đủ xa vạch để gate bình thường phải cho goalward); nếu re-issue rơi vào vùng delay thì kỳ vọng lateral ở đó là lateral do delay, không phải return leg — phân biệt bằng `returnLegCount` không tăng". Khớp mẫu ca 1 cùng T4 ("gating bình thường trở lại (goalward được phát nếu d > DELAY_M)") và khớp định nghĩa counter `returnLegCount` (§2.4: chỉ tăng khi return leg được issue).

### N2 (QC-2) — phương pháp làm chủ T1(c): ĐÚNG, trừ B1 trên đây

- Scan `firstMatchWith` là phương pháp làm chủ cho (c) — ghi rõ ở §4 dòng 316; `firstMatchWith` có thật trong `offside-line.test.ts` (dòng 27, dùng ở dòng 45 để tìm tick có event offside). Đặt trực tiếp vị trí là phương án dự phòng, chỉ khi scan không tìm được tình huống trên cả 5 seed.
- Observable "flight không được tạo" là `sim.flight === null` sau tick decide việt vị: ĐÚNG. `decide()` chỉ chạy khi có carrier (`sim.ts:1770` — `tick % 90 === 0` và carrier tồn tại; flight đang bay thì carrier là null nên decide không chạy); sau cờ, `takeIndirectFreeKick` rồi `return` (`sim.ts ~2134`) trước `launchFlight` — không flight nào được tạo ở tick đó, và không flight nào đang bay (carrier tồn tại). `startRestart` emit cả `free_kick` + `possession_change` cùng tick (QC-2 đã đối chiếu; `possession_change` trong `startRestart` đã thấy ở `sim.ts:3519` trong cùng hàm).
- Phần còn thiếu là chính B1 trên đây (công thức dự phòng chưa đủ để chạy được như viết).

### N3 (QC-2) — quy tắc D2 ≤ 13 thắng: ĐÚNG

- §2.7 dòng 225: "D2 ≤ 13 thắng khi ép tối thiểu 1: nếu việc ép tối thiểu 1 đẩy tổng vượt 13 trở lại thì giảm cổng lớn nhất xuống để tổng đúng 13 — tối thiểu 1 chỉ áp khi tổng sau ép vẫn ≤ 13". Ví dụ tính tay khớp QC-2: cổng thô (0,4, 0,4, 0,4, 0,4, 12) → scale 13/13,6 ≈ 0,956 → (0,38, 0,38, 0,38, 0,38, 11,47) → largest-remainder (1, 0, 0, 0, 12) → ép tối thiểu 1 thành (1, 1, 1, 1, 12) tổng 16 → giảm cổng lớn nhất 12 → 9, tổng đúng 13. (Largest-remainder cho (1,0,0,0,12) là một kết quả tie-break hợp lệ trong bốn remainder 0,38 bằng nhau; quy tắc tổng đúng 13 không phụ thuộc tie-break nào thắng.)
- Tính tổng quát: sau largest-remainder tổng đúng 13; ép tối thiểu 1 thêm tối đa k (k = số cổng bằng 0, k ≤ 4); cổng lớn nhất sau LR luôn ≥ k (k=4 → một cổng = 13; k=3 → hai cổng còn lại tổng 13 → lớn nhất ≥ 7; k=2 → lớn nhất ≥ 5; k=1 → lớn nhất ≥ 4) nên luôn giảm được về đúng 13. Quy tắc không mâu thuẫn nội tại.
- Cross-reference đồng bộ: §5.2 (bảng cổng: "≤ 13 = D2 (D2 ≤ 13 thắng khi ép tối thiểu 1 — xem quy tắc suy ra lại §2.7)") và Phụ lục A ("D2 ≤ 13 thắng khi ép tối thiểu 1 (xem §2.7)").

### Nhất quán toàn nháp: ĐÚNG

- "JN ≤ 2": 0 lần xuất hiện. "15 cờ": chỉ còn trong changelog dòng 16 (trích số cũ sai làm lịch sử). "runStartTick"/"runReturnLeg": chỉ còn trong changelog dòng 17 + §0 dòng 76 + §2.4 dòng 172 — cả ba đều ở ngữ cảnh "đã bỏ / không dùng". "movement loop ~1185": chỉ còn trong changelog dòng 15 (trích lỗi cũ) và hai dòng §2.5/§3.5 dưới dạng câu giải thích đúng (*"movement loop ~1185 không có đối tượng gate nên không áp ở đó"*).
- §2.7/§3.7/§5.2/Phụ lục A đồng bộ (JN ≤ 3, RS ≤ 5, LD ≤ 2, JB ≤ 2, AB ≤ 1, tổng 13 = D2). 416 dòng, md5 khớp `24bf846e…`.

---

## Kết luận

**FAIL — 1 blocking.** B1, N1 của QC-2 đều đã sửa đúng và kiểm chứng được từ nguồn (trừ N2, mà lỗi của nó chính là B1 vòng này). Chỉ còn **B1 (T1(c) dự phòng thiếu ba điều kiện)** là chặn: công thức đặt-trực-tiếp như viết sẽ fail trên code đúng nếu scan bó tay — đúng lúc vòng thành công nhất (situations gần bằng 0). Fixer bổ sung ba điều kiện (run-state/backstop, chọn mục tiêu, vạch `opps[1]`) + sửa số bước tối đa 0,39m → 0,315m (N1) rồi re-QC vòng 4 (tập trung vào T1(c) dự phòng).

Nháp **chưa đủ để triển khai**. Không tuyên bố Done/green. Không sửa nháp, không sửa code trong vòng này.
