# Data engine thống nhất — một đầu vào, full tầng, để sau gắn vào 3D match engine

Ngày: 2026-10-30. Code: `player-database/data-engine.ts` (engine),
`data-engine-demo.ts` (demo), `data-engine.test.ts` (5 test, PASS),
output: `data-engine-output.json`. Cycle:
`cycles/cycle-data-engine-2026-10-30/CYCLE.md`.
Trạng thái: đã qua QC độc lập vòng 1: PASS, không finding chặn;
2 điểm không chặn đã dọn (nhãn rankDeltaNote ghi ngược dấu,
cờ form tách thành constructMatched + formReady). Chưa đủ
LAP-10X nên chưa ghi green_bug_free.

## Vì sao phải thống nhất

Trước file này, mỗi tầng tính toán nằm ở một module riêng:
loadbalancer, propagate, phase-conditional, decisive, challenge,
matrix-layers, progressive. Mỗi module đúng, nhưng chạy rời thì
dễ trộn quần thể (QC B1 file 49), dễ fill 0 vào ô trống, và
không có một đầu ra duy nhất để 3D match engine tiêu thụ sau
này. Data engine gom tất cả thành MỘT hàm `runEngine(input)`:
input là plain data, output là plain data, không I/O trong
engine — 3D engine sau này chỉ cần đẩy event log + aggregates
vào là nhận lại full tầng.

## Luật bất biến của engine (test khóa lại)

1. **Một đầu vào, ba dạng:** `{kind: "team", teams}`,
   `{kind: "player", player, pool, formSeries?}`,
   `{kind: "event", passEvents, shots, secondBalls, minutes}`.
2. **Cân bằng tổng trước khi tính:** team mà G≠GA hoặc Sh≠
   ShFaced thì engine trả `ok: false` + lỗi, không tính tiếp.
   Demo 20 đội 2026/27 cân bằng 222/222/2182/2182 nên chạy đủ.
3. **Thiếu = BLANK lan xuống tầng dưới:** micro chưa đo được
   là null, không phải 0; L7 không có chuỗi thì null kèm lý do.
4. **Percentile cùng quần thể:** base và perf đều trên pool
   ≥450 phút (401 cầu thủ) — bài học QC B1 file 49 đã khóa
   bằng test Bruno.
5. **Cặp lệch gắn cờ, cổng form tách riêng:** L6 gắn
   `constructMatched` (cặp có khớp construct không) và
   `formReady` (hiện luôn false cho mọi cặp — cổng form thật
   chỉ mở ở L6 v2 khi có percentile theo nhóm vị trí; cờ cũ
   `usableForForm` nói quá nên đã bỏ). Cặp mismatched chỉ báo
   cáo kèm cảnh báo.
6. **Provisional gắn cờ:** W/λ/threshold điểm rơi đều gắn
   provisional; công thức chính thức vẫn chờ ba chốt.

## Demo chạy thật — team (20 đội, 8 vòng)

teamIndex = trung bình percentile của điểm, xPts và hiệu số.
Cao nhất: Arsenal và Man City cùng 90.0. Thấp nhất: Coventry
và Crystal Palace cùng 5.0. MU: index 35.0, luck −5.28,
exec −3.22, finish −0.01, GK −3.43, challenge 10.88 sút/90,
SoT% 40.2%, xGA/sút 0.110, GA/SoT 0.371, rankDelta −13 (rank
thực 16 so với rank strength-implied 3 — dấu đã thống nhất
với file 49: âm = tệ hơn kỳ vọng base).

## Demo chạy thật — player (FM 2025, cùng pool)

Bruno khớp đúng file 49: vision −1.5, stamina −2.7, off-ball
+4.2, decisions +34.3, passing −41.7 (mismatched), technique
−52.6 (mismatched). Mainoo và Baleba cho thấy vì sao L6 v2
cần percentile theo nhóm vị trí: Mainoo off-ball −48.1 (máy
chở bóng nhưng ít ghi bàn/kiến tạo, đúng vai trò tiền vệ lùi
sâu) và Baleba off-ball +43.1, decisions +58.3 — cùng một cặp
matched nhưng vai trò khác nhau làm delta lệch hướng nhau.
Engine không giấu chuyện này: delta vẫn in ra, nhưng file này
ghi rõ là chưa được dùng để kết luận giỏi/kém cho tới khi có
percentile theo nhóm vị trí.

## Demo — event (log minh họa, KHÔNG phải số thật)

Từ một log mẫu, engine tính đủ: composite chuyền tịnh tiến
dưới pressing (progUnderPressure 0.5, pressureDelta 0.5,
pressEscape 0.333, visionAttack 1/90, visionDefence 1/90, band
ngắn 1.0 / trung 1.0 / dài 0.5), bóng hai thắng 0.75, sút xa:
2 cú, xG 0.10, thủng 0, ngăn được 0.10, cover gap: 0.5 số sút
trúng đích có hậu vệ gần nhất >3m, khoảng cách hậu vệ trung
bình lúc sút 3.57m. Log minh họa chỉ để chứng minh máy tính
đúng — số thật phải chờ event log của trận đấu thật hoặc sim.

## Contract cho 3D match engine sau này

3D match engine là bên SẢN XUẤT dữ liệu, data engine là bên
TIÊU THỤ và TRẢ LẠI chỉ số. Hợp đồng hai chiều:

**3D engine phải emit mỗi trận (per tick gom thành event):**
- PassEvent: cự ly, tịnh tiến?, dưới áp lực? (đối thủ ≤3m),
  phá pressing?, 1/3 sân, keypass?, xuyên tuyến?
  (lineBroken — bổ sung theo file 54 để tính cờ action).
- ShotEvent: cự ly, xG (từ model của engine), xGoT (chất
  lượng sút — bổ sung theo file 54 để tính cờ quality và cờ
  hackXg), vào?, trúng đích?, khoảng cách hậu vệ gần nhất
  lúc sút.
- CrossEvent (bổ sung theo file 54): tạt sớm?, tới đồng đội
  trong box? (completedToBox), keypass?
- SecondBallEvent: thắng? sau mỗi duel/phá bóng/sút bị chặn/
  thủ môn đẩy ra.
- Per-player per-match: phút, quãng đường, sprint, năng lượng
  cuối trận (để tính đường cong mệt).

**Data engine trả lại cho 3D engine:**
- Real stats cầu thủ/đội theo phase + exposure (L1).
- Advanced + challenge profile (L2–L3).
- Micro: fitness curve, judgment proxy, bóng hai, ngăn chặn
  từ xa, cover gap (L4).
- Performance percentile + delta vs base + form/trajectory
  khi đủ chuỗi (L5–L7).

**Phần sim hiện tại còn thiếu cho contract này:** sim đã đếm
progPass/lineBreakPass/keyPass/pressEscape/passShort/passLong/
finalThirdPass/intoBoxPass, nhưng chưa gắn tag áp lực +
1/3 sân lúc chuyền, chưa log shot event kèm nearestDef, chưa
log second-ball. Nuance QC xác nhận: sim đã có khung log
`MatchEvent` (shot/pass/pass_failed kèm x, y, xg, tick) nên
wiring tiếp theo là gắn thêm tag vào emit sẵn có, chứ không
phải xây log từ đầu. Đó là việc wiring tiếp theo, không phải
việc của data engine — data engine đã sẵn sàng nhận log đúng
contract.

## Gap mở

1. Percentile theo nhóm vị trí (L6 v2) — Mainoo/Baleba chứng
   minh là cần, chưa build.
2. Wiring sim → contract event log (tag áp lực, shot event,
   second-ball) — chưa làm, sim vẫn đếm tổng chứ chưa log
   từng event kèm tag.
3. Per-match series cho L7 đội/cầu thủ 2026/27 — chưa kéo.
4. Công thức điểm rơi chính thức — vẫn chờ ba.
