# L4 — Triển khai off-ball phương án A (Phần 1 + Phần 2, Phần 3 hoãn)

- Ngày: 2026-11-04. Thiết kế: `../cycle-offball-runs-2026-11-03/design-offball-runs-AMEND-A-DRAFT.md` (re-QC PASS vòng 2, xem `../cycle-offball-runs-2026-11-03/qc-amend-A-2.md`).
- Engine trước triển khai: pre-implement (post-R8), suite 101/101. Sau triển khai: suite 105/107 (2 fail là d3-gk — xem dưới).
- Trạng thái: **CỔNG 1 KHÔNG XANH + CỔNG 2 KHÔNG ĐẠT → DỪNG, KHÔNG CHẠY ĐO 10 SEED** (theo luật dừng của nhiệm vụ). Engine hiện vẫn ở trạng thái L4 (chưa revert) — revert = cp 4 file trong `backups/` về `engine/` (xem dưới); quyết revert thuộc ba.

## File đã đổi + backup

Backups md5-verified (trước mọi edit, cp riêng rồi xác nhận, không song song với edit):
- `backups/sim.ts.pre-l4` (= engine pre-L4, md5 46e3a691595a02ce96bb25030e4520fd)
- `backups/pass.ts.pre-l4` (md5 f99c3626a479cb2827286f9f6c0f4836)
- `backups/offball.ts.pre-l4`, `backups/offball-runs.test.ts.pre-l4`
- `backups/pass.test.ts.pre-l4-reconstructed`, `backups/restarts.test.ts.pre-l4-reconstructed` — KHÔI PHỤC (không phải backup md5): hai file test này con sửa mà chưa cp trước (sót quy trình, ghi nhận); bản khôi phục dựng bằng cách đảo ngược đúng 2 edit, diff đối chiếu chỉ ra đúng 2 chỗ sửa, không khác gì thêm.

Thay đổi code:
- `engine/src/offball.ts`: thêm `attackRunGate()` (pure) + type `AttackGate`/`AttackGateBranch` — gate §1.2 (goalward capped tại line / lateral tại line / retreat về line, cap min(10, d)).
- `engine/src/sim.ts`: import offball helpers; SimPlayer thêm run fields; 2 lần tạo player thêm run fields; `currentRun()` (khung v1b + nhánh M1 Attack qua gate, sprint chỉ khi goalward + lane trống + pace ≥14); assignEffort fallthrough M4 (v1b, giữ dòng anchor); `anticipation` field; movement loop (carrier clear runKind; GK/back line giữ point path; M1 players dùng currentRun); decide() scored + anticipation store (v1b).
- `engine/src/pass.ts`: `computeLeadPoint()` boundary-aware — vận tốc dự đoán taper về 0 tại điểm cắt biên ĐẦU TIÊN (earliest-edge full stop), rồi mới nhân travelTime; travelTime không đổi; không clamp output sau đó.
- `engine/test/offball-runs.test.ts`: +6 test mới (gate 2, lead 4); sửa comment smoke test (tái triển khai L4).
- `engine/test/pass.test.ts`: test lead cũ (Slice-2, assert lead ngoài sân) THAY bằng test mới theo §2.2 (lead dừng tại biên) — thay đổi ngữ nghĩa có chủ đích theo thiết kế, không phải nới test.
- `engine/test/restarts.test.ts`: thêm boundary guard (bỏ qua throw-in trong 600 tick cuối trận — xem dưới).
- Nháp: 3 nit re-QC (ref 1813–1822; "mỗi lần issue lại, re-check goalward"; "(các seed: 412/380/340)").

## Lệch khỏi nháp (ghi rõ)

1. **§2.2 đọc "dọc theo từng trục" thành earliest-edge full stop.** Nháp viết "vận tốc sau điểm cắt biên = 0" rồi "predicted position = min(theo quỹ đạo, biên sân) dọc theo từng trục" — hai cách đọc khác nhau với quỹ đạo chéo (per-axis clamp cho receiver trượt dọc biên; full stop dừng hẳn tại biên đầu tiên). Con chọn full stop: đúng câu chính ("vận tốc sau điểm cắt = 0"), đơn giản hơn, không bịa thêm hành vi trượt dọc biên. Unit test diagonal khóa ngữ nghĩa này (lead (108, 68) cho run chéo về góc).
2. **Reflection corner (ghi nhận, không sửa):** `issue()` vẫn áp `reflectAtEdge` sau gate như L3 — runner trong 2m của đường biên dọc mà hướng bị lật có thể chạy ngược gate (retreat gần vạch nhà mình lật thành goalward). Hiếm (cần runner vừa qua line vừa sát biên dọc), ngoài phạm vi nháp, không sửa trong vòng này.
3. **M1 Progress KHÔNG gate** — đúng phạm vi nháp (chỉ Attack) và đúng cảnh báo của re-QC: Progress là nghi phạm số 1 cho việt vị dư (xem chẩn đoán dưới).
4. **Lỗi tự sửa trong lúc triển khai:** lần chạy suite đầu trượt do con xóa mất dòng `const [ax, ay] = adjustedAnchor(p)` khi thay fallthrough M4 (khác khung v1b — v1b giữ dòng anchor). Đã sửa lại ngay, suite sau đó chạy đủ.

## Cổng 1 — Suite: 105/107, KHÔNG XANH

- 101 cũ + 6 mới = 107. Pass 105, fail 2 — cả hai đều là d3-gk, đúng chữ ký L3 (toGK = 0):
  - `no toGK attempt from the final third`: fail ở assert "expected some toGK attempts to remain" — ban final-third vẫn giữ (fromFinal = 0), cái chết là toGK tổng = 0.
  - `short own-third GK recycle survives`: ownSucc = 0 (cần ≥ 1).
- Nguyên nhân: Phần 3 (lever GK recycle) ĐÃ HOÃN theo quyết — toGK chết từ L3 vẫn chết. Đây không phải bug mới; nhưng cổng 1 yêu cầu xanh nên cổng 1 TRƯỢT. Con KHÔNG nới 2 test này (nới = gian lận cổng: test assert hành vi thật).
- Test throw-in delivery (restarts): trượt 1 lần do throw-in ở tick 53985 (seed 1, chỉ còn 15 tick trước khi trận 1800s kết thúc ở 54000) — cửa sổ quan sát 600 tick bị cắt cụt, không phải cơ chế delivery hỏng (chẩn đoán bằng script quét: đây là throw-in DUY NHẤT trong vùng cuối trận ở cả 4 seed; mọi throw-in khác đều delivery đúng). Đã sửa test bằng boundary guard (bỏ qua throw-in trong 600 tick cuối trận) kèm comment giải thích — sửa test ở chỗ test tự sai (cửa sổ vượt quá dữ liệu), không nới assert cơ chế.

## Cổng 2 — A/B 3 seed (42,1,2): KHÔNG ĐẠT (dừng trước cổng 3)

Script: `measure-l4-ab.ts` (log `measure-l4-ab.log`); baseline pre-implement chạy LẠI bằng cùng script trên code pre-L4 (`pre-check/`, log `measure-pre-ab.log`) — số khớp đúng baseline L3.

| Metric (42 / 1 / 2) | Pre-implement | Post-L4 | Nhận xét |
|---|---|---|---|
| toGK attempts | 1 / 1 / 2 | 0 / 0 / 0 | Chết (Phần 3 hoãn — đã biết) |
| own-third recycle thành công | 1 / 1 / 2 | 0 / 0 / 0 | Chết (Phần 3 hoãn — đã biết) |
| fromFinal toGK | 0 / 0 / 0 | 0 / 0 / 0 | Ban final-third giữ ✓ |
| lead-out-of-pitch pass_failed | 0 / 0 / 0 (pre, không run) — L3: 56 / 65 / 59 | 0 / 0 / 0 | **Part 2 ĐÚNG: taper xóa sạch lead ngoài sân** ✓ |
| throw-in | 12 / 4 / 5 | 73 / 60 / 49 | **Guard [4, 12] VỠ — tăng 6–15×** ✗ |
| passes (thành công) | 830 / 867 / 814 | 631 / 655 / 645 | Giảm ~21–24% |
| pass_failed | 268 / 226 / 234 | 295 / 307 / 264 | Tăng tuyệt đối dù ít lần thử hơn |
| pass% | 0.756 / 0.793 / 0.777 | 0.681 / 0.681 / 0.710 | **−7.5 / −11.2 / −6.7pp — vi phạm §7 (≤2pp)** ✗ |
| offsides (cờ) | 7 / 4 / 5 | 39 / 41 / 34 | **Không về một chữ số; situations ≈ 156 / 164 / 136 (cờ ÷ 0.25), vẫn ~8× mức ≤18 cần cho cap 4.5** ✗ |
| goals (tham chiếu) | 0 / 2 / 2 | 5 / 2 / 3 | Seed 42 cao (nhiễu seed, không kết luận) |
| shots (tham chiếu) | 19 / 27 / 24 | 22 / 21 / 39 | Seed 2 cao (nhiễu seed) |
| lockedSave (tham chiếu) | 1.000 / 0.714 / 0.500 | 0.500 / 0.778 / 0.786 | Seed 42 thấp theo goals cao |

## Chẩn đoán (phân tích từ số đo, chưa đo trực tiếp cơ chế)

1. **Gate line có tác dụng nhưng không đủ:** situations từ ~377 (L3) về ~156 — giảm ~59% — nhưng vẫn gấp ~6× pre-implement (~28/16/20). Nghi phạm số 1 (đúng cảnh báo re-QC): M1 Progress KHÔNG gate — runner Progress gần line tiến ~7,07m attackX mỗi run và vượt line qua nhiều run liên tiếp. Nghi phạm số 2: continuation không re-gate (run cấp khi onside kết thúc sau line khi line tụt nhanh) + runner lateral tại line bị line tụt bỏ lại sau line giữa hai lần issue. Cần đo việt vị theo role của runner để xác nhận — chưa đo vòng này.
2. **Throw-in nổ ngược hướng guard:** guard §2.3 dự phòng over-correct (về ~0) và under-correct (vượt 12 = "fix chưa đủ"). Thực tế vượt 12 nhưng KHÔNG phải vì fix chưa đủ — đường lead-oob đã đóng (0 ca). Các exit phải đi qua đường khác (tackle deflect, notReached tại biên, tranh chấp ở biên). Giả thuyết: lead tại biên hết bị discount −0.15 → bóng dọc biên trở nên hấp dẫn hơn → nhiều pha chơi ở biên hơn → nhiều exit ở biên hơn. Cần đo throw-in theo exit path để xác nhận — chưa đo vòng này.
3. **Pass% rớt dù ít lần thử hơn:** fail share tăng 24,4%→31,9% / 20,7%→31,9% / 22,3%→29,0%. Receiver di chuyển có thể làm tăng control-lost (readiness phạt sprint) và interception — chưa phân rã fail mode vòng này.
4. **Kết hợp Part 1 + Part 2 nên không quy được lỗi:** đo A/B này đo cả hai phần cùng lúc; throw-in nổ không quy được cho Part 1 hay Part 2 riêng. Guard §2.3 yêu cầu đo CÔ LẬP fix lead — chưa làm (đo cô lập = chỉ taper, không run — cần vòng sau nếu ba muốn giữ Part 2).

## Quyết cần ba (con không tự quyết)

- **A. Revert L4 về pre-implement** (đúng luật vòng lặp: iteration falsified thì revert, không tích rác) — backups sẵn, 1 lệnh cp. Part 2 (taper) vẫn còn nguyên trong record + backup để áp lại sau.
- **B. Giữ code L4 để chẩn đoán tiếp** (đo việt vị theo role + throw-in theo exit path + đo cô lập Part 2) rồi mới quyết.
- **C. Mở rộng gate sang Progress** (vòng lặp mới, cần sửa nháp + re-QC lại — ngoài phạm vi vòng này).
