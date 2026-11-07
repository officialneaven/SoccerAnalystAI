# Chẩn đoán L4 — chỉ đo, không sửa engine live, không revert

- Ngày: 2026-11-05. Engine live KHÔNG đụng (mtime sim.ts/pass.ts/offball.ts vẫn 04/11).
- Mọi run dùng bản sao trong cycle dir: `scratch-l4-instr/` (L4 + ghi role/runKind/pos vào
  detail event offside — diff duy nhất so với live là 1 dòng detail, không đụng RNG/logic),
  `scratch-pre/` (copy `pre-check/`, byte-identical với backups pre-L4),
  `scratch-p2only/` (pre-L4 sim/offball + pass.ts L4 có taper).
- Script: `diag-all.ts` (log `diag-all.log`), `diag-q2b.ts` (log: chạy trực tiếp, xem dưới).
- Config mọi run giống hệt measure-l4-ab: fixture MU–Arsenal, 5400s, 30 ticks/s, seeds 42/1/2.
- Đây là báo cáo chẩn đoán, KHÔNG phải verdict vòng lặp, không tuyên bố Done/green_bug_free.

## Kiểm chứng phương pháp (bắt buộc đọc trước số)

- L4-instr tái tạo đúng số L4: offsides 39/41/34, throw-in 73/60/49, pass%
  0.681/0.681/0.710, passes 631/655/645, passFail 295/307/264, goals 5/2/3, shots
  22/21/39 — khớp IMPLEMENT-L4 từng chữ số → instrumentation không đổi hành vi.
- PRE tái tạo đúng baseline: throw-in 12/4/5, offsides 7/4/5, pass% 0.756/0.793/0.777.
- P2-only BẰNG PRE TỪNG CHỮ SỐ trên mọi metric đo (kể cả fail mode và snapshot)
  → taper không kích hoạt khi không có run (xem Câu 3).

## Câu 1 — Việt vị theo role của runner (L4, tổng 114 cờ)

Phương pháp: event offside mang sẵn tên receiver; role/runKind/pos tại thời điểm cờ
được ghi bằng instrumentation tại điểm emit (sim.ts:1976) trong scratch copy —
role = `target.teamRole` lúc cờ (do refreshTeamRoles gán theo phase, giữ nguyên
trong phase), runKind = `target.runKind` lúc cờ (`m1`/`m2`/null). UNKNOWN = 0 cả 3 seed
(mọi cờ đều bắt được role) — đây là đo trực tiếp, không suy từ fixture position.

| Role lúc cờ (seed 42 / 1 / 2) | Tổng | % |
|---|---|---|
| Attack | 24 / 26 / 19 | 69 (60,5%) |
| Progress | 14 / 15 / 15 | 44 (38,6%) |
| BuildUp | 1 / 0 / 0 | 1 (0,9%) |
| UNKNOWN | 0 / 0 / 0 | 0 |

Cross-tab role × runKind (tổng 3 seed): Attack/m1 69, Progress/m1 43, Progress/m2 1,
BuildUp/m1 1. Tức 113/114 cờ (99,1%) là receiver đang chạy run m1; 1 cờ m2; 0 cờ
receiver không chạy run. Vị trí receiver lúc cờ: STC 43, MC 34, DM 13, AMR 14,
AMC 6, AML 4 (tổng 114) — tiền vệ (MC/DM) bị cờ nhiều, phù hợp role Progress/Attack
do phase gán, không phải lỗi map tên.

Kết luận Câu 1: **Progress KHÔNG phải nghi phạm chính — Attack mới là đa số
(60,5% vs 38,6%).** Mở rộng gate sang Progress một mình KHÔNG đóng được cổng:
dù xóa sạch 44 cờ Progress, còn lại 69 cờ Attack / 3 trận ≈ 23 cờ/trận, vẫn gấp
~5 lần cap §7 (4,5/trận). Quan trọng hơn: Attack ĐÃ được gate ở L4 mà vẫn chiếm
đa số → bản thân cơ chế gate Attack chưa đủ (continuation không re-gate, line tụt
giữa hai lần issue, lateral tại line bị bỏ lại sau line — các phân rã này CHƯA đo,
cần instrumentation tiếp theo ghi d lúc issue + diễn biến line trong run).

## Câu 2 — Throw-in theo exit path + giả thuyết "chơi ở biên"

Luật phân loại: detail của event `throw_in` do startRestart phát ra, lấy thẳng từ
call site takeThrowIn — `after pass out by …` = đường pass-flight/clearance ra
touchline; `deflected out by tackle from …` = đường tackle deflect; còn lại =
UNKNOWN (ghi detail). Predecessor (event ngay trước throw_in) dùng để đối chiếu.

| Exit path (seed 42 / 1 / 2) | L4 | PRE | P2-only |
|---|---|---|---|
| PASS_FLIGHT, có pass_failed-oob ngay trước | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| PASS_FLIGHT, KHÔNG có pass_failed ngay trước | 73 / 60 / 49 | 12 / 4 / 5 | 12 / 4 / 5 |
| TACKLE_DEFLECT | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| UNKNOWN | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |

Phân bố predecessor đầy đủ (không chỉ mẫu 3): 100% throw-in có predecessor là
event `clearance` (73/60/49 L4; 12/4/5 PRE) — tức mọi throw-in đều là **clearance
flight ra touchline**. Clearance KHÔNG phát pass_failed khi ra ngoài (code: chỉ
pass non-clearance mới emit), nên "không có pass_failed ngay trước" chính là dấu
hiệu clearance, không phải thiếu dữ liệu.

Số clearance và tỉ lệ ra ngoài:

| (seed 42 / 1 / 2) | L4 | PRE | P2-only |
|---|---|---|---|
| Tổng clearance | 74 / 63 / 49 | 14 / 4 / 5 | 14 / 4 / 5 |
| Clearance ra touchline (= throw-in) | 73 / 60 / 49 | 12 / 4 / 5 | 12 / 4 / 5 |
| Tỉ lệ ra ngoài | 0,986 / 0,952 / 1,000 | 0,857 / 1,000 / 1,000 | như PRE |
| Clearance đá từ gần touchline (kick y ≤5 hoặc ≥63) | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |

Tỉ lệ ra ngoài ~1 ở CẢ hai build vì clearanceTarget BY DESIGN nhắm "upfield và
qua touchline gần nhất" (throwin.ts:46) — clearance nào cũng định ra touchline.
Clearance không đá từ gần touchline (0 ca): người đá là hậu vệ ở sân nhà, không
phải cầu thủ biên — vậy vị trí đá KHÔNG phải nguyên nhân.

Chơi ở biên có tăng không (đo thêm):

| (seed 42 / 1 / 2) | L4 | PRE |
|---|---|---|
| Pass attempts có lead trong 5m touchline (leadY ≤5 hoặc ≥63) | 36 / 48 / 44 | 0 / 0 / 0 |
| Snapshot carrier trong 5m touchline (1/s) | 104/2681 / 104/2657 / 96/2706 (≈3,9%) | 12/3189 / 4/3169 / 8/3332 (≈0,3%) |
| Pass_failed "ball out of play" (mọi đường ra) | 10 / 2 / 6 | 0 / 0 / 0 |
| Trong đó lead gần touchline | 0 / 1 / 0 | 0 / 0 / 0 |

Kết luận Câu 2: **Vụ nổ throw-in đến từ đúng 1 path: clearance flight ra
touchline — và đến từ SỐ LƯỢNG clearance tăng (14/4/5 → 74/63/49, gấp
5,3×/15,8×/9,8×), KHÔNG phải tỉ lệ ra ngoài tăng (đã ~1 từ trước).**
Tackle deflect = 0 cả 9 trận (nhánh 20% khi carrier gần touchline không nổ lần
nào trong mẫu này). Giả thuyết "lead tại biên hết bị discount → nhiều pha chơi
ở biên" được xác nhận MỘT NỬA: chơi ở biên TĂNG THẬT (pass attempts có lead gần
touchline 0 → ~43/trận; carrier ở touchline ~0,3% → ~3,9% snapshot) nhưng
throw-in KHÔNG đến từ các đường chuyền biên đó ra ngoài (pass_failed-oob chỉ
10/2/6, gần như không có lead gần touchline). Mắt xích còn thiếu CHƯA ĐO: vì sao
clearance tăng — shouldClear cần đồng thời hậu vệ sân nhà + sân nhà + bị press
gần + best passProb < 0,80; trong L4 đầu vào nào trong 4 điều kiện này tăng thì
cần instrumentation tiếp theo (ghi shouldClear inputs), không đoán ở đây.

## Câu 3 — Đo CÔ LẬP Phần 2 (pre-L4 + chỉ taper, không run/gate)

Build: `scratch-p2only/` = sim.ts + offball.ts pre-L4 nguyên vẹn, chỉ pass.ts là
bản L4 (diff pre↔L4 pass.ts chỉ có computeLeadPoint + comment — đã kiểm chứng).
Bảng 3 cột bắt buộc (seed 42 / 1 / 2):

| Metric | Pre-implement | Chỉ-Phần-2 | Full-L4 |
|---|---|---|---|
| lead-oob pass_failed | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| throw-in | 12 / 4 / 5 | 12 / 4 / 5 | 73 / 60 / 49 |
| pass% | 0,756 / 0,793 / 0,777 | 0,756 / 0,793 / 0,777 | 0,681 / 0,681 / 0,710 |
| offsides (cờ) | 7 / 4 / 5 | 7 / 4 / 5 | 39 / 41 / 34 |
| passes thành công | 830 / 867 / 814 | 830 / 867 / 814 | 631 / 655 / 645 |
| pass_failed | 268 / 226 / 234 | 268 / 226 / 234 | 295 / 307 / 264 |

Chú ý đọc bảng: lead-oob = 0 ở cả 3 cột vì pre-implement không có run nên lead
không bao giờ ra ngoài sân — tác dụng của taper lên lead-oob chỉ thấy khi SO với
L3 (run không taper): 56/65/59 → 0 (số L3 từ IMPLEMENT-L4, không đo lại ở đây).
Taper một mình không làm gì vì receiver pre-implement gần như đứng yên, quỹ đạo
dự đoán không cắt biên trong travelTime.

Kết luận Câu 3: **Taper một mình KHÔNG gây nổ throw-in, KHÔNG rớt pass%,
KHÔNG tăng việt vị — chỉ-Phần-2 BẰNG PRE từng chữ số.** Toàn bộ delta L4 vs PRE
đến từ Phần 1 (run/gate), kể cả phần tương tác (taper chỉ kích hoạt khi có run).
Đối chiếu lịch sử: L3 (run, không taper, không gate) còn tệ hơn L4 ở pass%
(0,638/0,619/0,672) và việt vị (103/95/85) — tức taper + gate đã CẢI THIỆN so với
L3 nhưng chưa đóng được khoảng cách về PRE.

## Phụ: pass% rớt đi đâu (phân rã fail mode, cùng 3 seed)

| Fail mode (seed 42 / 1 / 2) | PRE | Full-L4 |
|---|---|---|
| NOT_REACHED (receiver không tới kịp điểm rơi) | 0 / 1 / 0 | 103 / 90 / 79 |
| INTERCEPTED | 52 / 51 / 64 | 26 / 34 / 24 |
| CONTROL_LOST | 110 / 83 / 82 | 48 / 61 / 43 |
| KICK_FAILED (err=) | 106 / 91 / 88 | 108 / 120 / 112 |
| OOB (ball out of play) | 0 / 0 / 0 | 10 / 2 / 6 |
| OTHER | 0 / 0 / 0 | 0 / 0 / 0 |

Pass% rớt = NOT_REACHED tăng vọt (~+90/trận) trừ đi INTERCEPTED/CONTROL_LOST giảm.
KICK_FAILED gần như phẳng → cú đá không phải vấn đề; vấn đề nằm ở khâu arrival
(receiver chạy run không tới kịp điểm rơi). Cơ chế chi tiết của NOT_REACHED (ví dụ
flight branch ở sim.ts:1237 có thực sự đưa receiver về lead point trong mọi trường
hợp run hay không) CHƯA đo — ghi nhận là câu hỏi tiếp theo, không đoán.

## Giới hạn của từng số

- Q1: role là teamRole lúc cờ (phase-based, giữ trong phase) — đúng với cái run
  system dùng, nhưng không phân rã được cờ Attack thành các phân rã gate con
  (cấp khi onside rồi line tụt / lateral bị bỏ lại / retreat chưa kịp / reflect).
- Q2: phân loại throw-in dựa vào detail + predecessor — 100% khớp clearance nên
  vững; nhưng nguyên nhân clearance tăng chưa đo (cần shouldClear inputs).
- Q3: chỉ-Phần-2 bằng PRE là bằng chứng mạnh vì bằng từng chữ số, nhưng chỉ trên
  3 seed; và taper vẫn có tác dụng thật khi có run (lead-oob L3→L4), nên "taper vô
  hại" chỉ đúng nghĩa "không gây 2 lỗi này", không nghĩa "taper vô dụng".
- Mọi số trên 3 seed (42/1/2), chưa phải 10 seed — dùng để chẩn đoán cơ chế, không
  thay cổng §7.
