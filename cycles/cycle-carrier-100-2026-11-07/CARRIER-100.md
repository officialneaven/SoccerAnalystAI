# CARRIER-100 — 100 đầu mục bổ sung: chuyển động không bóng xung quanh carrier

- **Ngày:** 2026-11-07
- **Trạng thái:** ☐ Not done — draft v1.1 (fix vòng 1 ngày 2026-11-07 sau QC FAIL: B1 + N1–N8, đang chờ re-QC tập trung), PROVISIONAL, chưa qua LAP-10X, chưa được ba duyệt.
- **Lệnh gốc:** ba hỏi 2026-11-07 11:55 — "1 cầu thủ carrier di chuyển thì các cầu thủ tham gia phải di chuyển xung quanh như thế nào" — để đưa cho engine làm việc. Ý lớn đã chốt (trả lời ba 11:56): (1) SUPPORT — tam giác hỗ trợ; (2) DECOY — chạy kéo hậu vệ mở lane; (3) REST DEFENCE — 2–3 người giữ nhà; cộng (4) THIRD-MAN — người thứ ba chạy vào khoảng trống đường chuyền sắp mở; (5) TIMING — chạy đúng lúc carrier chạm bóng/chuyền.
- **Nguồn doctrine chính:** `modern-football/off-ball-movement-around-carrier-spec.md` (747 dòng, §0–§8 + Nguồn) — mọi item trích section của spec trước tiên. Spec là PROVISIONAL (single-source trừ khi ghi rõ có thêm nguồn) — xem §8 của spec.
- **Phạm vi:** CHỈ chuyển động quanh carrier (support / decoy / third-man / width / depth / rest-defence / timing + phía phòng ngự quanh carrier đối phương theo spec §4–§5). KHÔNG lan sang dứt điểm, thủ môn, set piece chi tiết, pose/animation, duty layer.

## Quy tắc đọc file này (tuân spec §7 — BLANK)

1. **KHÔNG bịa số:** không có cự ly mét, tốc độ m/s, ngưỡng trigger chính xác, số người tối thiểu cho từng cơ chế nào tự bịa trong file này — trừ **D5 = 3 CB** (số duy nhất có trong dossier, spec §3). Item nào cần số đó thì ghi **BLANK + ghi rõ cần đo gì**.
2. **Số đo thật được trích (không phải tham số chốt):** đứng yên engine 45,0% vs thật 7,5%; receiver đứng yên 59,4% vs 17,1% (sau L5c 24,6%); pressing 16,0 vs 17,8 lần/phút; jockey 41% episode, vận tốc đóng 0,16 m/s; pressDist thật 14,8% vs engine 38% (gấp 2,6 lần); shape giữ ngoài 25 m (mô tả, chưa phải ngưỡng chốt); peak 1380 RD-(a) ~3–4, RD-(b) ~2–3 (thời điểm presence, không phải thời điểm sút).
3. **T4/T5/T6 = 0 ca trong trận City–Liverpool (spec §3):** không có item nào yêu cầu engine sinh T4 (transition chase), T5 (coordinated press/clamp) hay T6 (press-out/swarm) làm hành vi mặc định. Chỉ có C-081 (ràng buộc 6) và C-099 (V11) đếm + ghi nhãn GIẢ ĐỊNH nếu engine sinh ra.
4. **§8 — 5 câu hỏi chuyển ba, KHÔNG tự quyết trong draft:** Q1 clip liên tục tìm trigger T1–T6? Q2 T5/T6 dạng giả định hay chờ ca dương? Q3 ngưỡng 5 m file 34 giữ hay đổi sang định tính? Q4 thứ tự ưu tiên §5.4 chốt hay đo trước? Q5 cửa sổ transition 5 s (file 61) hay 10 s (lỗ hổng 5)? Các item bị ảnh hưởng ghi "Qn MỞ" ở trường Nguồn.
5. **Thứ tự ưu tiên §5.4 là đề xuất chưa đo** (spec §7.5) — 7 item C-082–C-088 ghi rõ vậy, không chốt cứng.
6. **Mỗi item đủ 7 trường:** phase / vai trò / nhiệm vụ ☐ / conditions / tiêu chí thành công đo được / engine mapping / nguồn.
7. **Ký hiệu:** ☐ = chưa làm. [DECOY] = item có mục đích mồi nhử (decoy không phải mode riêng trong spec §5.2 — nó là MỤC ĐÍCH của HOLD_WIDTH-overlap, PIN và RUN_IN_BEHIND; xem ma trận). GIẢ ĐỊNH = hành vi simulation, không học từ trận thật (spec §3).

## Ma trận phân rã

Trục phân rã: **mode di chuyển (spec §5.2, 13 mode) × phase (spec §2, 7 phase)**, mỗi ô mode×phase = 2 item (item 1: nhiệm vụ chính; item 2: timing / đổi mode / tình huống thứ hai) — trừ DECOY (1 item/phase, vì decoy là mục đích, không phải mode) — cộng **Block D = dạng tính toán + nghiệm thu (spec §5–§6)**.

Phase dùng trong ma trận: BU = Build-up (§2.1, shape 3-2-5), PR = Progression (§2.2, shape 3-2-5), OA = Organised attack / final-third (§2.3, shape 2-2-6), AT = Attacking transition (§2.4, cửa sổ 5 s file 61 / 10 s lỗ hổng 5 — Q5 MỞ), DT = Defensive transition (§2.5, shape 2-3-5), OD = Organised defence (§2.6, shape 4-4-2). Set piece (§2.7) KHÔNG đưa vào ma trận: shape set piece chưa đưa vào hệ phase file 55, chỉ có 2 chuyển động thật (wall shuffle, GK shuffle) — không đủ nội dung để thành ô ma trận mà không độn số.

| Block | Mode (spec §5.2) | Phase áp dụng (theo §5.2 "Khi nào dùng" + §2) | Phép nhân | Số item |
|---|---|---|---|---|
| A | SUPPORT | BU, PR, OA, AT | 4 phase × 2 | 8 (C-001–C-008) |
| A | RUN_IN_BEHIND | PR, OA, AT | 3 phase × 2 | 6 (C-009–C-014) |
| A | THIRD_MAN | BU, PR, OA, AT | 4 phase × 2 | 8 (C-015–C-022) |
| A | HOLD_WIDTH | BU, PR, OA, AT | 4 phase × 2 | 8 (C-023–C-030) |
| A | PIN | OA | 1 phase × 2 | 2 (C-031–C-032) |
| A | LATE_RUN | OA | 1 phase × 2 | 2 (C-033–C-034) |
| A | RECYCLE | PR, OA | 2 phase × 2 | 4 (C-035–C-038) |
| A | DECOY (mục đích, không phải mode §5.2) | PR, OA, AT | 3 phase × 1 | 3 (C-039–C-041) |
| **A — Tổng** | | | | **41** |
| B | REST_DEFENCE | BU, PR, OA, AT, DT | 5 phase × 2 | 10 (C-042–C-051) |
| B | COVER | DT, OD | 2 phase × 2 | 4 (C-052–C-055) |
| **B — Tổng** | | | | **14** |
| C | JOCKEY | DT, OD | 2 phase × 2 | 4 (C-056–C-059) |
| C | BACK_PRESSURE | DT, OD | 2 phase × 2 | 4 (C-060–C-063) |
| C | CONTAIN | DT, OD | 2 phase × 2 | 4 (C-064–C-067) |
| C | TRACK_BACK | DT | 1 phase × 2 | 2 (C-068–C-069) |
| **C — Tổng** | | | | **14** |
| D | Target mỗi tick (§5.1: 8 input → 6 item, gộp carrier+bóng và đối phương+đồng đội) | mọi phase | 6 | 6 (C-070–C-075) |
| D | Ràng buộc (§5.3: 6 constraints) | mọi mode | 6 | 6 (C-076–C-081) |
| D | Thứ tự ưu tiên (§5.4: 7 tầng — đề xuất chưa đo) | mọi mode | 7 | 7 (C-082–C-088) |
| D | Nghiệm thu (§6: V1–V12) | đo trên fixture | 12 | 12 (C-089–C-100) |
| **D — Tổng** | | | | **31** |
| **TỔNG** | | | **41 + 14 + 14 + 31** | **100** |

> Ghi chú ma trận: RECYCLE→PR và CONTAIN→DT là mở rộng ngoài dòng "Khi nào dùng" của §5.2 (lấy từ logic mode, chưa có pattern §2 trực tiếp đỡ) — ghi rõ để vòng sau khỏi tưởng là trích nguyên văn spec.

**Hai trục xuyên suốt (không phải mode riêng, có mặt trong mọi item):**
- **TIMING:** mọi item ghi trigger thời gian trong Conditions (chạy khi nào, dừng/đổi khi nào) + giới hạn thời gian trong tiêu chí thành công. Sớm thì việt vị/bị kèm, muộn thì lane đóng (ý lớn của ba, điểm 5).
- **DECOY:** mọi item chạy để kéo người (không nhất thiết nhận bóng) được đánh dấu [DECOY]. Decoy không có mode riêng trong spec §5.2 — nó sống trong HOLD_WIDTH-overlap (LB-2), PIN (B3/B4) và RUN_IN_BEHIND.

---

# BLOCK A — Mode tấn công quanh carrier của mình (C-001–C-041)

## A1. SUPPORT (C-001–C-008)

### C-001 — Support gần: No.6 lùi làm CB thứ 4 khi đối thủ pressing 3 người
- **Phase:** Build-up (§2.1, shape 3-2-5)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ No.6 lùi xuống hàng thủ tạo hàng 4 người và làm option nhận bóng ngắn đầu tiên khi đối thủ pressing 3 người lên hàng thủ.
- **Conditions:** Đối thủ pressing 3 người lên hàng thủ. Cách đếm "3 người" (3 người trong bao nhiêu mét) — BLANK, cần đo từ tracking thật.
- **Thành công (đo được):** Carrier (thủ môn/CB) có option chuyền ngắn đầu tiên trong nhịp đầu tiên; đường chuyền hoàn thành thuộc class build-up (file 61). Tỉ lệ có option — BLANK, cần đo từ trận thật trước khi chốt ngưỡng.
- **Engine mapping:** `team-roles.ts` roleInPossession (BuildUp) + `offball.ts` M1 BuildUp direction (hiện M1 chỉ chạy MF+FW, GK + hàng thủ không chạy — cần mở scope, xem L5c §3 đang chờ quyết). NEW: role-switch No.6 → CB4 (L9 Inspire: đồng đội phản ứng theo role của carrier).
- **Nguồn:** Spec §2.1 (A2); file 86 A2; store F01, E01, D09. PROVISIONAL (1 nguồn).

### C-002 — Support gần: tam giác chuyền chống pressing cao
- **Phase:** Build-up (§2.1)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Tiền vệ lùi sâu + thủ môn dâng cao tạo thêm người ở tuyến dưới, giữ tam giác chuyền quanh carrier khi đối thủ pressing cao, tam giác dịch theo hướng pressing.
- **Conditions:** Đối thủ pressing cao. Cự ly mét của tam giác — BLANK, cần đo từ tracking thật.
- **Thành công (đo được):** V3 — tam giác hỗ trợ (1 support gần + 1 option xa + 1 third man) tồn tại ở đa số tick build-up; tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt ngưỡng.
- **Engine mapping:** NEW: support-triangle scoring trong `decide()` (90 tick) — hiện `pass.ts` scorePassTarget chỉ chấm openness/relProg, không chấm tam giác. Cần target mỗi tick (spec §5.1), không phải chỉ mỗi decide. Vòng: L9.
- **Nguồn:** Spec §2.1 (A4) + §6 V3; file 86 A4; store D07, F01, J01. PROVISIONAL (1 nguồn).

### C-003 — Support gần: tiền vệ giữa sân di chuyển vào lane trong khi carrier bị áp sát ở biên
- **Phase:** Progression (§2.2, shape 3-2-5)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Khi carrier bị áp sát ở biên và chạm đầu tiên hướng vào trong, tiền vệ giữa sân di chuyển vào vị trí nhận bóng hướng vào trong đó.
- **Conditions:** Carrier bị áp sát ở biên (C1). Tốc độ di chuyển vào lane — BLANK.
- **Thành công (đo được):** Đường chuyền đầu tiên hướng vào trong tìm được người nhận; class chuyền = progression (file 61). Đếm số lần C1 thành công/trận.
- **Engine mapping:** `offball.ts` M1 Progress (chạy lên + chéo) + M2 anticipation (top-K=3, cap 3 m) — hiện M2 chỉ chạy đón lead của receiver đã chọn, chưa có "di chuyển vào lane trong trước khi chuyền". NEW: inside-lane support target (L9).
- **Nguồn:** Spec §2.2 (C1) + §3 C1; file 86 C1; store F01, F03. PROVISIONAL (1 nguồn).

### C-004 — Support gần: timing — có mặt trong lane đúng lúc carrier nhận bóng, không đến sau
- **Phase:** Progression (§2.2)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Support đến lane trong đúng lúc carrier nhận bóng (nhịp đầu tiên), không đứng chờ bóng tới rồi mới tính — target tính lại mỗi tick theo carrier.
- **Conditions:** Carrier sắp nhận bóng dưới áp lực / quay lưng về cầu môn mình.
- **Thành công (đo được):** Support có mặt trong lane trong vòng N tick sau khi carrier nhận bóng (N — BLANK, cần đo từ tracking thật); V2 — % receiver đứng yên giảm về gần số thật 17,1% (hiện engine 59,4%, sau L5c 24,6%).
- **Engine mapping:** `offball.ts` M2 (pre-pass runs, cap 3 m) — hiện chỉ chạy cho top-3 receiver đã chọn, chưa chạy cho support chưa được chọn. NEW: receipt-triggered support + target mỗi tick (spec §5.1) — decide 90 tick hiện tại quá thưa cho timing này.
- **Nguồn:** Spec §5.1 (target mỗi tick) + §2.2 (C1) + §1.3 nguyên tắc 1 (carrier là tín hiệu); file 86 C1; store F03, G10. PROVISIONAL.

### C-005 — Support gần: option lay-off ở rìa vòng cấm khi carrier 1v1
- **Phase:** Organised attack / final-third (§2.3, shape 2-2-6)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Khi carrier đối mặt hậu vệ 1v1 ở biên/half-space, một đồng đội (số 10/CM) đứng ở rìa vòng cấm làm option lay-off để carrier có đường thoát nếu không qua được.
- **Conditions:** Carrier 1v1 ở biên/half-space (C2). 3 đầu vào của C2 (khoảng trống lớn hơn ở đâu, vị trí hỗ trợ đối phương, tư thế hậu vệ) đều định tính — không có ngưỡng số.
- **Thành công (đo được):** Carrier luôn có option lay-off khi 1v1 (đếm số lần 1v1 có/không có option); đường chuyền lay-off thuộc class final-third hoặc recycle.
- **Engine mapping:** `offball.ts` M1 Attack/Progress — hiện M1 Attack chạy thẳng vào cầu môn, không tạo option lay-off ở rìa box. NEW: lay-off support target (L9).
- **Nguồn:** Spec §2.3 (C2) + §3 C2; file 86 C2; store F01, H03. PROVISIONAL (1 nguồn).

### C-006 — Support gần: người ở khu vực trả ngược khi bóng xuống sát biên ngang
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Khi bóng xuống biên sát biên ngang chuẩn bị căng ngang tầm thấp, một đồng đội đứng ở khu vực trả ngược (dự phòng 11 m / trước thủ môn) để nhận bóng hai hoặc bóng trả ngược.
- **Conditions:** Bóng xuống biên sát biên ngang (B1). Số người tối thiểu vào box cho B1 — chỉ biết "4–5 người" (file 73 + file 75), không có số chốt cho từng tình huống (BLANK).
- **Thành công (đo được):** Khu vực trả ngược có người tại thời điểm căng ngang (đếm số lần có/không); bóng trả ngược tìm được người nhận.
- **Engine mapping:** NEW: cut-back support run — target = khu vực trả ngược, không phải cầu môn (`offball.ts` M1 Attack hiện chạy thẳng vào cầu môn, không chia zone cột gần/trả ngược/cột xa). Vòng: L9.
- **Nguồn:** Spec §2.3 (B1, C4) ; file 86 B1, C4; store F01, J02. PROVISIONAL (B1: file 73 + file 75 — 2 nguồn).

### C-007 — Support gần: option chuyền tiến đầu tiên trong cửa sổ transition sau đoạt bóng cao
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Ngay khi đoạt bóng cao, đồng đội gần nhất chạy lên làm option chuyền tiến đầu tiên để tấn công thẳng vào khung thành càng nhanh càng tốt.
- **Conditions:** Đoạt bóng cao (đặc biệt sau gegenpressing). Cửa sổ transition dùng để đo: 5 s (file 61) hay 10 s (lỗ hổng 5) — Q5 MỞ, khi đo phải ghi rõ đang dùng cửa sổ nào.
- **Thành công (đo được):** Option chuyền tiến tồn tại trong cửa sổ transition; đường chuyền đầu tiên thuộc class transition (file 61). V10 — đếm số lần đoạt lại bóng rồi tấn công trong cửa sổ.
- **Engine mapping:** `offball.ts` M1 Attack (sprint khi lane trống) — hiện decide chỉ chạy mỗi 90 tick, đoạt bóng giữa 2 decide thì support chạy muộn. NEW: transition support trigger on-regain (không chờ decide). Vòng: L9.
- **Nguồn:** Spec §2.4 (TR-1) + §2.4 (cửa sổ) + §6 V10; file 86 TR-1; store F08, G02, G10. PROVISIONAL. **Q5 MỞ.**

### C-008 — Support gần: làn sóng thứ hai làm option an toàn khi phản công bế tắc
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Support gần (§1.2)
- **Nhiệm vụ:** ☐ Khi phản công bế tắc (không còn lane tiến, đối thủ đã tổ chức lại), tiền vệ tuyến dưới dâng lên làm option chuyền ngang/ngược an toàn để chuyển sang tấn công tổ chức thay vì chuyền dài ép.
- **Conditions:** Phản công bế tắc (hết cửa sổ transition hoặc đối thủ đã tổ chức lại). Cửa sổ: Q5 MỞ (xem C-007).
- **Thành công (đo được):** Option recycle tồn tại khi phản công bế tắc (đếm số lần); không có chuyền dài ép khi đã có option an toàn.
- **Engine mapping:** `offball.ts` M1 Progress + NEW: second-wave support (L9). Khi bóng mất → đổi sang defensive transition (§2.5) — mode đổi ghi lý do theo file 87 §7.
- **Nguồn:** Spec §2.4 (TR-1) + §5.2 RECYCLE; file 86 TR-1; store F09, G02. PROVISIONAL. **Q5 MỞ.**

## A2. RUN_IN_BEHIND (C-009–C-014)

### C-009 — Runner in behind: chạy chiều sâu sau eye contact, chạy chéo tránh việt vị
- **Phase:** Progression (§2.2)
- **Vai trò:** Runner in behind (§1.2)
- **Nhiệm vụ:** ☐ Sau tín hiệu giao tiếp bằng mắt với người chuyền, runner chạy chiều sâu chéo sau lưng hàng thủ để tránh việt vị và tạo góc tăng tốc.
- **Conditions:** Eye contact giữa người chuyền và runner. Cự ly eye contact (bao xa thì tính là đã giao tiếp) — BLANK; góc chạy chéo — BLANK (chỉ có hướng chéo).
- **Thành công (đo được):** V7 — đếm số lần runner chạy in behind trong vòng N tick sau eye contact (N — BLANK, cần đo). Runner không việt vị khi nhận bóng.
- **Engine mapping:** `offball.ts` M1 Attack + `attackRunGate` (M_GATE_M 0,55 m) + L6 AMEND-E §2 (offside-aware runs, DELAY_M 1,0 m) — đã qua re-QC vòng 6, chờ L5c hạ cánh. NEW: eye-contact trigger — engine hiện không có trạng thái đầu/hướng nhìn (spec §5.5 — 3 hướng độc lập chưa tách).
- **Nguồn:** Spec §2.2 (C3) + §3 C3 + §6 V7; file 86 C3; store F03, H01, H07, G10. PROVISIONAL (1 nguồn).

### C-010 — Runner in behind: timing — không chạy trước khi lane mở, chạy đúng lúc người chuyền ngẩng đầu
- **Phase:** Progression (§2.2)
- **Vai trò:** Runner in behind (§1.2)
- **Nhiệm vụ:** ☐ Runner chờ lane mở / người chuyền ngẩng đầu rồi mới chạy; không chạy sớm tạo tình huống việt vị hoặc bị kèm trước khi bóng đi.
- **Conditions:** Người chuyền chưa ngẩng đầu / lane chưa mở (laneClear chưa thông).
- **Thành công (đo được):** Không có tình huống việt vị nào do runner chạy sớm (đếm số tình huống việt vị/trận — mục tiêu 2–3/trận); run bắt đầu khi lane mở (đo bằng laneClear ray).
- **Engine mapping:** `offball.ts` laneClear (ray 5 m, PROVISIONAL) + attackRunGate (M_GATE_M 0,55 m); L6 AMEND-E §3 run-delay DELAY_M 1,0 m. Chạy vào vị trí việt vị thì mode vô hiệu (spec §5.3 ràng buộc 1).
- **Nguồn:** Spec §5.3 (ràng buộc 1) + §2.2 (C3); file 86 C3; store F03, G12. PROVISIONAL.

### C-011 — Runner in behind: 4–5 người vào vòng cấm, chia cột gần / trả ngược / cột xa
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Runner in behind (§1.2)
- **Nhiệm vụ:** ☐ Khi bóng xuống biên chuẩn bị căng ngang, 4–5 người chạy vào vòng cấm chia 3 zone: cột gần, chờ trả ngược, cột xa — không dồn cùng một zone.
- **Conditions:** Bóng xuống biên sát biên ngang (B1). Số người tối thiểu vào box cho từng tình huống — BLANK (chỉ biết "4–5 người" từ file 73 + file 75).
- **Thành công (đo được):** Mỗi zone (cột gần / trả ngược / cột xa) có người tại thời điểm căng ngang (đếm số lần đủ 3 zone); không có 2 người cùng một zone (§5.3 ràng buộc 2).
- **Engine mapping:** NEW: box-run targets theo zone (cột gần / trả ngược / cột xa) trong `offball.ts` M1 Attack — hiện M1 Attack chạy thẳng vào cầu môn, không chia zone. Vòng: L9.
- **Nguồn:** Spec §2.3 (B1); file 86 B1; store F01, J02. PROVISIONAL (file 73 + file 75 — 2 nguồn).

### C-012 — Runner in behind: đứng điểm mù hậu vệ, thu hẹp dần, ưu tiên cột xa
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Runner in behind (§1.2)
- **Nhiệm vụ:** ☐ Runner đứng ở điểm mù hậu vệ, thu hẹp dần khi khả năng tạt/chọc khe tăng, ưu tiên cột xa, dự phòng khu vực 11 m và trước thủ môn.
- **Conditions:** Khả năng tạt/chọc khe tăng (bóng sắp vào box). Cự ly mét trong box — BLANK.
- **Thành công (đo được):** Runner ở điểm mù hậu vệ tại thời điểm bóng vào box (đo từ tracking; ngưỡng BLANK); runner dứt điểm hoặc nhận bóng hai khi bóng vào box.
- **Engine mapping:** NEW: blind-side run target — cần hướng thân của hậu vệ đối phương (spec §5.5: 3 hướng độc lập chưa tách trong engine). Vòng: L9 (sau khi có trạng thái hướng thân).
- **Nguồn:** Spec §2.3 (C4) + §3 C4; file 86 C4; store F01, H06. PROVISIONAL (1 nguồn).

### C-013 — Runner in behind: băng thẳng vào khung thành ngay khi đoạt bóng cao
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Runner in behind (§1.2)
- **Nhiệm vụ:** ☐ Ngay khi đoạt bóng cao, runner băng thẳng vào khung thành (tiền vệ băng lên tạo khác biệt), không chờ đội hình tổ chức lại.
- **Conditions:** Đoạt bóng cao (đặc biệt sau gegenpressing). Cửa sổ transition: Q5 MỞ (5 s file 61 / 10 s lỗ hổng 5).
- **Thành công (đo được):** Runner vượt tuyến trong cửa sổ transition (đo bằng vị trí so với hàng thủ đối phương tại thời điểm chuyền); đường chuyền thuộc class transition.
- **Engine mapping:** `offball.ts` M1 Attack (sprint khi pace ≥ 14, PROVISIONAL) + attackRunGate; L6 (offside deterministic). Hiện M1 chỉ chạy MF+FW — cần mở scope cho runner từ tuyến dưới (L5c §3 đang chờ quyết).
- **Nguồn:** Spec §2.4 (TR-1); file 86 TR-1; store F08, G02. PROVISIONAL. **Q5 MỞ.**

### C-014 — Runner in behind: chạy song song đường việt vị rồi cong vào khi bóng rời chân
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Runner in behind (§1.2)
- **Nhiệm vụ:** ☐ Runner gần đường việt vị chạy song song đường đó, chỉ cong vào trong khi bóng rời chân người chuyền — không chạy sớm vào vị trí việt vị.
- **Conditions:** Runner gần đường việt vị lúc phản công bắt đầu.
- **Thành công (đo được):** Không có cờ việt vị nào trên đường chuyền phản công (đếm/trận); runner nhận bóng in behind hợp lệ.
- **Engine mapping:** L6 AMEND-E §2 (spaceAwareFlank theo khoảng cách lateral + curve-in trong lúc bóng bay + return leg) — draft đã qua re-QC vòng 6, 0 chặn, chờ L5c hạ cánh để implement. Base = engine sau L5c.
- **Nguồn:** Spec §2.2 (C3) + §3 C3; FC27 queue L6 (AMEND-E); store F03, G10. PROVISIONAL.

## A3. THIRD_MAN (C-015–C-022)

### C-015 — Third man: vượt tuyến sau khi bóng qua trung gian, khi người nhận trực tiếp bị kèm chặt
- **Phase:** Build-up (§2.1)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Khi người nhận trực tiếp đang bị kèm chặt, third man không nhận bóng trực tiếp mà chạy vượt tuyến pressing để nhận từ trung gian, ở phía sau tuyến pressing.
- **Conditions:** Người nhận trực tiếp bị kèm chặt. Cự ly chạy vượt tuyến — BLANK.
- **Thành công (đo được):** V9 — đếm số lần third man nhận bóng ở phía sau tuyến pressing sau khi bóng qua trung gian (hiện tại BLANK — chưa đo trong engine).
- **Engine mapping:** NEW: third-man run — không có cơ chế tương đương (M2 là pre-pass runs cho receiver đã chọn, không phải third man; M1 không có mode third-man). Cần thêm mode THIRD_MAN vào `offball.ts` + pass-chain trong `pass.ts`. Vòng: L9.
- **Nguồn:** Spec §2.1 (A5) + §3 (A5) + §6 V9; file 86 A5; store J03, F01. PROVISIONAL (1 nguồn).

### C-016 — Third man: timing — bắt đầu chạy khi trung gian nhận bóng, không chạy trước
- **Phase:** Build-up (§2.1)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Third man bắt đầu chạy đúng lúc trung gian nhận bóng (để presser kịp commit vào trung gian trước), không chạy trước khi trung gian có bóng.
- **Conditions:** Trung gian sắp nhận bóng.
- **Thành công (đo được):** Third man đến sau tuyến pressing đúng lúc trung gian chuyền đi (timing tính bằng tick; N — BLANK, cần đo); presser đã commit vào trung gian trước khi third man chạy.
- **Engine mapping:** NEW: third-man timing trigger — cần trạng thái "pass-intent" của trung gian (engine hiện không có). Vòng: L9.
- **Nguồn:** Spec §2.1 (A5) + §5.1 (target mỗi tick); file 86 A5; store F03, G10, J03. PROVISIONAL.

### C-017 — Third man: lấp lane bị bỏ trống sau khi số 10/số 9 nhận chuyền tịnh tiến giữa hai tuyến
- **Phase:** Progression (§2.2)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Khi số 10/số 9 nhận chuyền tịnh tiến vào giữa hai tuyến (phá lane sớm), một đồng đội xoay vị trí lấp lane bị bỏ trống để giữ cấu trúc.
- **Conditions:** Đối phương xếp low block zonal; chuyền tịnh tiến vào số 10/số 9 (LB-3). Shape số theo phase của LB-3, tên đối thủ, kết quả trận — BLANK (file 86).
- **Thành công (đo được):** Lane bị bỏ trống được lấp trong vòng N tick (N — BLANK); đường chuyền thuộc class progression (file 61).
- **Engine mapping:** NEW: lane-fill run sau chuyền tịnh tiến (`offball.ts`). Vòng: L9.
- **Nguồn:** Spec §2.3 (LB-3) + §3 LB-3; file 86 LB-3; store J03, F01. PROVISIONAL (một phần — thiếu shape số, tên đối thủ, kết quả trận).

### C-018 — Third man: làm outlet biên yếu khi bóng đảo qua trung lộ
- **Phase:** Progression (§2.2)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Khi bóng bị kéo sang biên mạnh và đối thủ dồn sang, third man giữ width ở biên yếu để nhận bóng đảo qua trung lộ rồi mới tạt.
- **Conditions:** Bóng đang ở biên mạnh, đối thủ dồn sang biên mạnh (A6).
- **Thành công (đo được):** Biên yếu có người tự do tại thời điểm đảo cánh (đo openness; ngưỡng BLANK); đường chuyền đảo cánh hoàn thành thuộc class progression/switch-play.
- **Engine mapping:** `offball.ts` M3 midfield shift (shiftedReference 25%, cap 6 m) + NEW: weak-side third-man target. Vòng: L9.
- **Nguồn:** Spec §2.1 (A6) + §3 (J06 switch-play); file 86 A6; store J06, F01. PROVISIONAL (1 nguồn).

### C-019 — Third man: từ tuyến dưới vào box muộn, sau khi tiền đạo/tiền vệ cánh chiếm CB
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Khi các tiền đạo đã chiếm CB đối phương trong box, third man (DM/CM) từ tuyến dưới vào box muộn để nhận bóng ở khoảng trống còn lại.
- **Conditions:** Bóng ở biên, box đã có 4–5 runner chiếm CB. Timing vào box muộn — BLANK (cần đo).
- **Thành công (đo được):** Third man có mặt trong box tại thời điểm căng ngang/trả ngược (đếm số lần); nhận bóng hoặc dứt điểm.
- **Engine mapping:** NEW: late third-man box run — kết hợp LATE_RUN + THIRD_MAN (cần trạng thái timing của run). Vòng: L9.
- **Nguồn:** Spec §2.3 (B1) + §1.2 (late runner); file 86 B1; store J02, F01. PROVISIONAL.

### C-020 — Third man: người ở khu vực 11 m khi bóng trả ngược thay vì căng xa
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Khi người tạt xuống sát biên ngang, third man đứng ở khu vực 11 m (dự phòng) để nhận bóng trả ngược thay vì bóng căng tới cột xa.
- **Conditions:** Người tạt xuống sát biên ngang, khả năng trả ngược cao (C4).
- **Thành công (đo được):** Khu vực 11 m có người tại thời điểm trả ngược (đếm số lần); bóng trả ngược tìm được người nhận.
- **Engine mapping:** NEW: cut-back third-man target (xem C-006 — cùng zone, khác vai trò: C-006 là support gần, C-020 là third man đến sau). Vòng: L9.
- **Nguồn:** Spec §2.3 (C4); file 86 C4; store F01, J02. PROVISIONAL (1 nguồn).

### C-021 — Third man: đường chuyền thứ hai của phản công đi tới người thứ ba từ tuyến dưới
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Trong phản công, đường chuyền thứ hai đi tới third man chạy từ tuyến dưới vào khoảng trống — không chuyền cho người mà carrier đang đối mặt khi người đó bị kèm.
- **Conditions:** Phản công đang chạy, người nhận đầu tiên bị kèm. Cửa sổ transition: Q5 MỞ.
- **Thành công (đo được):** Third man nhận đường chuyền thứ hai trong không gian trống (đếm số lần); đường chuyền thuộc class transition.
- **Engine mapping:** NEW: counter third-man (L9). Cần pass-chain 2 nhịp trong `pass.ts` (hiện mỗi chuyền chỉ chấm target đơn).
- **Nguồn:** Spec §2.4 (TR-1) + §1.2 (third man); file 86 TR-1; store J03, G02. PROVISIONAL. **Q5 MỞ.**

### C-022 — Third man: timing trên phản công — chạy muộn, sau khi hậu vệ đầu tiên commit vào carrier
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Third man (§1.2)
- **Nhiệm vụ:** ☐ Third man hoãn run cho tới khi hậu vệ đầu tiên của đối phương commit vào carrier, rồi mới chạy vào khoảng trống hậu vệ vừa bỏ.
- **Conditions:** Hậu vệ đầu tiên commit vào carrier. Cửa sổ transition: Q5 MỞ.
- **Thành công (đo được):** Third man tự do tại thời điểm chuyền đi (đo openness; ngưỡng BLANK); không bị kèm khi nhận bóng.
- **Engine mapping:** NEW: commit-triggered third-man run — cần trạng thái "hậu vệ đã commit" (engine hiện không có). Vòng: L9.
- **Nguồn:** Spec §2.4 (TR-1) + §5.1; file 86 TR-1; store F03, G10. PROVISIONAL. **Q5 MỞ.**

## A4. HOLD_WIDTH (C-023–C-030)

### C-023 — Width: giữ biên yếu trong build-up để có outlet đảo cánh
- **Phase:** Build-up (§2.1)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Winger biên yếu giữ width trong build-up để đội hình đối phương giãn ra và để có outlet khi bóng đảo qua trung lộ.
- **Conditions:** Bóng đang ở biên mạnh, đối thủ dồn sang biên mạnh (A6). Width đứng cách biên bao xa — BLANK.
- **Thành công (đo được):** Biên yếu có người giữ width tại thời điểm đảo cánh (đếm số lần); option đảo cánh tồn tại.
- **Engine mapping:** NEW: mode HOLD_WIDTH trong `offball.ts` — hiện M1 Progress chạy lên + chéo, không có mode giữ biên. Vòng: L9.
- **Nguồn:** Spec §2.1 (A6); file 86 A6; store D05, D07, J06. PROVISIONAL (1 nguồn).

### C-024 — Width: khi đối thủ kèm người thì giữ compact thay vì width tối đa
- **Phase:** Build-up (§2.1)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Khi đối thủ kèm người, cầu thủ biên thu vào giữ compact thay vì bám biên tối đa — phá vỡ quy tắc vị trí để giữ cấu trúc.
- **Conditions:** Đối thủ kèm người (F1). Chỉ ở mức nguyên tắc, chưa test được thành tham số (file 86) — engine ghi nhận là nguyên tắc, không code thành rule cứng.
- **Thành công (đo được):** Độ compact của đội hình được giữ (đo spread; ngưỡng BLANK); không có cầu thủ biên bị cô lập ngoài biên.
- **Engine mapping:** NEW: width/compact switch theo marking của đối thủ (`team-roles.ts`; L10 game-state). Ghi rõ là nguyên tắc, không phải rule cứng — theo spec §2.3 (F1).
- **Nguồn:** Spec §2.3 (F1); file 86 F1; store D05, F01. PROVISIONAL (mức nguyên tắc, chưa test thành tham số).

### C-025 — Width: giữ biên để giãn hàng tiền vệ đối phương, mở khoảng trống trung lộ
- **Phase:** Progression (§2.2)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Winger giữ biên trong progression để hàng tiền vệ đối phương giãn ra, mở khoảng trống ở trung lộ cho đồng đội.
- **Conditions:** Bóng ở trung lộ, hàng tiền vệ đối phương dồn vào giữa.
- **Thành công (đo được):** Khoảng trống trung lộ mở ra (đo bằng khoảng cách giữa các tiền vệ đối phương; ngưỡng BLANK); đồng đội nhận bóng ở trung lộ.
- **Engine mapping:** NEW: mode HOLD_WIDTH trong `offball.ts`. Vòng: L9.
- **Nguồn:** Spec §1.2 (width) + §2.2; store D05, D07. PROVISIONAL.

### C-026 — Width: hậu vệ biên bó vào hành lang trong khi bóng ở phía đối diện, winger giữ biên
- **Phase:** Progression (§2.2)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Khi bóng ở phía đối diện hoặc trung lộ, hậu vệ biên bó vào chiếm hành lang trong (inside channel) làm thêm người giữa sân, trong khi winger giữ biên.
- **Conditions:** Bóng ở phía đối diện hoặc ở trung lộ (C6).
- **Thành công (đo được):** Hành lang trong có người (hậu vệ biên) + biên có người (winger) cùng lúc, không có 2 người cùng một lane (§5.3 ràng buộc 2).
- **Engine mapping:** NEW: FB invert run (`offball.ts`; L9 role-switch) — hiện team-roles không có role "hậu vệ biên bó trong" theo vị trí bóng. Vòng: L9.
- **Nguồn:** Spec §2.2 (C6); file 86 C6 (file 80 + file 83 — 2 nguồn); store E02, D03, J04. PROVISIONAL.

### C-027 — Width: giữ biên yếu để tạt sau khi đảo cánh trong tấn công tổ chức
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Winger biên yếu giữ biên trong tấn công tổ chức để khi bóng đảo qua trung lộ, có người ở biên yếu nhận bóng rồi tạt.
- **Conditions:** Bóng ở biên mạnh, đảo cánh sắp xảy ra (A6/J06).
- **Thành công (đo được):** Winger biên yếu tự do và ở biên tại thời điểm đảo cánh (đếm số lần); đường tạt sau đảo cánh được thực hiện.
- **Engine mapping:** NEW: mode HOLD_WIDTH trong `offball.ts`. Vòng: L9.
- **Nguồn:** Spec §2.1 (A6) + §3 (J06); file 86 A6; store J06, D05. PROVISIONAL (1 nguồn).

### C-028 — Width: hậu vệ trái bám biên trái, hai số 10 bó trong (LB-1 phá low block)
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Khi đối phương xếp khối thấp làm hẹp trung lộ, hậu vệ trái bám biên trái + hai số 10 bó trong làm hẹp hàng thủ đối phương, tiền vệ trung tâm thấp đổi hướng ra biên.
- **Conditions:** Đối phương xếp khối thấp, làm hẹp trung lộ (LB-1).
- **Thành công (đo được):** LB ở biên trái + hai số 10 ở trong cùng lúc (đo vị trí theo kênh; ngưỡng BLANK); hàng thủ đối phương bị kéo hẹp (đo spread đối phương).
- **Engine mapping:** NEW: LB-1 width role (`team-roles.ts` phase shape; L9). Vòng: L9.
- **Nguồn:** Spec §2.3 (LB-1); file 86 LB-1; store D05, E01. PROVISIONAL (1 nguồn).

### C-029 — Width: giữ biên xa trong phản công làm outlet khi phản công bị chặn
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Trong phản công xuống một biên, winger biên xa giữ width làm outlet — nếu phản công bị chặn, bóng đảo sang biên xa vẫn có người.
- **Conditions:** Phản công đang chạy xuống một biên. Cửa sổ transition: Q5 MỞ.
- **Thành công (đo được):** Biên xa có người tự do tại thời điểm phản công bị chặn (đếm số lần); option đảo cánh tồn tại.
- **Engine mapping:** NEW: mode HOLD_WIDTH trong `offball.ts`. Vòng: L9.
- **Nguồn:** Spec §2.4 (TR-1) + §1.2 (width); file 86 TR-1; store D05, F01. PROVISIONAL. **Q5 MỞ.**

### C-030 — Width: timing — không chạy vào trong sớm trong phản công, giữ biên tới khi carrier commit hậu vệ
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Width (§1.2)
- **Nhiệm vụ:** ☐ Winger giữ biên trong phản công, không chạy vào trong sớm (sẽ dồn lane với carrier); chỉ vào trong khi carrier đã commit hậu vệ đối phương.
- **Conditions:** Phản công đang chạy. Cửa sổ transition: Q5 MỞ.
- **Thành công (đo được):** Không có 2 cầu thủ tấn công cùng một lane trong phản công (§5.3 ràng buộc 2 — đếm số lần vi phạm/trận).
- **Engine mapping:** NEW: mode HOLD_WIDTH + lane discipline (laneClear mở rộng cho lane của đồng đội). Vòng: L9.
- **Nguồn:** Spec §5.3 (ràng buộc 2) + §2.4 (TR-1); store D07, F02. PROVISIONAL. **Q5 MỞ.**

## A5. PIN (C-031–C-032)

### C-031 — Pin: tiền đạo ghim trung vệ thứ hai đối phương, mở khoảng trống phía sau
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Pin (§1.2)
- **Nhiệm vụ:** ☐ Tiền đạo đứng sát trung vệ thứ hai đối phương (CB2), ghim CB2 tại chỗ để mở khoảng trống phía sau cho đồng đội xâm nhập — không cần nhận bóng, chỉ cần CB2 không rời khỏi mình.
- **Conditions:** Đồng đội chuẩn bị xâm nhập khoảng trống sau CB2 (B3).
- **Thành công (đo được):** V8 — đếm số lần hậu vệ đối phương không rời khỏi pin trong suốt đợt tấn công (kỳ vọng ghi trước theo file 54: hậu vệ không rời — không có kỳ vọng ghi trước thì cờ = BLANK).
- **Engine mapping:** NEW: mode PIN trong `offball.ts` — đứng ghim tương đối yên theo thiết kế (ngoại lệ có chủ đích của "đừng đứng yên"; cần cờ kỳ vọng theo file 54). Vòng: L9.
- **Nguồn:** Spec §2.3 (B3) + §6 V8; file 86 B3; store F01, F05. PROVISIONAL (1 nguồn).

### C-032 — Pin: false 9 lùi kéo CB ra, mở khoảng cho winger chạy vào
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Pin (§1.2)
- **Nhiệm vụ:** ☐ Số 9 ảo lùi xuống giữa sân kéo trung vệ đối phương ra khỏi hàng thủ, mở khoảng trống cho winger chạy vào.
- **Conditions:** Hàng thủ đối phương kèm người theo false 9 (B4). Nếu CB không theo ra → false 9 trở thành carrier ở giữa sân.
- **Thành công (đo được):** V8 — CB theo false 9 ra khỏi hàng thủ (đếm số lần); winger chạy vào khoảng trống vừa mở (đếm số lần).
- **Engine mapping:** NEW: PIN/decoy-drop — M1 BuildUp direction (chạy về phía carrier) có thể phục vụ phần lùi, nhưng ý định pin cần mode riêng. Vòng: L9.
- **Nguồn:** Spec §2.3 (B4) + §3 B4; file 86 B4; store E02, F01. PROVISIONAL (mẫu khái quát, không phải đo một trận cụ thể).

## A6. LATE_RUN (C-033–C-034)

### C-033 — Late runner: tiền vệ vượt lên vào khoảng trống sau khi tiền đạo lùi giữ bóng
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Late runner (§1.2)
- **Nhiệm vụ:** ☐ Khi tiền đạo lùi xuống nhận bóng và giữ bóng, tiền vệ từ tuyến dưới vượt lên vào khoảng trống phía sau tiền đạo vừa bỏ lại.
- **Conditions:** Tiền đạo lùi xuống nhận bóng (B5). Tốc độ vượt lên — BLANK.
- **Thành công (đo được):** Tiền vệ nhận bóng ở khoảng trống phía sau tiền đạo (đếm số lần); đường chuyền thuộc class final-third.
- **Engine mapping:** NEW: mode LATE_RUN trong `offball.ts` — timing = sau khi tiền đạo giữ bóng (cần trạng thái hold của tiền đạo). Vòng: L9.
- **Nguồn:** Spec §2.3 (B5) + §3 B5; file 86 B5; store F01, J02. PROVISIONAL (1 nguồn).

### C-034 — Late runner: timing — chỉ chạy sau khi tiền đạo đã giữ chắc bóng, không chạy trước
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Late runner (§1.2)
- **Nhiệm vụ:** ☐ Late runner chỉ bắt đầu chạy sau khi tiền đạo đã giữ chắc bóng (quay lưng che bóng); chạy trước thì bị kèm trước khi khoảng trống mở.
- **Conditions:** Tiền đạo đang nhận bóng quay lưng về cầu môn mình.
- **Thành công (đo được):** Run bắt đầu sau khi tiền đạo giữ bóng (timing tính bằng tick; N — BLANK, cần đo); late runner không bị kèm khi nhận bóng.
- **Engine mapping:** NEW: LATE_RUN trigger — cần trạng thái hold của tiền đạo (engine hiện không có). Vòng: L9.
- **Nguồn:** Spec §2.3 (B5) + §5.1; file 86 B5; store F03, G10. PROVISIONAL.

## A7. RECYCLE (C-035–C-038)

### C-035 — Recycle: tiền vệ lùi/dạt ra nhận bóng recycle khi progression bế tắc
- **Phase:** Progression (§2.2)
- **Vai trò:** Support gần (§1.2) — mode RECYCLE (§5.2)
- **Nhiệm vụ:** ☐ Khi không còn lane tiến và đối thủ đã tổ chức lại, tiền vệ gần nhất lùi/dạt ra nhận bóng recycle để khởi động lại đợt tấn công thay vì chuyền dài ép.
- **Conditions:** Không còn lane tiến, đối thủ đã set. Ngưỡng "bế tắc" (bao nhiêu tick không có lane) — BLANK.
- **Thành công (đo được):** Đường chuyền recycle hoàn thành thuộc class build-up/progression; đợt tấn công khởi động lại mà không có chuyền dài ép (đếm số lần chuyền dài ép/trận).
- **Engine mapping:** `offball.ts` M1 BuildUp direction (chạy về góc support) — có sẵn một phần; NEW: mode RECYCLE + quyết định khi nào recycle thay vì ép tiến (L9/L10).
- **Nguồn:** Spec §5.2 (RECYCLE); store F09, G09. PROVISIONAL. **Mở rộng:** RECYCLE→PR vượt dòng "Khi nào dùng" của §5.2 (lấy từ logic mode, chưa có pattern §2 trực tiếp đỡ).

### C-036 — Recycle: khi đang dẫn đủ bàn và cuối trận thì recycle thay vì ép tiến
- **Phase:** Progression (§2.2)
- **Vai trò:** Support gần (§1.2) — mode RECYCLE (§5.2)
- **Nhiệm vụ:** ☐ Khi đội đang dẫn đủ bàn và thời gian cuối trận, cầu thủ recycle bóng qua lại và thủ nhẹ nhàng bảo toàn quân số thay vì ép tiến.
- **Conditions:** Đồng thời (a) tỉ số dẫn đủ, (b) thời gian cuối trận, (c) hành vi control quan sát được — thiếu (a) hoặc (b) thì BLANK (file 87 §7 nhóm 5). Ngưỡng "đủ số bàn" + "còn bao nhiêu phút" — BLANK; ví dụ 4-0 hiệp hai / 3-0 phút 80 là ví dụ của ba, không phải ngưỡng cứng, và KHÔNG gán vào trận City–Liverpool (tỉ số/phút UNKNOWN).
- **Thành công (đo được):** Tempo giảm, bóng recycle qua lại, không ép tiến (đo bằng tốc độ di chuyển bóng lên; ngưỡng BLANK).
- **Engine mapping:** NEW: game-state modulation (L10 game-state machine 2 lớp: tỉ số + thời gian); ngưỡng BLANK — không bịa số để lấp.
- **Nguồn:** Spec §1.3 (nguyên tắc 6) + §5.1 (input tỉ số + thời gian); file 87 §7; store K01, K02, B07, G09. PROVISIONAL.

### C-037 — Recycle: từ final-third về giữa sân khi box đã đóng (probing → recycle)
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Support gần (§1.2) — mode RECYCLE (§5.2)
- **Nhiệm vụ:** ☐ Khi đợt tấn công ở final-third bế tắc (box đã đóng, không còn lane vào), bóng được recycle về giữa sân và đội hình reset về 3-2-5.
- **Conditions:** Final-third bế tắc, bóng về giữa sân (vòng 06 W7: probing → POSSESSION RECYCLE — ứng viên, vẫn chờ ba quyết).
- **Thành công (đo được):** Đường chuyền recycle về giữa sân hoàn thành; shape reset về 3-2-5 (đo shape theo file 55).
- **Engine mapping:** NEW: mode RECYCLE trong `offball.ts`. Ghi rõ: W7 là ứng viên, chưa được ba quyết — không chốt thành rule.
- **Nguồn:** Spec §5.2 (RECYCLE, W7); store F09. PROVISIONAL (ứng viên, chờ ba quyết).

### C-038 — Recycle: timing — recycle run bắt đầu khi carrier quay lại tìm đường chuyền về, không phải khi đợt tấn công còn sống
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Support gần (§1.2) — mode RECYCLE (§5.2)
- **Nhiệm vụ:** ☐ Recycle run chỉ bắt đầu khi carrier quay lại / bị áp sát ở final-third và tìm đường chuyền về; không chạy về sớm khi đợt tấn công còn sống.
- **Conditions:** Carrier quay lại dưới áp lực ở final-third.
- **Thành công (đo được):** Option recycle có sẵn đúng lúc carrier quay lại (đếm số lần); không có chuyền ép vào block khi đã có option recycle.
- **Engine mapping:** NEW: mode RECYCLE + trigger (carrier quay lại). Vòng: L9.
- **Nguồn:** Spec §5.2 (RECYCLE); store F03, F09. PROVISIONAL.

## A8. DECOY (C-039–C-041) — mục đích, không phải mode §5.2

### C-039 — [DECOY] Winger mồi nhử kéo hậu vệ biên ra, mở lane trong cho số 10
- **Phase:** Progression (§2.2)
- **Vai trò:** Decoy / overlap (§1.2)
- **Nhiệm vụ:** ☐ Winger chạy mồi nhử kéo hậu vệ biên đối phương ra khỏi vị trí, mở lane trong cho số 10 nhận bóng — chạy để kéo người, không nhất thiết nhận bóng.
- **Conditions:** Hậu vệ biên đối phương kèm chặt winger.
- **Thành công (đo được):** Lane trong mở ra (đo bằng vị trí hậu vệ biên; ngưỡng BLANK); số 10 nhận bóng ở lane trong (đếm số lần). Run không nhận bóng vẫn tính là chạy đúng nếu lane mở.
- **Engine mapping:** NEW: cờ mục đích DECOY trên HOLD_WIDTH/RUN_IN_BEHIND (L9) — engine hiện chỉ đo run bằng "có nhận bóng không", chưa đo "có kéo được người không". Cần cờ kỳ vọng theo file 54 (kỳ vọng: hậu vệ bị kéo ra).
- **Nguồn:** Spec §2.3 (LB-2, cơ chế) + §1.2 (decoy); file 86 LB-2; store J03, F01. PROVISIONAL (1 nguồn).

### C-040 — [DECOY] Chồng biên (overlap) kéo hậu vệ biên ra, mở khe trong cho số 10 dứt điểm/chuyền tiếp
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Decoy / overlap (§1.2)
- **Nhiệm vụ:** ☐ Hậu vệ biên chồng biên làm mồi nhử kéo hậu vệ biên đối phương ra, mở khe trong cho số 10 dứt điểm hoặc chuyền tiếp — không nhất thiết nhận bóng.
- **Conditions:** Hậu vệ biên đối phương bị kéo ra bởi chồng biên (LB-2). Nếu hậu vệ không bị kéo → quay về LB-1.
- **Thành công (đo được):** Khe trong mở ra (đo bằng vị trí hậu vệ biên; ngưỡng BLANK); số 10 nhận bóng ở khe trong (đếm số lần). Run không nhận bóng vẫn tính là chạy đúng nếu khe mở.
- **Engine mapping:** NEW: overlap decoy run trong `offball.ts` — mục đích của run là kéo người, không phải nhận bóng (cần cờ kỳ vọng file 54). Vòng: L9.
- **Nguồn:** Spec §2.3 (LB-2) + §3 LB-2; file 86 LB-2; store J03, F01. PROVISIONAL (1 nguồn).

### C-041 — [DECOY] Runner phản công kéo CB đang lùi về ra khỏi lane chính
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Decoy / overlap (§1.2)
- **Nhiệm vụ:** ☐ Trong phản công, một runner chạy kéo trung vệ đang lùi về của đối phương ra khỏi lane chính để carrier hoặc runner thứ hai có lane trống.
- **Conditions:** Phản công đang chạy, trung vệ đối phương lùi về trong lane chính. Cửa sổ transition: Q5 MỞ.
- **Thành công (đo được):** Lane chính mở ra cho carrier/runner thứ hai (đo bằng vị trí CB; ngưỡng BLANK); run không nhận bóng vẫn tính là chạy đúng nếu lane mở.
- **Engine mapping:** NEW: cờ mục đích DECOY (L9). Vòng: L9.
- **Nguồn:** Spec §2.4 (TR-1) + §1.2 (decoy); file 86 TR-1; store J03, G02. PROVISIONAL. **Q5 MỞ.**

---

# BLOCK B — Rest defence + Cover (C-042–C-055)

## B1. REST_DEFENCE (C-042–C-051)

### C-042 — Rest defence: giữ cấu trúc phía sau bóng trong build-up (3-2-5)
- **Phase:** Build-up (§2.1, shape 3-2-5)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Trong build-up, các cầu thủ phía sau bóng (3 CB + 2 pivot) giữ vị trí goal-side làm rest defence, không dâng lên cùng bóng.
- **Conditions:** Đội mình build-up. Số người tối thiểu cho rest defence ở shape 3-2-5 — BLANK (file 86 lỗ hổng 1, vẫn mở; chỉ D5 có số người cụ thể, cho 3 CB khi tấn công vòng cấm).
- **Thành công (đo được):** RD-(a) số người goal-side visible + RD-(b) số người ở làn sút/bọc lót được ghi mỗi tick (spec §4.4 — ghi HAI số, không ghi một số); số đông goal-side ≠ có cover ở làn sút.
- **Engine mapping:** Role mapping theo phase (có sẵn — `roleInPossession`/`roleOutOfPossession` trong `team-roles.ts`; shape 3-2-5 chỉ tồn tại ở file 55 + fixture, chưa có dạng hằng số code); NEW: RD counter RD-(a)/RD-(b) trong `sim.ts` + event log. Vòng: L9/L10.
- **Nguồn:** Spec §2.1 + §4.4; file 86 (lỗ hổng 1); store D09, I07. PROVISIONAL (BLANK số người cho 3-2-5).

### C-043 — Rest defence: giữ goal-side + làn sút khi bóng luân chuyển trong build-up
- **Phase:** Build-up (§2.1)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Khi bóng luân chuyển trong build-up, các cầu thủ rest defence giữ goal-side + cover làn sút, không chạy lên theo bóng.
- **Conditions:** Bóng luân chuyển ở tuyến dưới. Cự ly rest defence cách cầu môn — BLANK.
- **Thành công (đo được):** RD-(b) ≥ 2 ở thời điểm presence (tham chiếu duy nhất đo được: peak 1380, RD-(a) ~3–4, RD-(b) ~2–3 — số ở thời điểm PRESENCE, không phải thời điểm sút; ngưỡng chốt vẫn BLANK, cần đo thêm).
- **Engine mapping:** NEW: RD counter + ràng buộc §5.3.3 (rest defence tối thiểu) trong target function. Vòng: L9.
- **Nguồn:** Spec §4.4 + §5.3 (ràng buộc 3); file 86 (P2-3, peak 1380); store D09, I07. PROVISIONAL.

### C-044 — Rest defence: giữ hàng sau khi đội dâng lên progression (3-2-5)
- **Phase:** Progression (§2.2, shape 3-2-5)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Khi đội dâng lên progression, hàng sau (3 CB + pivot) ở lại goal-side giữ rest defence, không dâng theo đợt tấn công.
- **Conditions:** Đội mình progression. Số người tối thiểu cho 3-2-5 — BLANK (xem C-042).
- **Thành công (đo được):** RD-(a)/RD-(b) được duy trì trong suốt progression (ghi 2 số mỗi tick; ngưỡng BLANK).
- **Engine mapping:** NEW: RD counter trong `sim.ts`. Vòng: L9.
- **Nguồn:** Spec §2.2 + §4.4; store D09, I07. PROVISIONAL.

### C-045 — Rest defence: luân chuyển — khi một CB bước lên thì có người lùi xuống giữ số RD
- **Phase:** Progression (§2.2)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Khi một CB bước lên (A3: tạo lợi thế số ở giữa sân khi đối thủ kèm người), một đồng đội khác lùi xuống lấp vị trí để số người rest defence không giảm.
- **Conditions:** CB bước lên khi đối thủ kèm người (A3).
- **Thành công (đo được):** Số RD không giảm khi CB bước lên (đếm RD-(a) trước/sau khi CB bước lên).
- **Engine mapping:** NEW: RD rotation (I05 — luân chuyển lấp vị trí) trong `team-roles.ts`/`offball.ts`. Vòng: L9.
- **Nguồn:** Spec §2.1 (A3) + §1.2 (cover); file 86 A3; store I05, I07. PROVISIONAL (1 nguồn).

### C-046 — Rest defence: 3 CB khi tấn công vòng cấm — 2 giữ vị trí + 1 tổ chức/bọc lót (D5)
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Khi đội mình tấn công vòng cấm, giữ 3 CB phía sau bóng: 2 CB giữ vị trí + 1 CB tổ chức/bọc lót.
- **Conditions:** Đội mình tấn công vòng cấm (D5). Đây là rest defence DUY NHẤT có số người cụ thể trong toàn bộ dossier (file 86) — số 3 CB này được phép dùng (không phải số bịa).
- **Thành công (đo được):** 3 CB goal-side tại thời điểm tấn công vòng cấm (đếm số lần đủ 3 CB); khi mất bóng → 3 CB trở thành hàng thủ đầu tiên chống phản công.
- **Engine mapping:** NEW: RD 3-CB shape trong `team-roles.ts` (phase shape 2-2-6 + RD 3 CB). Vòng: L9.
- **Nguồn:** Spec §2.6 (D5) + §3 D5 + §4.4; file 86 D5; store D09, I07. PROVISIONAL (1 nguồn — nhưng số 3 CB là số duy nhất có trong dossier).

### C-047 — Rest defence: CẢNH BÁO W-1 — không để chỉ còn 1 pivot trước hàng thủ khi hậu vệ biên dâng cao
- **Phase:** Organised attack / final-third (§2.3)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Khi hậu vệ biên dâng cao + pivot bị kéo về phía bóng, KHÔNG để rest defence mỏng chỉ còn 1 tiền vệ phòng ngự trước hàng thủ — cấu trúc này thủng lưới từ trả ngược (W-1 là CẢNH BÁO, không phải mẫu để engine sinh ra).
- **Conditions:** Hậu vệ biên dâng cao + pivot bị kéo về phía bóng.
- **Thành công (đo được):** RD-(b) ≥ 2 được duy trì; nếu cấu trúc mỏng như W-1 thì engine ghi cờ cảnh báo (không sinh ra cấu trúc này làm mẫu). V4 — RD-(a)/RD-(b) tại thời điểm sút.
- **Engine mapping:** NEW: W-1 thin-RD check — ghi cờ, không phải run (flag trong event log, không phải target di chuyển). Vòng: L9.
- **Nguồn:** Spec §2.6 (W-1) + §3 W-1; file 86 W-1; store D09, I07. PROVISIONAL (pattern cảnh báo).

### C-048 — Rest defence: giữ RD phía sau phản công của mình (đề phòng phản công ngược)
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Trong phản công, các cầu thủ phía sau bóng giữ RD-(a)/RD-(b) để đề phòng phản công ngược nếu phản công thất bại.
- **Conditions:** Phản công đang chạy. Cửa sổ transition: Q5 MỞ.
- **Thành công (đo được):** RD được duy trì trong suốt phản công (ghi 2 số mỗi tick; ngưỡng BLANK).
- **Engine mapping:** NEW: RD counter trong `sim.ts`. Vòng: L9.
- **Nguồn:** Spec §2.4 (TR-1) + §4.4; store D09, I07. PROVISIONAL. **Q5 MỞ.**

### C-049 — Rest defence: tuyến RD không dâng lên cùng phản công, ở lại goal-side
- **Phase:** Attacking transition (§2.4)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Tuyến rest defence không dâng lên cùng phản công — ở lại phía sau bóng, giữ goal-side.
- **Conditions:** Phản công đang chạy. Khoảng cách tuyến RD giữ sau bóng — BLANK (cần đo).
- **Thành công (đo được):** Tuyến RD ở phía sau bóng trong suốt phản công (đo vị trí so với bóng; ngưỡng BLANK).
- **Engine mapping:** NEW: RD hold — ràng buộc §5.3.3 trong target function (ưu tiên 1 trong §5.4). Vòng: L9.
- **Nguồn:** Spec §5.3 (ràng buộc 3) + §2.4; store D09. PROVISIONAL. **Q5 MỞ.**

### C-050 — Rest defence: sau mất bóng, 2 CB + 3 tiền vệ (2-3-5) thành hàng thủ đầu tiên
- **Phase:** Defensive transition (§2.5, shape 2-3-5)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Ngay sau mất bóng, rest defence lúc này chỉ còn 2 CB + 3 tiền vệ — họ trở thành hàng thủ đầu tiên chống phản công của đối phương.
- **Conditions:** Mất bóng, đối phương phản công.
- **Thành công (đo được):** 2 CB + 3 tiền vệ goal-side tại thời điểm mất bóng (đếm số lần đủ 5 người); đối phương không có lane trống vào vòng cấm.
- **Engine mapping:** Role mapping theo phase (có sẵn — `roleInPossession`/`roleOutOfPossession` trong `team-roles.ts`; shape 2-3-5 chỉ tồn tại ở file 55 + fixture, chưa có dạng hằng số code); NEW: RD counter trong DT. Vòng: L9.
- **Nguồn:** Spec §2.5 (shape 2-3-5) + §4.4; file 55; store D09, I06. PROVISIONAL.

### C-051 — Rest defence: ghi RD-(a) + RD-(b) tại mỗi cú sút của đối phương trong defensive transition
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Rest defence (§1.2)
- **Nhiệm vụ:** ☐ Tại mỗi cú sút của đối phương sau khi đội mình mất bóng, ghi 2 số RD-(a) goal-side visible + RD-(b) lane cover (đo từ góc rộng/tactical cam).
- **Conditions:** Đối phương sút sau khi đội mình mất bóng. RD-(a)/RD-(b) của City tại thời điểm sút của cả 4 bàn = BLANK (camera broadcast crop vào final-third, cầu thủ phía sau bóng ngoài frame; ngoài frame = UNKNOWN).
- **Thành công (đo được):** V4 — RD-(a) + RD-(b) được ghi tại mọi cú sút của đối phương (ngưỡng chốt BLANK; tham chiếu duy nhất: peak 1380 presence RD-(a) ~3–4, RD-(b) ~2–3).
- **Engine mapping:** NEW: RD counter + event logging tại mỗi cú sút (`sim.ts` shot event + RD snapshot). Vòng: L9.
- **Nguồn:** Spec §4.4 + §6 V4; file 86 (P2-3); store D09. PROVISIONAL.

## B2. COVER (C-052–C-055)

### C-052 — Cover: người thứ hai không lao vào bóng cùng presser đầu tiên, mà cắt hướng thoát + bọc lót
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Cover (§1.2)
- **Nhiệm vụ:** ☐ Sau mất bóng, người thứ hai KHÔNG chạy thẳng vào bóng cùng lúc với presser đầu tiên — chạy cắt hướng thoát của carrier đối phương, rồi cùng giảm tốc + hạ trọng tâm vào tư thế side-on containment.
- **Conditions:** Mất bóng, presser đầu tiên đã commit (GP-1). Ngưỡng 5 m cho coordinated press (file 34: 2+ presser trong 5 m) — ở 360p/1fps không đo được mét, P2-4 giữ ở mức định tính "2 người cùng kẹp" cho tới khi có nguồn đo mét — Q3 MỞ.
- **Thành công (đo được):** Hướng thoát bị cắt (đo bằng vị trí người thứ hai so với lane thoát; ngưỡng BLANK); presser có cover phía sau (GSR: cover hiện diện 57% — số tham chiếu, không phải ngưỡng chốt).
- **Engine mapping:** Có sẵn một phần: `sim.ts` Covering state + drop 2 m (Stage E pre-pass `backLineEngaged`, sim.ts:1115–1129, 1304–1312), chỉ cho hàng thủ. Thiếu (NEW, L7): mode COVER §5.2 — cắt hướng thoát + side-on containment (OP-3) + cover ngoài hàng thủ + luân chuyển I05. Vòng: L7 (pressing gate).
- **Nguồn:** Spec §4.2 + §2.5 (GP-1); file 86 GP-1; store I01, I02, I06; GSR §4.2. PROVISIONAL. **Q3 MỞ.**

### C-053 — Cover: khi presser bị vượt qua, người bọc lót giữ zone (guard) thay vì đuổi theo người (mark)
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Cover (§1.2)
- **Nhiệm vụ:** ☐ Khi presser bị vượt qua, người bọc lót giữ zone goal-side (guard) giữa presser và cầu môn mình, không đuổi theo người (mark) để tránh bị kéo khỏi vị trí.
- **Conditions:** Presser bị vượt qua. Khoảng cách bọc lót sau presser — BLANK.
- **Thành công (đo được):** Người bọc lót ở goal-side giữa bóng và cầu môn mình (đo vị trí; ngưỡng BLANK); không có khoảng trống ở zone vừa bỏ.
- **Engine mapping:** Có sẵn một phần: Guard/Mark đã tồn tại ở mức role (`team-roles.ts` — `Guard`/`Mark` trong type TeamRole; `roleOutOfPossession` trả Guard cho DM, Mark cho MF) và mức defState (`Guarding` sim.ts:1320, `Marking` sim.ts:1327). Thiếu (NEW, L7): hành vi cover chọn guard thay vì mark khi presser bị vượt qua — mode COVER §5.2. Vòng: L7.
- **Nguồn:** Spec §4.2 + §1.2 (cover); store I04, I01. PROVISIONAL.

### C-054 — Cover: trong khối 4-4-2, người bọc lót ở sau presser giữ shape
- **Phase:** Organised defence (§2.6, shape 4-4-2)
- **Vai trò:** Cover (§1.2)
- **Nhiệm vụ:** ☐ Trong khối phòng ngự tổ chức 4-4-2, khi một presser commit, người bọc lót đứng sau presser đó, giữ hình khối chung nhờ vị trí hỗ trợ (D1).
- **Conditions:** Phòng ngự tổ chức, presser commit. Khoảng cách bọc lót — BLANK.
- **Thành công (đo được):** Shape 4-4-2 được giữ (đo spread; ngưỡng BLANK); không có khoảng trống sau presser.
- **Engine mapping:** Có sẵn một phần: `sim.ts` Covering state + drop 2 m (Stage E pre-pass `backLineEngaged`, sim.ts:1115–1129, 1304–1312), chỉ cho hàng thủ. Thiếu (NEW, L7): mode COVER §5.2 — cắt hướng thoát + side-on containment (OP-3) + cover ngoài hàng thủ + luân chuyển I05. Vòng: L7.
- **Nguồn:** Spec §2.6 (D1) + §4.2; file 86 D1; store I01, I02, D08. PROVISIONAL (1 nguồn).

### C-055 — Cover: luân chuyển — khi A đi bọc lót thì có người lấp vị trí của A
- **Phase:** Organised defence (§2.6)
- **Vai trò:** Cover (§1.2)
- **Nhiệm vụ:** ☐ Khi một cầu thủ rời vị trí đi bọc lót, một đồng đội khác xoay vào lấp vị trí vừa bỏ để không để lại lỗ hổng.
- **Conditions:** Cover được kích hoạt (presser commit).
- **Thành công (đo được):** Không có lỗ hổng ở vị trí người bọc lót vừa rời (đo bằng khoảng trống/vị trí đối phương; ngưỡng BLANK).
- **Engine mapping:** Có sẵn một phần: `sim.ts` Covering state + drop 2 m (Stage E pre-pass `backLineEngaged`, sim.ts:1115–1129, 1304–1312), chỉ cho hàng thủ. Thiếu (NEW, L7): mode COVER §5.2 — luân chuyển cover I05 (người lấp vị trí của người đi bọc lót) + cover ngoài hàng thủ. Vòng: L7.
- **Nguồn:** Spec §1.2 (cover) + §4.2; store I05, I01. PROVISIONAL.

---

# BLOCK C — Mode phòng ngự quanh carrier đối phương (C-056–C-069)

## C1. JOCKEY (C-056–C-059)

### C-056 — Jockey: hậu vệ lùi theo carrier phản công thay vì lao vào tắc bóng
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Presser gần nhất — mode JOCKEY (§5.2)
- **Nhiệm vụ:** ☐ Khi carrier đối phương phản công chạy về phía mình và chưa lộ bóng, hậu vệ lùi theo carrier giữ khoảng cách, không lao vào tắc bóng ngay.
- **Conditions:** Carrier đối phương chạy về phía hậu vệ, chưa lộ bóng / còn che bóng tốt. Trigger chuyển từ jockey sang tắc bóng ("lộ bóng") — BLANK ở mức đo (C4 cắt cảnh trước khi khoảnh khắc này xảy ra) — Q1 MỞ.
- **Thành công (đo được):** V5 — tỉ lệ episode jockey gần số thật 41% episode (vận tốc đóng 0,16 m/s); V6 — tỉ lệ quãng đường trong bán kính press gần số thật 14,8% (hiện engine 38%, gấp 2,6 lần).
- **Engine mapping:** NEW: mode JOCKEY — hiện `sim.ts` assignEffort cho presser chạy thẳng vào bóng (sai so với trận thật). Vòng: L7 (pressing gate).
- **Nguồn:** Spec §4.1 (mode 1) + §6 V5/V6 + §1.4; GSR §4.1; store G01, G03. Số đo thật (41%, 0,16 m/s, 14,8%). **Q1 MỞ.**

### C-057 — Jockey: giảm tốc + hạ trọng tâm khi áp sát carrier, không giữ nguyên tốc độ tới lúc chạm người
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Presser gần nhất — mode JOCKEY (§5.2)
- **Nhiệm vụ:** ☐ Presser giảm tốc + hạ trọng tâm khi tới gần carrier (OP-1, OP-3), không giữ nguyên tốc độ chạy thẳng vào người nhận.
- **Conditions:** Presser đang đóng vào carrier. Tốc độ giảm bao nhiêu — BLANK (cần đo từ tracking thật).
- **Thành công (đo được):** Giảm tốc quan sát được trước khi tiếp xúc (đo từ tracking; tỉ lệ giảm tốc BLANK, cần đo).
- **Engine mapping:** NEW: trạng thái deceleration khi áp sát (spec §5.5 — engine hiện chưa có; cần mô hình tăng tốc L8 accel ramp). Vòng: L7/L8.
- **Nguồn:** Spec §4.1 (deceleration) + §5.5; movement OP-1, OP-3; store G03. PROVISIONAL.

### C-058 — Jockey: trong khối 4-4-2, hậu vệ jockey carrier ở giữa sân không rời shape
- **Phase:** Organised defence (§2.6, shape 4-4-2)
- **Vai trò:** Presser gần nhất — mode JOCKEY (§5.2)
- **Nhiệm vụ:** ☐ Trong khối phòng ngự tổ chức, hậu vệ jockey carrier đối phương ở giữa sân, giữ khoảng cách và giữ shape — không lao ra khỏi khối.
- **Conditions:** Carrier đối phương ở giữa sân, khối đã set. Trigger jockey → tắc bóng — BLANK — Q1 MỞ.
- **Thành công (đo được):** V5/V6 — tỉ lệ jockey gần 41%; tỉ lệ quãng đường trong bán kính press gần 14,8%; shape giữ ngoài 25 m (mô tả từ đo tracking, chưa phải ngưỡng chốt — V12).
- **Engine mapping:** NEW: mode JOCKEY. Vòng: L7.
- **Nguồn:** Spec §4.1 + §6 V5/V6; GSR §4.1 (41%) + §4.4 (14,8%); store G01. Số đo thật. **Q1 MỞ.**

### C-059 — Jockey: chờ carrier lộ bóng mới tắc — không lao vào khi carrier còn che bóng tốt
- **Phase:** Organised defence (§2.6)
- **Vai trò:** Presser gần nhất — mode JOCKEY (§5.2)
- **Nhiệm vụ:** ☐ Khi carrier còn che bóng tốt (thân người che bóng, xem C4/pass3-C4), presser jockey chờ sai lầm thay vì tắc ngay; chỉ tắc khi carrier lộ bóng (chạm dài, quay lưng, hết đường).
- **Conditions:** Carrier che bóng tốt. Trigger "lộ bóng" — BLANK ở mức đo — Q1 MỞ.
- **Thành công (đo được):** Không có pha lao vào tắc bóng khi carrier còn che bóng tốt (đo tỉ lệ tắc bóng thất bại; ngưỡng BLANK).
- **Engine mapping:** NEW: jockey → tackle trigger — cần tín hiệu "bóng lộ" (engine hiện không có). Vòng: L7.
- **Nguồn:** Spec §4.5 + §3 (C4); movement pass3-C4 (carrier #22 giữ bóng bằng thân người, dispossession = 0); store G01, G03. PROVISIONAL. **Q1 MỞ.**

## C2. BACK_PRESSURE (C-060–C-063)

### C-060 — Back-pressure: bám sau lưng/bên carrier, giữ carrier lại chờ sai lầm (không tự thắng bóng)
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Presser gần nhất — mode BACK_PRESSURE (§5.2)
- **Nhiệm vụ:** ☐ Khi carrier quay lưng về phía cầu môn mình hoặc đang che bóng, presser bám sau lưng/bên carrier, giữ carrier trong tầm kiểm soát, chờ carrier lộ bóng — không lao vào tắc ngay.
- **Conditions:** Carrier quay lưng / che bóng (T2). Trigger bắt đầu back-pressure — BLANK (chuỗi bắt đầu khi presser đã ở sau lưng) — Q1 MỞ.
- **Thành công (đo được):** Carrier bị giữ lại (không tiến triển) mà không cần tắc bóng; dispossession trong episode T2 = 0 — back-pressure KHÔNG tự thắng bóng, chỉ giữ carrier lại (P2-4 §5.2). Đếm số lần carrier bị giữ.
- **Engine mapping:** NEW: mode BACK_PRESSURE. Vòng: L7.
- **Nguồn:** Spec §4.1 (mode 2) + §3 T2; P2-4 §5.2; store G02. Hành vi quan sát được (1 episode + 1 episode chi tiết 5fps).

### C-061 — Back-pressure: sau khi bị qua mặt / plant sai thì mất 1–2 nhịp hồi phục mới đuổi lại được
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Presser gần nhất — mode BACK_PRESSURE (§5.2)
- **Nhiệm vụ:** ☐ Khi hậu vệ plant sai thời điểm → thân chúi trước, chân bước hụt → mất 1–2 nhịp hồi phục (quay hông chậm) trước khi đuổi lại được — không đổi hướng tức thì.
- **Conditions:** Hậu vệ bị qua mặt / plant sai thời điểm (G2-A). Số tick hồi phục chính xác — BLANK (cần đo).
- **Thành công (đo được):** Nhịp hồi phục 1–2 nhịp quan sát được sau khi bị qua mặt (đo từ tracking; số tick BLANK).
- **Engine mapping:** NEW: trạng thái mất thăng bằng + hồi phục (spec §5.5 — engine hiện cho cầu thủ đổi hướng tức thì, sai). Vòng: L7/L8.
- **Nguồn:** Spec §4.1 (lỡ đà/mất thăng bằng) + §5.5; movement G2-A; store G12. PROVISIONAL.

### C-062 — Back-pressure: trong khối phòng ngự, presser sau lưng carrier giữ carrier trong khi shape compact
- **Phase:** Organised defence (§2.6)
- **Vai trò:** Presser gần nhất — mode BACK_PRESSURE (§5.2)
- **Nhiệm vụ:** ☐ Trong khối phòng ngự, presser bám sau lưng/bên carrier ở giữa sân, giữ carrier trong tầm kiểm soát trong khi shape vẫn compact.
- **Conditions:** Carrier che bóng ở giữa sân.
- **Thành công (đo được):** Carrier bị giữ lại, shape compact được giữ (đo spread; ngưỡng BLANK).
- **Engine mapping:** NEW: mode BACK_PRESSURE. Vòng: L7.
- **Nguồn:** Spec §4.1 (mode 2); store G02. PROVISIONAL.

### C-063 — Back-pressure: bước tiếp theo là TACKLE khi carrier lộ bóng — trigger này chưa quan sát được
- **Phase:** Organised defence (§2.6)
- **Vai trò:** Presser gần nhất — mode BACK_PRESSURE (§5.2)
- **Nhiệm vụ:** ☐ Khi carrier lộ bóng (chạm dài, quay lưng, hết đường), presser chuyển từ back-pressure sang tắc bóng — nhưng khoảnh khắc này chưa quan sát được trong C4 (cắt cảnh), nên trigger "lộ bóng" vẫn BLANK ở mức đo.
- **Conditions:** Carrier lộ bóng. Trigger chính xác — BLANK — Q1 MỞ (cần clip liên tục để tìm tín hiệu khởi phát).
- **Thành công (đo được):** Tắc bóng chỉ xảy ra sau khi carrier lộ bóng (đếm số lần tắc bóng có/không có lộ bóng trước đó); trigger được ghi lại khi quan sát được.
- **Engine mapping:** NEW: tackle trigger — BLANK, không bịa tham số để lấp (spec §7.2). Vòng: L7 (sau khi Q1 có đáp án).
- **Nguồn:** Spec §4.5 + §3 (C4, ghi chú); movement pass3-C4; store G02, G03. PROVISIONAL. **Q1 MỞ.**

## C3. CONTAIN (C-064–C-067)

### C-064 — Contain: giữ shape goal-side, dịch thành khối theo bóng, không press-out
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Đội không bóng — mode CONTAIN (§5.2)
- **Nhiệm vụ:** ☐ Sau mất bóng, đội không bóng giữ shape goal-side, dịch thành khối theo bóng — không lao lên press (press-out = 0 trong window).
- **Conditions:** Đối phương giữ bóng ở giữa sân, bóng dịch ngang/về giữa sân. Bằng chứng: Liverpool containment f300–f310 (City BUILD-UP giữa sân, cụm đỏ goal-side dịch thành khối theo bóng, press-jump = 0).
- **Thành công (đo được):** Shape dịch thành khối theo bóng; press-jump = 0 trong window 6–11 s (đo được: đội không bóng có thể giữ shape mà KHÔNG press suốt một window 6–11 s).
- **Engine mapping:** NEW: mode CONTAIN — engine hiện KHÔNG có contain posture (GSR G6: engine không có contain, pressDist 38% vs thật 14,8%). Vòng: L7 (pressing gate).
- **Nguồn:** Spec §4.3 + §3 (contain); P2-4; GSR §4.3 (spells) + §5 (G6); store G02, I06. Hành vi quan sát được (f300–f310). **Mở rộng:** CONTAIN→DT vượt dòng "Khi nào dùng" của §5.2 (bằng chứng contain f300–f310 không được spec gắn nhãn phase DT).

### C-065 — Contain: đo contain spell — hậu vệ goal-side 5–15 m từ carrier ≥1 s, không bao giờ vào <5 m
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Đội không bóng — mode CONTAIN (§5.2)
- **Nhiệm vụ:** ☐ Ghi contain spell: một hậu vệ goal-side cách carrier 5–15 m trong ≥1 s và không bao giờ vào <5 m — spell này là "giữ cự ly", không phải press.
- **Conditions:** Đối phương giữ bóng ở giữa sân. Dải 5–15 m là định nghĩa đo của GSR (không phải ngưỡng chốt engine); ngưỡng 5 m file 34 giữ ở mức định tính cho tới khi có nguồn đo mét — Q3 MỞ.
- **Thành công (đo được):** Tỉ lệ spells/episodes gần số thật 0,74 (GSR: 105 spells vs 141 episodes; 75% coordinated (spells); 60% episode mở với 1 presser (episodes — khác mẫu số, chỉ để tham chiếu)).
- **Engine mapping:** NEW: mode CONTAIN + spell counter trong event log. Vòng: L7.
- **Nguồn:** Spec §4.3 + §6 (V6); GSR §4.3; store I06. Số đo GSR. **Q3 MỞ.**

### C-066 — Contain: deep block — cụm goal-side sát vòng cấm/arc, press-out = 0
- **Phase:** Organised defence (§2.6)
- **Vai trò:** Đội không bóng — mode CONTAIN (§5.2)
- **Nhiệm vụ:** ☐ Khi đối phương probing ở final-third, đội không bóng giữ cụm goal-side sát vòng cấm/arc, khép nhẹ (T3), không press-out.
- **Conditions:** Đối phương ở final-third / gần arc, probing. Bằng chứng: City deep block f5395–f5405 (cụm xanh goal-side sát vòng cấm/arc suốt 11 frame, press-out = 0).
- **Thành công (đo được):** Goal-side shape + T3 khép nhẹ, press-out = 0 (đếm số lần press-out trong final-third probing).
- **Engine mapping:** NEW: mode CONTAIN. Vòng: L7.
- **Nguồn:** Spec §4.3 + §3 T3; P2-4; store G02. Hành vi quan sát được (f5395–f5405).

### C-067 — Contain: presence không phải press — bóng ở arc/final-third chỉ cho ra goal-side shape, không cho ra press-out
- **Phase:** Organised defence (§2.6)
- **Vai trò:** Đội không bóng — mode CONTAIN (§5.2)
- **Nhiệm vụ:** ☐ Khi bóng ở vùng arc/final-third, đội không bóng chỉ tạo goal-side shape + T3 khép nhẹ — KHÔNG sinh press-out hay swarm từ presence (sự hiện diện của bóng) alone.
- **Conditions:** Bóng ở arc/final-third, đối phương probing (P2-4 N2). Trigger press-out — BLANK — Q1 MỞ.
- **Thành công (đo được):** Không có press-out nào sinh ra chỉ từ presence (đếm số lần press-out/trận; V11 — press-out sinh ra phải ghi nhãn GIẢ ĐỊNH).
- **Engine mapping:** NEW: phân biệt presence vs press trong pressing gate (L7) + ràng buộc §5.3.6 (presser không rời shape khi chưa có trigger).
- **Nguồn:** Spec §4.3 (N2) + §5.3 (ràng buộc 6); P2-4 N2; store G01. Hành vi quan sát được. **Q1 MỞ.**

## C4. TRACK_BACK (C-068–C-069)

### C-068 — Track back: chạy chậm về giữ shape sau mất bóng, thân hướng về phía bóng, mắt nhìn bóng
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Đội không bóng — mode TRACK_BACK (§5.2)
- **Nhiệm vụ:** ☐ Sau mất bóng, cầu thủ chạy chậm về giữ shape (tốc độ vừa, thân hướng về phía bóng, mắt nhìn bóng) — khác pressing (hướng về bóng, tốc độ cao) và khác chạy chỗ tấn công.
- **Conditions:** Mất bóng, đội mình chưa tổ chức lại (L2-5). Tốc độ tracking back — BLANK.
- **Thành công (đo được):** Cầu thủ về đúng vị trí shape (đo vị trí so với Shape(phase); ngưỡng BLANK); phân biệt được track-back vs pressing bằng hướng thân + tốc độ (cần trạng thái backpedal — spec §5.5).
- **Engine mapping:** NEW: mode TRACK_BACK trong `offball.ts`/`sim.ts` — cần trạng thái "lùi, mặt hướng bóng" (backpedal, spec §5.5). Vòng: L7.
- **Nguồn:** Spec §2.5 (L2-5) + §5.2 (TRACK_BACK); movement L2-5; store F08, G02. PROVISIONAL (1 nguồn).

### C-069 — Track back: lùi về kèm khu vực 4-4-2 khi đối thủ triển khai thành công qua tuyến pressing
- **Phase:** Defensive transition (§2.5)
- **Vai trò:** Đội không bóng — mode TRACK_BACK (§5.2)
- **Nhiệm vụ:** ☐ Khi đối thủ triển khai thành công qua tuyến pressing, đội pressing chuyển từ kèm người sang kèm khu vực 4-4-2 và lùi về tổ chức lại.
- **Conditions:** Đối thủ triển khai thành công qua tuyến pressing (PR-4).
- **Thành công (đo được):** Đội về 4-4-2 kèm khu vực ổn định (đo shape theo file 55); sau đó chuyển sang organised defence (§2.6).
- **Engine mapping:** Role mapping theo phase (có sẵn — `roleInPossession`/`roleOutOfPossession` trong `team-roles.ts`; shape 4-4-2 chỉ tồn tại ở file 55 + fixture, chưa có dạng hằng số code); NEW: trigger PR-4 (khi nào thì bỏ pressing về 4-4-2). Vòng: L7/L10.
- **Nguồn:** Spec §2.5 (PR-4) + §4.5; file 86 PR-4; store G04, E02. PROVISIONAL (1 nguồn).

---

# BLOCK D — Dạng tính toán + nghiệm thu (C-070–C-100)

## D1. Target mỗi tick — 8 input của công thức §5.1 gộp thành 6 item (C-070–C-075)

### C-070 — Target tính lại mỗi tick theo vị trí carrier + bóng (input 1+2 gộp)
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (target function)
- **Nhiệm vụ:** ☐ Mỗi tick, target position của mỗi cầu thủ không bóng được tính lại từ vị trí carrier + bóng; carrier di chuyển thì target của mọi cầu thủ cập nhật theo — carrier là tín hiệu, không phải nền.
- **Conditions:** Mọi tick, mọi phase. Khi carrier đổi (chuyền/mất bóng/đoạt bóng), mọi target tính lại từ carrier mới — không giữ target cũ của carrier cũ.
- **Thành công (đo được):** Target thay đổi trong vòng 1 tick sau khi carrier di chuyển (đo bằng log target; không có target stale). Đây chính là lỗi anchor-target (chờ bóng tới rồi mới tính) mà ba đã chỉ ra.
- **Engine mapping:** NEW: target function per-tick trong `sim.ts`/`offball.ts` — hiện engine chỉ phát run mỗi decide (90 tick) + movement-loop drift; chưa có hàm target mỗi tick. Vòng: L9 (cùng với các mode mới).
- **Nguồn:** Spec §5.1 (công thức target) + §1.3 (nguyên tắc 1); store L01.

### C-071 — Target phụ thuộc phase của đội mình — mỗi đội đọc state của chính mình (input 3)
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (target function)
- **Nhiệm vụ:** ☐ Target của mỗi cầu thủ được tính từ phase của đội MÌNH (file 87 Luật 1) — cấm suy "vì đội A đang tấn công nên đội B đang ở state X"; state của đội B chỉ ghi từ dữ liệu của đội B.
- **Conditions:** Mọi tick. Hai đội không bao giờ cùng một phase state (state_A ≠ state_B luôn đúng).
- **Thành công (đo được):** Cặp phase (state_A, state_B) luôn bất đối xứng (đo bằng phase log; `chains/phase-of-play.js` đã throw khi 2 đội trùng state).
- **Engine mapping:** `chains/phase-of-play.js` (đã enforce) + `sim.ts` teamRole theo phase (có sẵn). Cần nối phase vào target function (mới).
- **Nguồn:** Spec §5.1 (input phase) + §1.3 (nguyên tắc 2); file 87 Luật 1; store C-phase.

### C-072 — Target phụ thuộc role của cầu thủ trong phase đó (input 4)
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (target function)
- **Nhiệm vụ:** ☐ Target được tính từ role của cầu thủ trong phase đó (file 52: position ≠ role; role đổi theo phase) — một cầu thủ đổi role khi carrier đổi vị trí hoặc phase đổi.
- **Conditions:** Mọi tick; khi carrier đổi vị trí hoặc phase đổi thì role tính lại.
- **Thành công (đo được):** Role gán cho mỗi cầu thủ khớp bảng role×phase (đo bằng log role; `team-roles.ts` roleInPossession).
- **Engine mapping:** `team-roles.ts` roleInPossession (có sẵn); `offball.ts` m1Direction đã nhận role — cần nối role vào target function cho cả 13 mode (mới).
- **Nguồn:** Spec §5.1 (input role) + §1.2 (role theo phase); file 52; store E01.

### C-073 — Target phụ thuộc shape của đội trong phase đó (input 5)
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (target function)
- **Nhiệm vụ:** ☐ Target được tính từ shape của đội trong phase đó — Shape(phase) theo file 55: build-up 3-2-5, progression 3-2-5, tấn công tổ chức 2-2-6 (phân rã 2-2-2/3-3/4-2/2-4), chuyển đổi phòng ngự 2-3-5, phòng ngự tổ chức 4-4-2.
- **Conditions:** Mọi tick. Class hàng 6 (2-2-2/3-3/4-2/2-4) đổi trong cùng một đợt tấn công — đo class theo từng đợt, không gán một class cố định cho cả phase.
- **Thành công (đo được):** Vị trí các cầu thủ khớp Shape(phase) (đo spread/width/depth theo phase; ngưỡng BLANK, cần đo từ trận thật).
- **Engine mapping:** Role mapping theo phase (có sẵn — `roleInPossession`/`roleOutOfPossession` trong `team-roles.ts`; shape theo phase chỉ tồn tại ở file 55 + fixture, chưa có dạng hằng số code); NEW: shape-constrained targets — target bị giới hạn bởi shape (anchor + shape). Vòng: L9.
- **Nguồn:** Spec §5.1 (input shape) + §2 (shape chuẩn); file 55; store C01, C05, C06.

### C-074 — Target phụ thuộc đối phương gần nhất + đồng đội gần nhất (input 6+7 gộp)
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (target function)
- **Nhiệm vụ:** ☐ Target được tính từ vị trí đối phương gần nhất (presser/marker) + vị trí đồng đội gần nhất — để giữ khoảng cách tối thiểu với đồng đội và tính tới presser gần nhất.
- **Conditions:** Mọi tick. Khoảng cách tối thiểu với đồng đội (mét) — BLANK, cần đo từ tracking thật.
- **Thành công (đo được):** Không có 2 cầu thủ không bóng chạy vào cùng một điểm/lane (§5.3 ràng buộc 2 — đếm số lần vi phạm/trận); khoảng cách tối thiểu được giữ (ngưỡng BLANK).
- **Engine mapping:** NEW: spacing input cho target function — hiện `offball.ts` laneClear chỉ kiểm tra ray chạy của runner (5 m, PROVISIONAL), chưa kiểm tra spacing đồng đội cho mọi target. Vòng: L9.
- **Nguồn:** Spec §5.1 (input đối phương + đồng đội) + §5.3 (ràng buộc 2); store D04, D07.

### C-075 — Target phụ thuộc tỉ số + thời gian còn lại — CHỈ khi đủ điều kiện file 87 §7 nhóm 5 (input 8)
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (target function)
- **Nhiệm vụ:** ☐ Target chỉ được điều chỉnh theo tỉ số + thời gian khi đủ đồng thời (a) tỉ số dẫn đủ, (b) thời gian cuối trận, (c) hành vi control quan sát được — thiếu (a) hoặc (b) thì BLANK, không điều chỉnh.
- **Conditions:** Đồng thời (a)+(b)+(c). Ngưỡng "đủ số bàn" + "còn bao nhiêu phút" — BLANK; ví dụ 4-0 hiệp hai / 3-0 phút 80 là ví dụ của ba, không phải ngưỡng cứng, KHÔNG gán vào trận City–Liverpool.
- **Thành công (đo được):** Điều chỉnh theo tỉ số/thời gian (tempo ↓, line ↓, press ↓, recycle ↑) chỉ xuất hiện khi đủ 3 điều kiện (đo bằng log điều chỉnh + điều kiện kèm theo).
- **Engine mapping:** NEW: game-state modulation (L10 game-state machine 2 lớp: tỉ số + thời gian); ngưỡng BLANK — không bịa số để lấp.
- **Nguồn:** Spec §5.1 (input tỉ số + thời gian) + §1.3 (nguyên tắc 6); file 87 §7; store K01, K02, B07, G09. PROVISIONAL.

## D2. Ràng buộc — 6 constraints của spec §5.3 (C-076–C-081)

### C-076 — Ràng buộc 1: không việt vị — kiểm tra việt vị trước khi cho runner chạy
- **Phase:** Mọi phase có run in behind
- **Vai trò:** Mọi runner (ràng buộc target function)
- **Nhiệm vụ:** ☐ Engine kiểm tra việt vị trước khi cho runner chạy — chạy vào vị trí việt vị thì mode đó vô hiệu.
- **Conditions:** Mọi run in behind (RUN_IN_BEHIND, THIRD_MAN, LATE_RUN).
- **Thành công (đo được):** 0 tình huống việt vị do run tạo ra (đếm số tình huống việt vị/trận — mục tiêu 2–3/trận); cờ việt vị deterministic (không dùng RNG).
- **Engine mapping:** `offball.ts` attackRunGate (M_GATE_M 0,55 m) + L6 AMEND-E §1 (bỏ `rng.chance(0.25)` ở `sim.ts:2192`, việt vị deterministic) + §3 run-delay DELAY_M 1,0 m — draft đã qua re-QC vòng 6, chờ L5c hạ cánh.
- **Nguồn:** Spec §5.3 (ràng buộc 1) + §2.2 (C3); FC27 queue L6 (AMEND-E).

### C-077 — Ràng buộc 2: giữ khoảng cách tối thiểu với đồng đội — 2 target trùng nhau thì 1 người đổi mode
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (ràng buộc target function)
- **Nhiệm vụ:** ☐ Hai cầu thủ không bóng không được chạy vào cùng một điểm/cùng một lane; nếu 2 target trùng nhau, một người đổi mode (ví dụ: một người RUN_IN_BEHIND, người kia HOLD_WIDTH).
- **Conditions:** Mọi tick. Khoảng cách tối thiểu (mét) — BLANK.
- **Thành công (đo được):** 0 lần 2 target trùng nhau/trận (đếm từ log target).
- **Engine mapping:** NEW: target-collision check trong target function (`offball.ts`/`sim.ts`). Vòng: L9.
- **Nguồn:** Spec §5.3 (ràng buộc 2); store D04, D07.

### C-078 — Ràng buộc 3: rest defence tối thiểu phía sau bóng — không dâng toàn đội lên mà không giữ rest defence
- **Phase:** Mọi phase tấn công
- **Vai trò:** Mọi cầu thủ tấn công (ràng buộc target function)
- **Nhiệm vụ:** ☐ Mọi lúc tấn công, phải có đủ người phía sau bóng giữ RD-(a) + RD-(b); engine không được dâng toàn đội lên mà không giữ rest defence — W-1 là cảnh báo cho cấu trúc này.
- **Conditions:** Mọi tick tấn công. Số người tối thiểu cho từng shape — BLANK, trừ D5 (3 CB khi tấn công vòng cấm).
- **Thành công (đo được):** RD tối thiểu được giữ mọi tick tấn công (ghi 2 số RD-(a)/RD-(b) mỗi tick; ngưỡng BLANK trừ D5).
- **Engine mapping:** NEW: RD minimum gate trong target function — ưu tiên 1 trong §5.4 (cao nhất). Vòng: L9.
- **Nguồn:** Spec §5.3 (ràng buộc 3) + §2.6 (W-1); file 86 D5, W-1; store D09.

### C-079 — Ràng buộc 4: không chạy vào lane sút của đồng đội
- **Phase:** Mọi phase có sút
- **Vai trò:** Mọi cầu thủ không bóng (ràng buộc target function)
- **Nhiệm vụ:** ☐ Cầu thủ không bóng không được đứng trong hành lang sút của carrier/shooter.
- **Conditions:** Sút sắp được thực hiện. Ràng buộc này là suy luận từ định nghĩa RD-(b), chưa có dossier nào đo trực tiếp — ghi rõ là suy luận, không phải bằng chứng.
- **Thành công (đo được):** 0 cú sút của đội mình bị chính đồng đội chặn (đếm/trận).
- **Engine mapping:** NEW: shot-lane check trong target function. Vòng: L9.
- **Nguồn:** Spec §5.3 (ràng buộc 4 — suy luận, không phải bằng chứng); store D09. SUY LUẬN, không phải bằng chứng.

### C-080 — Ràng buộc 5: không chạy vào lane chuyền của third man
- **Phase:** Mọi phase có third-man run
- **Vai trò:** Support gần (ràng buộc target function)
- **Nhiệm vụ:** ☐ Support gần không được đứng chắn đường chuyền từ carrier tới third man (A5).
- **Conditions:** Third-man run đang chạy.
- **Thành công (đo được):** Lane chuyền carrier → third man thông tại thời điểm chuyền (đếm số lần lane bị chắn/trận).
- **Engine mapping:** NEW: third-man lane check — mở rộng laneClear (hiện chỉ kiểm tra ray chạy của runner) sang lane chuyền. Vòng: L9.
- **Nguồn:** Spec §5.3 (ràng buộc 5) + §2.1 (A5); file 86 A5; store J03. PROVISIONAL.

### C-081 — Ràng buộc 6: presser không được rời shape để lao vào bóng khi chưa có trigger
- **Phase:** Mọi phase phòng ngự
- **Vai trò:** Mọi presser (ràng buộc target function)
- **Nhiệm vụ:** ☐ Press-out/swarm = 0 ca trong trận City–Liverpool — engine sinh press-out mà không có trigger đo được thì đó là hành vi GIẢ ĐỊNH, phải ghi rõ (P2-4 §5.5).
- **Conditions:** Mọi lần press-out. Trigger press-out — BLANK — Q1/Q2 MỞ.
- **Thành công (đo được):** V11 — đếm số lần engine sinh T5/T6 trong một trận; mọi lần sinh ra đều được ghi nhãn GIẢ ĐỊNH cho tới khi có ca dương từ trận khác.
- **Engine mapping:** NEW: press-out gate (L7 pressing gate) + V11 counter trong event log. Vòng: L7.
- **Nguồn:** Spec §5.3 (ràng buộc 6) + §6 V11; P2-4 §5.5; store G01. **Q2 MỞ** (T5/T6 dạng giả định hay chờ ca dương?).

## D3. Thứ tự ưu tiên — 7 tầng của spec §5.4, ĐỀ XUẤT CHƯA ĐO (C-082–C-088)

> Thứ tự này là đề xuất của spec, chưa có dossier nào đo thứ tự ưu tiên — ghi rõ là đề xuất, cần đo từ trận thật trước khi khóa. **Q4 MỞ** cho cả 7 item: chốt như đề xuất hay đo trước?

### C-082 — Ưu tiên tầng 1: rest defence tối thiểu thắng mọi nhu cầu khác
- **Phase:** Mọi phase
- **Vai trò:** Mọi cầu thủ không bóng (priority resolver)
- **Nhiệm vụ:** ☐ Khi một cầu thủ vừa có thể chạy lên vừa phải giữ rest defence, ưu tiên rest defence (tầng 1) thắng — không được phá rest defence để chạy lên.
- **Conditions:** Xung đột giữa rest defence và bất kỳ run nào.
- **Thành công (đo được):** RD không bao giờ bị phá để chạy lên (đếm số lần vi phạm/trận = 0).
- **Engine mapping:** NEW: priority layer 1 trong target function (resolver xung đột). Vòng: L9. Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 1 — đề xuất, chưa đo); store F02. **Q4 MỞ.**

### C-083 — Ưu tiên tầng 2: không việt vị thắng mọi run
- **Phase:** Mọi phase có run in behind
- **Vai trò:** Mọi runner (priority resolver)
- **Nhiệm vụ:** ☐ Khi một run sẽ đưa cầu thủ vào vị trí việt vị, ưu tiên không việt vị (tầng 2) thắng — run bị vô hiệu.
- **Conditions:** Xung đột giữa run và việt vị.
- **Thành công (đo được):** 0 run vào vị trí việt vị (đếm/trận).
- **Engine mapping:** `offball.ts` attackRunGate + L6 AMEND-E (deterministic). Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 2 — đề xuất, chưa đo). **Q4 MỞ.**

### C-084 — Ưu tiên tầng 3: bọc lót cho presser đồng đội thắng chạy lên
- **Phase:** Mọi phase phòng ngự
- **Vai trò:** Mọi cầu thủ phòng ngự (priority resolver)
- **Nhiệm vụ:** ☐ Khi một cầu thủ vừa có thể bọc lót cho presser đồng đội vừa có thể chạy lên, ưu tiên cover (tầng 3) thắng.
- **Conditions:** Xung đột giữa cover và forward run.
- **Thành công (đo được):** Cover có mặt trước khi cầu thủ đó chạy lên (đếm số lần chạy lên không có cover = 0).
- **Engine mapping:** NEW: priority layer 3 trong target function. Vòng: L7/L9. Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 3 — đề xuất, chưa đo); store I01, F02. **Q4 MỞ.**

### C-085 — Ưu tiên tầng 4: tạo option chuyền cho carrier thắng chạy chiều sâu/pin/late run
- **Phase:** Mọi phase tấn công
- **Vai trò:** Mọi cầu thủ tấn công (priority resolver)
- **Nhiệm vụ:** ☐ Khi một cầu thủ vừa có thể tạo option chuyền cho carrier (support/third man) vừa có thể chạy chiều sâu/pin/late run, ưu tiên tạo option (tầng 4) thắng.
- **Conditions:** Xung đột giữa support/third-man và depth/pin/late-run.
- **Thành công (đo được):** Carrier luôn có option chuyền (V3 — tam giác hỗ trợ tồn tại).
- **Engine mapping:** NEW: priority layer 4 trong target function. Vòng: L9. Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 4 — đề xuất, chưa đo); store F02. **Q4 MỞ.**

### C-086 — Ưu tiên tầng 5: chạy chiều sâu/pin/late run thắng giữ width
- **Phase:** Mọi phase tấn công
- **Vai trò:** Mọi cầu thủ tấn công (priority resolver)
- **Nhiệm vụ:** ☐ Khi một cầu thủ vừa có thể chạy chiều sâu/pin/late run vừa có thể giữ width, ưu tiên depth/pin/late (tầng 5) thắng.
- **Conditions:** Xung đột giữa depth/pin/late-run và HOLD_WIDTH.
- **Thành công (đo được):** Depth/pin/late được chọn khi cả 2 đều khả thi (đếm số lần chọn đúng tầng/trận).
- **Engine mapping:** NEW: priority layer 5 trong target function. Vòng: L9. Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 5 — đề xuất, chưa đo). **Q4 MỞ.**

### C-087 — Ưu tiên tầng 6: giữ width thắng recycle
- **Phase:** Mọi phase tấn công
- **Vai trò:** Mọi cầu thủ tấn công (priority resolver)
- **Nhiệm vụ:** ☐ Khi một cầu thủ vừa có thể giữ width vừa có thể recycle, ưu tiên giữ width (tầng 6) thắng — khi đợt tấn công còn sống.
- **Conditions:** Xung đột giữa HOLD_WIDTH và RECYCLE.
- **Thành công (đo được):** Width được giữ khi đợt tấn công còn sống (đếm số lần recycle sớm khi width còn khả thi).
- **Engine mapping:** NEW: priority layer 6 trong target function. Vòng: L9. Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 6 — đề xuất, chưa đo). **Q4 MỞ.**

### C-088 — Ưu tiên tầng 7: recycle (thấp nhất — chỉ khi đợt tấn công bế tắc)
- **Phase:** Mọi phase tấn công
- **Vai trò:** Mọi cầu thủ tấn công (priority resolver)
- **Nhiệm vụ:** ☐ Recycle là ưu tiên thấp nhất (tầng 7) — chỉ chọn khi đợt tấn công bế tắc và không còn option nào ở tầng cao hơn.
- **Conditions:** Đợt tấn công bế tắc (không còn lane tiến, không còn option tầng 4–6).
- **Thành công (đo được):** Recycle chỉ xảy ra khi không còn option tầng cao hơn (đếm số lần recycle sớm/trận = 0).
- **Engine mapping:** NEW: priority layer 7 + mode RECYCLE. Vòng: L9. Đề xuất chưa đo — Q4 MỞ.
- **Nguồn:** Spec §5.4 (tầng 7 — đề xuất, chưa đo); store F09. **Q4 MỞ.**

## D4. Nghiệm thu — 12 tiêu chí V1–V12 của spec §6 (C-089–C-100)

> Cách chạy: chạy engine trên cùng một fixture (MU–Arsenal, seed 42/1/2 như các lần đo trước) và đo V1–V12 trên cùng một bộ tick. So sánh với số thật ở cột "Nguồn mục tiêu" — không so với số của một trận khác, không so với cảm nhận. Mỗi tiêu chí báo đúng số đo + phase + mẫu số (file 62).

### C-089 — V1: % cầu thủ đứng yên theo phase
- **Phase:** Mọi phase (đo tách theo phase)
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đo % tick đứng yên / tổng tick, tách theo phase (build-up, progression, final-third, transition, defence) trên fixture MU–Arsenal seed 42/1/2.
- **Conditions:** Chạy trên cùng fixture + cùng bộ tick cho mọi lần đo.
- **Thành công (đo được):** Gần số thật 7,5% (hiện engine 45,0%). Báo đúng số đo + phase + mẫu số.
- **Engine mapping:** Measurement script (kiểu measure-ab) — đọc event log/tracking, không sửa engine. Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V1; số đo thật vs engine (ba cung cấp).

### C-090 — V2: % receiver đứng yên theo phase
- **Phase:** Mọi phase (đo tách theo phase)
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đo % tick receiver đứng yên / tổng tick receiver, tách theo phase.
- **Conditions:** Chạy trên cùng fixture + cùng bộ tick.
- **Thành công (đo được):** Gần số thật 17,1% (hiện engine 59,4%; sau L5c 24,6%). Báo đúng số đo + phase + mẫu số.
- **Engine mapping:** Measurement script. Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V2; số đo thật vs engine; L5c.

### C-091 — V3: tam giác hỗ trợ quanh carrier có tồn tại không
- **Phase:** Build-up / progression (đo tách theo phase)
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Mỗi tick carrier có bóng: đếm số đồng đội trong tam giác hỗ trợ (1 support gần + 1 option xa + 1 third man) — có/không, theo phase.
- **Conditions:** Carrier có bóng. Tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt ngưỡng.
- **Thành công (đo được):** Tam giác tồn tại ở đa số tick build-up/progression (tỉ lệ BLANK — cần đo từ trận thật trước khi chốt ngưỡng).
- **Engine mapping:** Measurement script — đếm triangle từ event log/tracking. Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V3; file 86 A4 (tam giác chuyền). PROVISIONAL.

### C-092 — V4: RD-(a) + RD-(b) tại thời điểm sút
- **Phase:** Mọi phase (đo tại mỗi cú sút của đối phương)
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Ghi 2 số RD-(a) goal-side visible + RD-(b) lane cover tại mỗi cú sút của đối phương (đo từ góc rộng/tactical cam).
- **Conditions:** Mỗi cú sút của đối phương. RD-(a)/RD-(b) tại thời điểm sút của cả 4 bàn City–Liverpool = BLANK (ngoài frame = UNKNOWN).
- **Thành công (đo được):** RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence (số duy nhất đo được: peak 1380, RD-(a) ~3–4, RD-(b) ~2–3) — ngưỡng chốt vẫn BLANK, cần đo thêm.
- **Engine mapping:** Measurement script + RD snapshot tại mỗi shot event (`sim.ts`). Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V4 + §4.4; file 86 (P2-3, peak 1380). PROVISIONAL.

### C-093 — V5: % episode jockey vs lao vào
- **Phase:** Phòng ngự 1v1 (đo tách theo phase)
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đo số episode hậu vệ jockey (lùi theo carrier) / tổng episode phòng ngự 1v1; số episode lao vào tắc ngay / tổng episode.
- **Conditions:** Episode phòng ngự 1v1. Trigger jockey → tắc bóng — BLANK — Q1 MỞ.
- **Thành công (đo được):** Tỉ lệ jockey gần số thật 41% episode (vận tốc đóng 0,16 m/s).
- **Engine mapping:** Measurement script — phân loại episode từ tracking (jockey vs dive-in). Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V5; số đo tracking thật. **Q1 MỞ.**

### C-094 — V6: tỉ lệ quãng đường trong bán kính press
- **Phase:** Mọi phase phòng ngự
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đo quãng đường hậu vệ di chuyển trong bán kính press / tổng quãng đường di chuyển.
- **Conditions:** Hậu vệ di chuyển. Bán kính press (bao nhiêu mét) — BLANK; chỉ biết tỉ lệ: thật 14,8%, engine 38%.
- **Thành công (đo được):** Gần số thật 14,8% (hiện engine 38%, gấp 2,6 lần).
- **Engine mapping:** Measurement script. Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V6; số đo tracking thật vs engine; GSR §4.4.

### C-095 — V7: số lần chạy chiều sâu sau eye contact
- **Phase:** Progression / final-third
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đếm số lần runner chạy in behind trong vòng N tick sau eye contact với người chuyền.
- **Conditions:** Eye contact giữa người chuyền và runner. N — BLANK (cần đo); cự ly eye contact — BLANK.
- **Thành công (đo được):** Có chạy sau eye contact (hiện tại BLANK — chưa đo trong engine).
- **Engine mapping:** Measurement script — cần trạng thái eye contact (engine hiện không có — spec §5.5). Vòng: đo sau khi có trạng thái hướng đầu.
- **Nguồn:** Spec §6 V7; file 86 C3. PROVISIONAL.

### C-096 — V8: số lần pin thành công
- **Phase:** Final-third
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đếm số lần hậu vệ đối phương không rời khỏi pin trong suốt đợt tấn công (pin kỳ vọng: hậu vệ không rời — file 54: cờ chỉ gắn khi có kỳ vọng).
- **Conditions:** Pin đang chạy (B3/B4). Không có kỳ vọng ghi trước thì cờ = BLANK.
- **Thành công (đo được):** Có pin đo được (hiện tại BLANK).
- **Engine mapping:** Measurement script — đếm pin từ event log (cần cờ kỳ vọng file 54). Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V8; file 86 B3, B4. PROVISIONAL.

### C-097 — V9: số lần third man nhận bóng sau tuyến pressing
- **Phase:** Build-up / progression
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đếm số lần third man nhận bóng ở phía sau tuyến pressing sau khi bóng qua trung gian.
- **Conditions:** Bóng qua trung gian, third man chạy vượt tuyến.
- **Thành công (đo được):** Có third man đo được (hiện tại BLANK).
- **Engine mapping:** Measurement script — đếm third-man reception từ event log (cần pass-chain 2 nhịp). Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V9; file 86 A5. PROVISIONAL.

### C-098 — V10: số lần counter-press đoạt lại bóng trong cửa sổ transition
- **Phase:** Defensive transition
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đếm số lần đoạt lại bóng trong 5 giây (file 61) / 10 giây (lỗ hổng 5) sau mất bóng — ghi rõ đang dùng cửa sổ nào.
- **Conditions:** Sau mất bóng. Cửa sổ: Q5 MỞ (5 s file 61 hay 10 s lỗ hổng 5).
- **Thành công (đo được):** Có counter-press đo được (hiện tại BLANK — GP-1 thiếu cự ly và cửa sổ thời gian).
- **Engine mapping:** Measurement script — đếm regain trong cửa sổ từ event log. Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V10; file 86 GP-1; file 61. PROVISIONAL. **Q5 MỞ.**

### C-099 — V11: số lần press-out/swarm sinh ra ngoài mẫu trận thật
- **Phase:** Mọi phase phòng ngự
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đếm số lần engine sinh T5 (coordinated press/clamp) / T6 (press-out/swarm) trong một trận; đối chiếu với 0 ca trong trận City–Liverpool.
- **Conditions:** Mọi lần engine sinh T5/T6. T5/T6 = 0 ca trong toàn bộ pass 1 + P2-4 (spec §3).
- **Thành công (đo được):** Engine ghi rõ T5/T6 sinh ra là hành vi GIẢ ĐỊNH, không phải học từ trận thật, cho tới khi có ca dương.
- **Engine mapping:** V11 counter trong event log + nhãn GIẢ ĐỊNH (P2-4 §5.5). Vòng: L7.
- **Nguồn:** Spec §6 V11 + §3 (T5/T6 = 0 ca); P2-4 §5.5. **Q2 MỞ** (T5/T6 dạng giả định hay chờ ca dương?).

### C-100 — V12: shape giữ ngoài 25 m
- **Phase:** Mọi phase không bóng
- **Vai trò:** Đo lường (validation)
- **Nhiệm vụ:** ☐ Đo khoảng cách đội hình (spread) khi không bóng — từ tracking.
- **Conditions:** Đội không bóng. Ngưỡng chốt BLANK — cần đo thêm (25 m là mô tả từ đo tracking, chưa phải ngưỡng chốt).
- **Thành công (đo được):** Giữ shape ngoài 25 m như trận thật (ngưỡng chốt BLANK).
- **Engine mapping:** Measurement script — đo spread từ tracking. Vòng: đo sau mỗi vòng implement.
- **Nguồn:** Spec §6 V12; số đo tracking thật. PROVISIONAL.

---

## Kiểm đếm

- **Tổng item:** 100 (C-001–C-100). Kiểm bằng: `grep -c '^### C-' CARRIER-100.md` = 100; số thứ tự 001–100 không thiếu, không trùng.
- **Ma trận:** Block A 41 + Block B 14 + Block C 14 + Block D 31 = 100.
- **Item chờ spec chiến thuật:** **0** — spec đã về (`modern-football/off-ball-movement-around-carrier-spec.md`, 747 dòng) và làm nguồn doctrine chính cho toàn bộ 100 item; không còn marker "chờ spec" nào.
- **Item có doctrine PROVISIONAL (theo spec §8 — single-source, chưa qua LAP-10X/QC, chưa được ba duyệt):** 72/100. (28 item còn lại: 5 item validation (C-089, C-090, C-093, C-094, C-099) có số đo thật làm gốc + 23 item dạng tính toán/ràng buộc/mode phòng ngự có cơ chế engine hiện hữu làm gốc — nhưng ngay cả các item này vẫn dùng spec §5–§6 làm khung, và spec vẫn PROVISIONAL tổng thể.)
- **Item có tham số BLANK (theo spec §7 — cần đo trước khi khóa):** 61/100 (ghi rõ BLANK + cần đo gì trong từng item).
- **Item [DECOY]:** 3 item (C-039, C-040, C-041) + pin C-031/C-032 có mục đích decoy-by-standing (ghi trong nội dung, không gắn tag vì PIN là mode riêng).
- **Item GIẢ ĐỊNH (T4/T5/T6):** 0 item yêu cầu engine sinh T4/T5/T6 làm hành vi mặc định. 2 item ghi nhãn GIẢ ĐỊNH: C-081 (ràng buộc 6) và C-099 (V11).

## Quyết định mở — 5 câu hỏi §8 của spec (không tự quyết trong draft)

| # | Câu hỏi (spec §8) | Item bị ảnh hưởng |
|---|---|---|
| Q1 | Có mở clip liên tục để tìm nguyên nhân trigger pressing (T1–T6) không? (P2-4 §10 Q1 — 1fps/360p đủ đếm hành vi, không đủ thấy tín hiệu khởi phát.) | C-056, C-058, C-059, C-060, C-063, C-067, C-093 |
| Q2 | T5/T6 có đưa vào engine dưới dạng hành vi giả định không, hay chờ ca dương từ trận khác? (P2-4 §10 Q2.) | C-081, C-099 |
| Q3 | Ngưỡng 5 m của file 34 có giữ không, hay đổi sang ngưỡng định tính (số frame + số người + hướng)? (P2-4 §10 Q3.) | C-052, C-065 |
| Q4 | Thứ tự ưu tiên §5.4 có chốt như đề xuất không, hay cần đo từ trận thật trước? | C-082–C-088 (cả 7 tầng) |
| Q5 | Cửa sổ transition dùng 5 giây (file 61) hay 10 giây (lỗ hổng 5) khi đo V10? | C-007, C-008, C-013, C-021, C-022, C-029, C-030, C-041, C-048, C-049, C-098 |

## Ngoài phạm vi (không đưa vào 100 item — ghi rõ để khỏi mất dấu)

- **Set piece chi tiết (§2.7):** phạt góc tấn công/phòng ngự, ném biên tấn công, đá phạt trực tiếp sút — BLANK (file 86 lỗ hổng 4); shape set piece chưa đưa vào hệ phase file 55. Chỉ có wall shuffle + GK shuffle là chuyển động thật, không đủ thành block.
- **Trạng thái chuyển động §5.5:** 3 hướng độc lập (thân/đầu/di chuyển), plant/trượt/nằm/đứng dậy, mất thăng bằng + hồi phục, deceleration, backpedal, lateral shuffle, GK dive/set/shuffle/retreat, fatigue qua locomotion, va chạm vai-kề-vai, head scanning — spec yêu cầu engine có ở mức logic di chuyển, pose làm sau (lệnh ba 2026-11-03). Đây là việc của cycle pose-model riêng (đang chạy song song, agent 4ddb3f99) — không độn vào danh sách này.
- **Duty layer (file 52):** chưa build, spec không đặc tả duty.
- **Bảng chuyển state đầy đủ + danh sách state đối tác (file 87 §2):** BLANK.
- **LB-4 (file 119):** mức claim trong mô tả, chưa có cơ chế cụ thể (di chuyển/chuyền/vị trí/thứ tự đều BLANK) — KHÔNG implement thành rule, KHÔNG có item riêng.
- **CA-1 (file 116):** mức mô tả, chưa có số người/cự ly/trigger chính xác (chưa đọc transcript) — không có item riêng, chỉ nhắc ở C-007/C-008 qua TR-1.
- **File 117:** hai chương "Finding The Breakthrough" và "Nagelsmann's Tactical Fix" có thể chứa cơ chế phá low block, nhưng nội dung chi tiết BLANK vì chưa đọc transcript — không ghi thành pattern, không đưa vào spec, không có item.
- **Các pattern §2 không có mode §5.2 tương ứng (B2, C5, F2, D2, D3, D4, PR-2, PR-3, LD-1, C7, GP-2):** B2 (tiền đạo ngồi lên số 6, §2.2), C5 (DM thành người tạt, §2.3), F2 (lệch hàng tiền vệ, §2.3), D2 (bẫy biên, §2.6), D3 (giữ 4-4-2, §2.6), D4 (pressing kèm người ở phát bóng lên, §2.6), PR-2 (pressing cao kèm người, §2.6), PR-3 (chạy cong ép biên, §2.6), LD-1 (low block half-space, §2.6), C7 (CB thành LB tình huống, §2.6), GP-2 (săn bóng hai, §2.4) — không có item riêng theo thiết kế ma trận mode×phase; nếu spec sau này gán mode cho chúng thì bổ sung.
