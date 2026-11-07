# Checkpoint Engine — giờ 4, 2026-11-01 ~03:22–03:30 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo + chuẩn bị, không đổi số engine nào, không sửa `src/` hay `test/` (mtime sim.ts vẫn 2026-10-31 06:15 UTC, trước đợt 8h), không sửa UI, không làm việc trụ Chiến thuật.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).
- Việc giờ trước đã xong (không làm lại): verify diag2 (giờ 0), diag-engine 5 seed + anomaly chuyền về GK (giờ 1), trace timeout + corner (giờ 2), calibration design 10 seed + review độc lập giờ 3 (sửa đơn vị quyết #4, khóa save rate 80.7%). Giờ này KHÔNG đo lại save rate, corner, to-GK, subset 5 seed — đúng hướng review giờ 3.

## Đã làm trong giờ 4

### 1. Sửa chữ quyết #4 trong design theo review giờ 3 (chỉ sửa chữ, không đổi số đo)
- File: `runs/calibration-design-10seed-2026-11-01.md`, mục quyết #4.
- Nội dung sửa: mục tiêu cũ header sim.ts là **mỗi đội mỗi trận**; baseline là **mỗi trận cả 2 đội**. Chia 2: sút 12.25 ∈ [11,14] — ĐÚNG mục tiêu cũ; chuyền ~536 ∈ [440,545] — đúng; bàn 0.85 < 1.2–1.6, completion 73.4% < 90%, xG 0.73 < 1.3–1.6 — dưới mục tiêu. Cấm trình "mục tiêu cũ mâu thuẫn với baseline" nói chung; chỉ gap bàn/completion/xG mỗi đội là thật. 4 quyết vẫn CHỜ ba duyệt riêng, không áp dụng trong đêm, không ping ba.

### 2. Chuẩn bị sút 2 tầng: map code + design đo arrival-resolved v2 (chưa code, chưa chạy, chưa đổi số)
- File mới: `runs/shot-2tier-arrival-design-2026-11-01.md`.
- Map đã verify bằng đọc code: tầng 1 accuracy tại `decide()` (box sim.ts ~1461–1525, long ~1532–1570, FK ~2594–2665, header ~2762–2792, penalty nhánh riêng taker-only); tầng 2 tại arrival `resolveShotFlight` ~2210–2360 theo thứ tự off-target → block (< 2.5m, roll [0.30, 0.80], 1 attempt, 40% corner) → GK contest (`gkSaveProb` base 0.83, −0.18/m vượt reach, [0.05, 0.90]) → catch/parry (`gkCatchProb`, parry 25% behind, near-post/stretch 30% deflect).
- 3 điểm SHOT-TWO-TIER.md lệch code hiện tại, v2 đo theo code: (a) FK KHÔNG còn "instant, no wall" — tường thật 3 người ở 9.15m (sim.ts ~2605–2630) + kiểm tra tường trong flight (~2063) rồi mới resolve chung box/long; (b) "box on-target ~0.27 implied" là số regime cũ, không trích làm baseline; (c) comment đầu gk.ts ("on-target ~50%, save ~87%") lệch baseline 10 seed (35.9% / 80.7%).
- Spec v2: phân loại arrival-resolved từ `shot` event (off-target = `onTarget=false` + không saveProb + không blocked; blocked = `blocked by`; GK-contest = có saveProb; header instant, block = BLANK-by-construction); mỗi loại ra mean pOnTarget vs realized P(onTarget) và mean saveProb vs realized save — tách tầng 1 khỏi tầng 2; catch/parry đếm từ `save` event với 4 mẫu detail chính xác + bucket UNMATCHED, không ép loại (bài học giờ 3). Chạy sau: 1 pass tuần tự, cùng 10 seed 42,1–9, đối chiếu tổng sút 245 / on-target 88 / blocked 22 / save 71 / bàn 17. Kiểm tra trước khi chạy: event type nhánh penalty, emit tường chặn FK, tách parry header vs open-play.

### 3. Bảng foul theo seed/intent từ dump đã có (KHÔNG chạy sim mới)
- Nguồn: `runs/diag-events-20261101.json` (5 seed giờ 1, 54 foul — khớp từng số foul/seed của log measure giờ 3: 9/12/11/8/14).
- Bảng (seed: foul / counter / dangerous / buildup / other / Y / 2Y / R): 42: 9/2/3/0/4/1/1/1; 1: 12/2/5/0/5/3/0/0; 2: 11/3/7/0/1/1/0/0; 3: 8/2/4/0/2/1/0/0; 4: 14/6/4/0/4/2/1/1. Tổng: counter 15 (27.8%), dangerous 23 (42.6%), **buildup 0 (0%)**, other 16 (29.6%); thẻ 5 seed: Y 8, 2Y 2, R 2 — khớp subset log giờ 3.
- Provenance 0.28 ĐÃ GẮN ĐƯỢC (không còn "chưa rõ nguồn" như giờ 3): sim.ts ~1340–1346, `pCard = 0.28 × (0.5 + aggression/20)`; fixture KHÔNG có aggression nên term dormant → flat 0.28/foul; 0.28 là hằng số model đã tune (0.22 → 0.28 sau đo 15 seed: ~13 foul/trận, ~0.19 card rate → ~2.5 vàng vs target 3–4; 0.28 project ~3.6), KHÔNG phải số thật — khi calibration thẻ, kỳ vọng 34.2 (10 seed) chỉ là kỳ vọng nội bộ model.
- Gap mới cần đưa vào calibration thẻ (chưa kết luận bug, chưa chỉnh): realization 10 seed = 24/122 = **19.7%** vs nominal 28% (kỳ vọng 34.2, sd nhị thức ~4.96, lệch ~−2.1σ); 5 seed cũng thấp (10/54 = 18.5%). Chỉ có 1 đường emit `foul` duy nhất (sim.ts ~1329) nên không phải do đếm sót đường khác — hướng kiểm tra sau: variance seed hay đường roll.
- Buildup-stop = 0/54: giải thích khả dĩ (chưa phải kết luận) — nhánh counter-stop được xét TRƯỚC (foul trong 5s sau đổi possession), nên foul mid-third trong cửa sổ đó bị xếp counter-stop trước khi tới nhánh buildup (mid + chainPassCount ≥ 3). Ngoài ra comment code lệch code thật 2 chỗ (chỉ ghi nhận, không sửa src trong đêm): comment nói dangerous cần chain ≥ 2 nhưng code chỉ cần low-third + cách goal < 25m; comment nói buildup chain ≥ 2 nhưng code cần ≥ 3.

## Không làm trong giờ này (theo cổng)
- Không sửa `src/`/`test/`, không đổi số engine, không áp dụng 4 quyết giờ 3 hay bất kỳ thay đổi behaviour sút/thẻ nào khi chưa có duyệt riêng của ba.
- Không chạy sim mới, không chạy sim song song: mọi số giờ này đều từ log/dump đã có + đọc code.
- Không ping ba: checkpoint chỉ ghi file; 4 quyết + câu hỏi mục tiêu (đơn vị mỗi đội) chờ báo cáo chốt 07:15.

## Việc còn mở (theo thứ tự cho các giờ sau)
1. Viết + chạy script đo v2 sút 2 tầng (§2 trên), đối chiếu baseline giờ 3; kiểm tra trước: event type penalty, emit tường FK, tách parry header.
2. Calibration thẻ: realization 19.7% vs nominal 28% + buildup-stop 0/54 — đo thêm seed nếu cần, không chỉnh pCard trong đêm.
3. 4 quyết giờ 3 vẫn chờ ba duyệt riêng (trần flight 90 tick, cấm chuyền dài về GK, wiring field pass_failed, mục tiêu số theo đơn vị mỗi đội).
4. Các tầng còn mở: fatigue, recycle, tốc độ, atlas — mỗi giờ một việc, theo diagnostic, không song song.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
