# Fix report vòng 3 — Design line-hold 4-2-3-1 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người sửa**: DESIGNER subagent (fix round 3)
- **Ứng với**: `audit/vong-03/audit_3.md` (QC độc lập vòng 3 — PASS theo cổng
  "0 Chặn", 12/12 findings vòng 2 CLOSED, 11 findings mới R3-01..R3-11: 0
  blocker, 0 major, 11 minor)
- **Phạm vi sửa**: `DESIGN-LINE-HOLD-4231.md` (1522 → 1700 dòng) +
  `LAP-10X-DESIGN.md` (vòng 17–19 + ghi chú sửa vòng 14–16 + chốt sau fix
  round 3). Không sửa spec tactics, không chạm engine code, không
  commit/push/deploy.
- **Instruction mirror đã đọc**: `~/workspace/instruction/` đồng bộ 2026-10-16
  (ghi theo C15).
- **Engine đối chiếu**: `engine/src/sim.ts` (`runKind`/`runStartX/Y` `:349-351`,
  episode keys `:387-390`, `Flight.startTick` `:417`, `carrier` `:502`,
  `perceivedMate` `:605`, `advanceFlight` `:3883+`, `currentRun`/`issue()`
  `:942/:970`, các điểm cắt run `:858-859/:891-892/:924/:926-934/:2234`,
  `headingCurr = atan2` `:967`, `PITCH_LENGTH/WIDTH` `:165-166`,
  `anchorFor` `:230`), `engine/src/offball.ts` (`RUN_CAP_M1_M`/`RUN_CAP_M2_M`
  `:14-15`), `SHAPE-LINES-4-2-1-3.md` §1.2 (mirror đối xứng).

## Chi tiết sửa

| Finding | Nguyên nhân gốc | Cách sửa | File đã đổi | Verify (lệnh / bằng chứng) | Trạng thái |
|---------|----------------|----------|-------------|-----------------------------|------------|
| R3-01 (minor) | Luật matching run còn 3 lỗ: (a) "6 tick đầu" là số bịa đội lốt nhịp stagger — nhịp stagger không liên quan tới việc đo hướng chạy ban đầu; (b) quy ước bearing không định nghĩa 0° là hướng nào, quay chiều nào; (c) "log run của engine" không tồn tại — engine không có log run nào có tick | **(a) Bỏ cửa sổ 6 tick, thay bằng hướng ròng của cả run:** hướng thực tế = vector dịch chuyển ròng từ vị trí phát run (`runStartX/Y`, `sim.ts:349`) tới vị trí runner tại tick run kết thúc (`runKind` → null) — cửa sổ đo chính là run đó đã kéo dài bao lâu (cap 10 m M1 / 3 m M2, `offball.ts:14-15`, hoặc bị cắt sớm do đổi possession/carrier, rớt khỏi store, m2-block — `sim.ts:858-859, 891-892, 926-934`), không phải cửa sổ tick bịa sẵn. Dùng hướng ròng thay vì hướng phát (`runDirX/Y`) vì prediction đoán nơi runner thực sự đi tới. Run bị cắt ngay (dịch chuyển ròng < D_MIN của B-18, tái dùng) thì không tính là sự kiện — chờ run tiếp theo trong chân trời. Run bắt đầu trong chân trời nhưng chưa kết thúc khi trận hết → `correct: null`, loại khỏi mẫu hit rate. **(b) Quy ước bearing đầy đủ:** home frame (đội khách mirror qua `anchorFor`, `sim.ts:230`); 0° = +x (hướng tấn công); góc tăng ngược chiều kim đồng hồ về phía +y, `bearing = atan2(dy, dx)` theo độ, chuẩn hóa [0, 360) — cùng quy ước với `headingCurr` của engine (`sim.ts:967`); lệch bearing = hiệu vòng tròn nhỏ nhất trong [0, 180]. **(c) Log run là instrumentation mới của T2, spec chính xác trong design:** field `runLog` (player, runKind, startTick, startX/Y, endTick, endX/Y, endReason ∈ cap / possession / carrier / store-drop / m2-block / anticipation-entry / became-carrier / open); ghi tại closure `issue()` trong `currentRun` (`sim.ts:942`, gán `runKind` tại `:970`); đóng entry tại mỗi chỗ gán `runKind = null` (`:858-859, :891-892, :924, :926-934, :2234`); tối đa 1 entry mở mỗi cầu thủ; `eventTick` = `startTick` trong log này | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"run"` | `grep -c "6 tick đầu"` → 0; đọc §6.1 sau sửa — đủ quy ước bearing + hướng ròng + spec log run; đối chiếu `sim.ts:942/:970` (issue + gán runKind), `:349-351` (runStartX/Y, runKind), `:387-390` (episode keys không tick), `:417` (startTick là của Flight), `:967` (atan2 heading) | đã sửa |
| R3-02 (minor) | Luật matching ball: "cú kick tiếp theo của carrier" không nói carrier nào; mất bóng giữa chừng thì cú kick tiếp theo (vd phá bóng của đối thủ) có tính là sự kiện không; "điểm bóng dừng" không định nghĩa | **Carrier = cầu thủ đang giữ bóng (`Sim.carrier`, `sim.ts:502`) tại `predictedAtTick`;** prediction kind `"ball"` chỉ được ghi khi carrier ≠ null (bóng đang bay / lỏng / restart thì không ghi). Sự kiện = cú kick tiếp theo CỦA ĐÚNG CARRIER ĐÓ (pass/shot/clearance). **Mất bóng giữa chừng:** carrier mất quyền giữ bóng trước khi kick → prediction quyết SAI ngay tại tick mất bóng (`correct: false`, `eventTick: null`, ghi tick mất bóng vào trace); cú kick của người khác KHÔNG phải sự kiện. **"Điểm bóng tới thực tế" định nghĩa một luật bao hết:** (a) có receiver nhận → vị trí receiver tại tick nhận; (b) không ai nhận → vị trí bóng (`ballX`, `ballY`) tại tick flight kết thúc (`flight` → null, `advanceFlight` `sim.ts:3883+`) — ra ngoài = điểm bóng bị clamp trên biên (điểm cắt biên); GK bắt gọn = vị trí GK tại tick bắt; vào lưới = điểm cắt vạch cầu môn; bóng lỏng = vị trí bóng dừng tại tick flight kết thúc. Không còn "điểm bóng dừng" mơ hồ (chỉ còn 1 hit là câu ghi chú bản cũ trong chính đoạn đã sửa) | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"ball"` | `grep -n "điểm bóng dừng"` → chỉ 1 hit là câu ghi chú bản cũ trong đoạn đã sửa; đọc §6.1 sau sửa — đủ carrier + mất bóng + định nghĩa điểm tới 2 nhánh; đối chiếu `sim.ts:502` (carrier), `:3883+` (advanceFlight: out → clamp biên + flight=null; receiver/goal/GK theo cùng hàm) | đã sửa |
| R3-03 (minor) | Hệ số chia đôi `\|e_ℓ\|/2` là gain đã chọn (0,5), không phải luật suy ra từ đối xứng như design viết — ba tiền đề đối xứng đều sai theo chính cơ chế (stagger khác lượt, state cũ tới 6 tick, target chỉ là offset bị cap chặn); không có BLANK riêng, không có kiểm chứng ở T3, không có hành vi khi một đầu mút BLANK | **(1) Gain thành BLANK mới B-21 (`g_pull`, không thứ nguyên):** công thức thành `c_ℓ = −sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ` (§6.2 + §4.4 bước 6); lý do đối xứng cũ rút lại có ghi rõ vì sao sai; giá trị 0,5 ở bản cũ ghi là giả thuyết chưa đo, đã rút lại — không còn số nào trong công thức. Kế hoạch đo B-21 (§7.1): thực nghiệm A/B của T2 — chạy A/B với các gain ứng viên, chọn gain làm sai số còn lại D9 nhỏ nhất mà tỉ lệ line có \|e\| tăng không tăng. **(2) Kiểm chứng ở T3 — chẩn đoán mới D9 (§5.7):** với mỗi line đã nhận lực kéo, đo \|e_ℓ\| tại chu kỳ tiếp theo (6 tick sau): (a) \|e\| trung bình còn lại; (b) tỉ lệ line có \|e\| TĂNG (dấu hiệu gain quá lớn / dao động); (c) số line không được kéo do BLANK — bucket riêng. **(3) Một đầu mút BLANK → không kéo:** line ở GIỮ-theo-prior nên `c_ℓ = 0` cho CẢ HAI đầu mút trong chu kỳ đó; phần lệch còn lại không được kéo, ghi vào trace kèm cờ blank, đếm riêng ở D9 — ghi ở §2 (luật BLANK), §4.4 bước 6, §6.2 | `DESIGN-LINE-HOLD-4231.md` §2, §4.4 bước 6, §5.7 (D9), §6.2, §7.1 (B-21) | `grep -c "\|e_ℓ\| / 2"` → 0; `grep -c "một nửa phần lệch"` → 0; `grep -c "g_pull"` → 2 (§6.2 công thức + B-21); `grep -n "D9"` → §5.7 + §6.4 mục 6 (D1–D9) | đã sửa |
| R3-04 (minor) | Đường hình học động còn 3 điểm chưa chặt: (a) `triOtherEdgesActive` không quy định tính lúc nào (chu kỳ trước hay trong cùng chu kỳ — đáp án phụ thuộc thứ tự duyệt); (b) recorder chỉ ghi diện tích, không ghi cờ — verdict NGẮT-đứt không tái suy ra được từ trace; (c) vị trí đỉnh thứ ba chưa định nghĩa (trung bình 2 chiều hay một chiều) | **(a) Cờ lấy từ chu kỳ trước:** `lineHoldTick` đọc `triOtherEdgesActive` từ trạng thái đã lưu của chu kỳ trước (`lineHold.byLine`, 6 tick tuổi), KHÔNG tính trong cùng chu kỳ — đáp án không còn phụ thuộc thứ tự duyệt line; giá phải trả là cờ cũ đúng một chu kỳ, cùng bound cũ ≤ 6 tick đã chốt (N-09). Ghi ở §4.4 bước 3, §6.1 `lineState` + `LineHoldInput.geom`. **(b) Recorder ghi cờ:** §4.4 bước 5 + §6.1 `LineTraceRecorder` nay ghi `otherEdgesActive` của từng tam giác tại tick transition — verdict tái suy ra được từ trace: tam giác đang hoạt động ⟺ diện tích > B-17 VÀ cờ đúng. **(c) Đỉnh thứ ba = trung bình 2 chiều:** vị trí C = trung bình của C-theo-`perceivedMate(A, C)` và C-theo-`perceivedMate(B, C)`; một chiều BLANK → dùng chiều còn lại + cờ blank; cả hai BLANK → role prior (adjusted anchor) của C + cờ blank (§4.4 bước 3) | `DESIGN-LINE-HOLD-4231.md` §4.4 bước 3/5, §6.1 (`lineState`, `geom`, `LineTraceRecorder`) | `grep -c "otherEdgesActive"` → 5 (§4.4 bước 3/5, §6.1 lineState/geom/recorder); đọc §4.4 bước 3 sau sửa — đủ nguồn cờ + quy tắc đỉnh thứ ba + thứ tự tam giác §1.3/§1.4 | đã sửa |
| R3-05 (minor) | Phạm vi luật hình học động cho line phase/mirror không quy định: `lineState()` nhận `triAreas` "theo §1.3" trong khi tam giác line phase ở §1.4; không rõ line phase KÍCH HOẠT mà tam giác suy biến thì bị ghi đè NGẮT-đứt hay được miễn; §4.1 viết NGẮT-đứt chỉ cho line thường trực | **Chọn: line phase/mirror được MIỄN khỏi luật hình học khi đang KÍCH HOẠT** — KÍCH HOẠT ghi một sự thật theo phase (pivot đã lùi), không phải khẳng định về tam giác chuyền; ghi đè thành NGẮT-đứt sẽ xóa tín hiệu kích hoạt và đếm trùng một lỗi hình học vào line chỉ tồn tại theo phase. Diện tích tam giác của line phase đang KÍCH HOẠT vẫn ghi vào trace và báo cáo như cảnh báo hình học ở P4 (chẩn đoán, không đếm vào triangle-break); khi không kích hoạt thì line là NGẮT-phase, hình học không còn ý nghĩa. **Phạm vi gọi:** `lineState()` ĐƯỢC gọi cho cả 25 line — line thường trực với `triAreas` theo §1.3, line phase/mirror với `triAreas` theo §1.4; tam giác mirror liệt kê tường minh ở §1.4 (GK—RDM: [GK—RDM—RCB]; RDM—LCB: [RDM—LCB—RCB, RDM—LCB—LDM] — đối xứng gương của GK—LDM / LDM—RCB, kiểm bằng neighbour chung). **§4.1 khớp §6.1:** hàng NGẮT + đoạn định nghĩa triangle-break nay ghi rõ NGẮT-đứt chỉ áp cho line thường trực; §6.1 luật (c) ghi rõ miễn cho line phase/mirror đang KÍCH HOẠT | `DESIGN-LINE-HOLD-4231.md` §1.4, §4.1, §4.4 bước 3, §6.1 (`lineState`) | Đọc §1.4 sau sửa — đủ tam giác mirror; đọc §4.1 + §6.1 luật (c) — miễn KÍCH HOẠT ở cả hai chỗ, khớp nhau; kiểm neighbour chung: GK chỉ nối LCB/RCB, RDM nối RCB/RB/LDM/CAM/RW → GK—RDM chỉ chung RCB; LCB nối GK/LB/RCB/LDM → RDM—LCB chung RCB + LDM | đã sửa |
| R3-06 (minor) | Ràng buộc kênh cho `REST_POS` không kiểm được như design khẳng định: kênh T/TG/G/PG/P chỉ có tên ở §2, không có biên mét nào — câu "ràng buộc kiểm được, không phải số bịa" là sai | **Chọn: cho kênh biên mét dưới dạng BLANK mới B-22 (không rút claim thành định tính):** 4 mốc y (m, home frame, trên trục rộng 68 m — `PITCH_WIDTH`, `sim.ts:166`) chia 5 kênh; kế hoạch đo: phân phối vị trí y của từng slot theo phase, đặt mốc tại khoảng trống giữa các cụm kênh; biên không phụ thuộc phase. **Câu cũ sửa lại đúng sự thật:** ràng buộc kênh của `REST_POS` chỉ kiểm được bằng mét SAU KHI B-22 đo xong; cho tới lúc đó kiểm kênh là kiểm định tính theo nhãn §3 (§6.1 `REST_POS` + §2 kênh). Không bịa biên số nào | `DESIGN-LINE-HOLD-4231.md` §2, §6.1 (`REST_POS`), §7.1 (B-22) | `grep -c "B-22"` → có mặt §2/§6.1/§7.1; đọc §6.1 sau sửa — câu "kiểm được" nay có điều kiện "sau khi B-22 đo xong"; đối chiếu `sim.ts:166` (`PITCH_WIDTH = 68`) | đã sửa |
| R3-07 (minor) | Quy tắc nhất quán B-01↔B-19 sai về mặt thống kê: trung vị của khoảng cách ≠ khoảng cách của các trung vị — hai phép đo độc lập đúng phương pháp vẫn lệch nhau hợp lệ; quy tắc cũ gắn cờ "một trong hai phép đo sai" cho hầu hết mọi phép đo đúng, không có dung sai | **Chọn: cho quy tắc một băng lệch cho phép (BLANK mới B-23) + bỏ kết luận "lệch thì đo sai":** \|L0 − khoảng cách giữa hai ô `REST_POS`\| ≤ B-23 → nhất quán (khác biệt thống kê hợp lệ); lệch ngoài băng → ghi vào báo cáo T3 để rà soát lại phương pháp đo của cả hai bảng (cửa sổ phase, mẫu, ngoại lệ) — KHÔNG tự kết luận một phép đo sai, không tự hiệu chỉnh. B-01 (trung vị độ dài) và B-19 (vị trí trung vị) giữ nguyên định nghĩa — không đổi cả hai sang cùng một thống kê, vì băng B-23 đã xử đúng bản chất sai lệch. Kế hoạch đo B-23 (§7.1): tính cả hai thống kê trên cùng một mẫu tracking; băng = độ trải quan sát được (thủ tục đo, không phải số đặt trước) | `DESIGN-LINE-HOLD-4231.md` §6.1 (`REST_POS`), §7.1 (B-01, B-19, B-23) | `grep -n "một trong hai phép"` → 2 hit, cả hai đều là câu phủ định
  (quy tắc §6.1: "KHÔNG tự kết luận…"; hàng B-23: "không kết luận…") —
  không còn chỗ nào khẳng định "lệch thì đo sai" | đã sửa |
| R3-08 (minor) | Cửa sổ đánh giá P1 để T3 tự chốt nên D_MIN không xác định được xuyên suốt các lần đo; claim "hai người đo cùng một trace sẽ cho cùng một nhãn khi B-18 được đo xong" là SAI trừ khi cửa sổ cũng cố định | **Chốt cửa sổ trong design (không để thành BLANK, không để T3 tự chốt): một lượt microDecide của cầu thủ — 6 tick, từ lượt stagger này tới lượt stagger tiếp theo của chính cầu thủ đó.** D_MIN nay là độ dịch chuyển trong cửa sổ 6 tick đó; v_act/v_exp cùng cửa sổ. Claim hai measurer cùng nhãn nay đứng (không còn bậc tự do nào ngoài chính ba ngưỡng B-18) — ghi rõ lý do trong §2A.1. B-18 (§7.1) cập nhật định nghĩa D_MIN theo cửa sổ đã chốt + ghi D_MIN tái dùng làm ngưỡng "run có hướng đo được" ở §6.1 kind `"run"` (R3-01) | `DESIGN-LINE-HOLD-4231.md` §2A.1, §7.1 (B-18) | `grep -c "T3 chốt cửa sổ"` → 0; đọc §2A.1 sau sửa — cửa sổ = một lượt microDecide 6 tick, không còn phương án "một đoạn phase" | đã sửa |
| R3-09 (minor) | Tiêu chí bao phủ §6.4 mục 4 không ghi chiều "mỗi đội": "11 slot × mọi phase" đọc theo nghĩa đen thì báo cáo chỉ nêu đội nhà, bỏ hẳn đội khách, vẫn thỏa chữ | Thêm "CHO MỖI ĐỘI" vào §6.4 mục 4: **11 slot × mọi phase đã xuất hiện, CHO MỖI ĐỘI — tổng cộng 22 slot (11 nhà + 11 khách)** — phase là cặp bất đối xứng, mỗi đội có 11 slot và tập phase riêng (§2) | `DESIGN-LINE-HOLD-4231.md` §6.4 mục 4 | `grep -c "CHO MỖI ĐỘI"` → 1 (§6.4 mục 4) | đã sửa |
| R3-10 (minor) | LAP-10X lặp lại đúng mẫu tự tuyên bố "0 finding mở" mà chính file đó đã ghi là sai ở vòng trước: vòng 14–16 + chốt sau fix round 2 tuyên bố "0 finding mở từ audit vòng 2" TRƯỚC khi QC vòng 3 chạy | **Ghi errata có ngày, không sửa nội dung cũ** — thêm "GHI CHÚ SỬA VÒNG 14–16" (13/11/2026) vào `LAP-10X-DESIGN.md`, cùng mẫu như "GHI CHÚ SỬA VÒNG 13": claim vòng 14–16 "0 finding mở từ audit vòng 2" là SAI theo audit vòng 3 (11 minor R3-01..R3-11 tồn tại trong file sau fix round 2); bài học lặp lại: chỉ QC độc lập tuyên bố findings đã đóng. Dòng "Còn lại" của vòng 16 và chốt sau fix round 2 giữ nguyên văn, không sửa lặng. Chốt mới sau fix round 3 KHÔNG ghi "0 finding mở từ audit vòng 3" — chỉ ghi "11 minor đã sửa trong fix round 3, vòng 17–19 — CHỜ QC độc lập vòng 4 verify" | `LAP-10X-DESIGN.md` (errata + vòng 17–19 + chốt mới) | Đọc LAP sau sửa — errata có mặt, nội dung cũ không đổi (chỉ thêm mới ở
  cuối file + 1 block errata mới); `grep -n "0 finding mở từ audit vòng 3"`
  → 2 hit, cả hai đều là nhắc phủ định/meta (dòng verify ở vòng 19 + câu
  "KHÔNG ghi claim…" ở chốt mới) — không có chỗ nào tuyên bố findings đã
  đóng | đã sửa |
| R3-11 (minor) | Công thức lực kéo lấy `REST_POS` làm cơ số nên không xác định ở v1 (toàn `null`): chữ nói "anchor đã biến dạng + lực kéo", công thức viết `REST_POS + Σc_ℓ` — implementer đọc công thức theo nghĩa đen gặp null | **Chốt một dạng duy nhất: mục tiêu cuối = `adjustedAnchor(p) + Σ_ℓ c_ℓ`** (§6.2 hàng `intentTarget` + §4.4 bước 6): ở v1 `adjustedAnchor(p)` = anchor (offset = 0 khi B-19 còn `null` — đã định nghĩa ở hàng `adjustedAnchor` từ fix round 2); khi B-19 đo xong thì bằng `REST_POS[slot(p)][phase]`. Câu chữ "anchor đã biến dạng" sửa thành `adjustedAnchor(p)` kèm giải thích v1 = anchor — chữ và công thức nay cùng một cơ số, tính được ở mọi trạng thái BLANK. Không chọn phương án "lực kéo inactive tới khi B-19 đo xong" — fallback đã định nghĩa đầy đủ nên cơ chế giữ nguyên hoạt động ở v1 (với mốc tạm đầu phase cho L0 như §6.1) | `DESIGN-LINE-HOLD-4231.md` §4.4 bước 6, §6.2 | `grep -c "REST_POS\[slot(p)\]\[phase\] + "` → 0; `grep -c "adjustedAnchor(p) + Σ"` → 1 (§6.2) + §4.4 bước 6 viết cùng cơ số bằng lời; đọc cả hai chỗ sau sửa — cùng công thức, không còn mâu thuẫn chữ/công thức | đã sửa |

## Kiểm hồi quy (không mở lại finding vòng 1–2)

- **Triangle:** Python parse lại bảng diện tích §1.3 sau sửa → 5 hàng hiển thị
  (bố cục 2 cột) = 10 tam giác duy nhất, diện tích khớp tính toán từ anchor
  thật từng số (GK—LCB—RCB 152, LB—LCB—LDM 116, RCB—RDM—RB 228,
  CAM—LW—ST 165, CAM—ST—RW 165, LDM—CAM—LW 297, RDM—CAM—RW 143,
  LDM—LW—LB 467, RDM—RW—RB 453, LDM—RDM—CAM 0). Không vỡ.
- **Ma trận §3.8:** parse lại → 25 hàng dữ liệu, không đổi (rework không chạm
  §3.8). Không vỡ.
- **BLANK discipline:** B-01..B-23 đủ mặt trong §7.1 (B-21/B-22/B-23 mới, có
  nguồn đo + kế hoạch đo). Quét số mới trong phần rework: 0 số đo bịa thêm —
  các số mới đều là (a) số đã có trong engine (`PITCH_WIDTH` 68, cap run
  10 m / 3 m, stagger 6 tick, `atan2`), (b) quy ước định nghĩa (0° = +x,
  [0, 360), hiệu vòng tròn [0, 180]), (c) BLANK mới B-21..B-23. Số "6 tick"
  trong cửa sổ P1 (R3-08) là nhịp stagger đã có trong engine, nay được chốt
  làm cửa sổ đánh giá — không phải ngưỡng đo mới; số "6 tick đầu" trong luật
  matching run đã xóa (grep → 0).
- **Trích dẫn code mới:** re-verify bằng đọc trực tiếp — `runKind`/`runStartX/Y`
  `sim.ts:349-351`, episode keys `:387-390`, `Flight.startTick` `:417`,
  `carrier` `:502`, `issue()` `:942` + gán `runKind` `:970`, các điểm cắt run
  `:858-859/:891-892/:924/:926-934/:2234`, `headingCurr = atan2` `:967`,
  `PITCH_LENGTH/WIDTH` `:165-166`, `anchorFor` `:230`, `advanceFlight`
  `:3883+`, `RUN_CAP_M1_M/M2_M` `offball.ts:14-15`.
- **Các finding vòng 1–2 đã đóng (F-02 phần còn lại + N-01..N-11):** không
  section nào của chúng bị sửa ngược — đường hình học động N-01 giữ nguyên,
  chỉ chặt thêm nguồn cờ + đỉnh thứ ba + phạm vi phase line; luật phân loại
  P1 N-02 giữ nguyên, chỉ chốt cửa sổ; công thức offset/lực kéo N-10 giữ
  nguyên, chỉ đổi gain thành BLANK + cơ số thành `adjustedAnchor(p)`.

## Chưa sửa được
- **Không có finding R3 nào chưa sửa.** 11/11 minor R3-01..R3-11 đã sửa trong
  fix round 3.
- **Còn mở ngoài phạm vi fix round (không phải finding vòng 3): F-02 (phần
  gốc — defect hình học ở anchor nghỉ):** tam giác duy nhất của LDM—RDM
  (LDM—RDM—CAM) vẫn suy biến diện tích 0 ở trạng thái nghỉ — việc loại bỏ
  hẳn defect (thêm line / đổi anchor pivot) vẫn thuộc tactics chat / Danny,
  không phải của design này (đã ghi từ fixReport_1/2 + audit vòng 3 §D).
  Defect nay ĐẾM ĐƯỢC động vào P4 (N-01) và verdict NGẮT-đứt tái suy ra
  được từ trace (R3-04b).

## Đề nghị cho audit_4
- Verify từng fix trên file sửa, finding by finding (R3-01..R3-11), theo cùng
  phương pháp audit vòng 3: grep các chuỗi đã xóa ("6 tick đầu",
  "|e_ℓ| / 2", "một nửa phần lệch", "T3 chốt cửa sổ",
  "REST_POS[slot(p)][phase] + ") → 0 hit ngoài ghi chú bản cũ; grep các
  chuỗi mới (`g_pull`, B-21/B-22/B-23, `runLog`, `CHO MỖI ĐỘI`,
  `adjustedAnchor(p) + Σ`) → có mặt đúng chỗ.
- Verify R3-01(c): spec log run có đủ field + đúng điểm ghi/đóng trong
  `sim.ts` không (`issue()` `:942/:970`, các điểm cắt run); verify R3-02:
  định nghĩa điểm tới có bao hết 4 trường hợp kết thúc flight không;
  verify R3-05: tam giác mirror có đúng neighbour chung không; verify
  R3-07: quy tắc mới còn kết luận "đo sai" ở đâu không.
- Kiểm hồi quy: ma trận 25 hàng, bảng diện tích 10 tam giác duy nhất,
  BLANK B-01..B-23 đủ mặt trong §7.1, `defPhaseClock` 8 occurrence,
  `anticipationContext` `:1781`.
- Coi chừng: R3-01(a) chọn hướng ròng cả run thay vì cửa sổ đầu run — kiểm
  xem lựa chọn này có làm mất ý "hướng chạy ban đầu" mà prediction P-c
  cần không (design lập luận: prediction đoán nơi runner thực sự đi tới,
  hướng phát có thể bị cắt/phản xạ giữa run); R3-05 chọn MIỄN line phase
  KÍCH HOẠT khỏi luật hình học — kiểm xem miễn này có giấu lỗi hình học
  nào không (diện tích vẫn ghi trace + báo cáo cảnh báo ở P4, không đếm
  vào triangle-break — đó là lựa chọn có chủ ý, audit vòng 4 xác nhận
  hay bác); R3-08 chốt cửa sổ P1 = một lượt microDecide 6 tick — kiểm
  D_MIN đo trong cửa sổ này có thực tế cho cầu thủ đứng yên không.
- LAP-10X: verify errata vòng 14–16 có mặt và nội dung cũ không bị sửa
  lặng; verify chốt sau fix round 3 KHÔNG chứa claim "0 finding mở từ
  audit vòng 3".

## Follow-up cho coordinator (KHÔNG thuộc fix round — parent/coordinator sở hữu)
- **CYCLE-README.md — T1/T3 row** vẫn chưa đồng bộ REQ-LH-06/07 (đã nêu ở
  fixReport_1/2 + audit vòng 3 §D; designer không tự sửa — đúng thẩm quyền).
- **F-02 (phần gốc)** vẫn mở theo thẩm quyền tactics/Danny (xem "Chưa sửa
  được").
