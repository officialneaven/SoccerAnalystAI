# QC-C2 — PASS (2026-11-01, QC độc lập verify-only)

- Diff sạch: sim-pre-c2 → sim.ts đúng 2 hunk (comment C2 + roll 0.07 → 0.04 tại nhánh canShoot, cùng call-site, số lần rút RNG không đổi); gk-pre-c2 → gk.ts đúng 2 hunk (comment C2 hai pass + base 0.83 → 0.69, falloff beyond × 0.18 và handling term giữ nguyên). Không TEMP. Không đụng: roll pen 25%, ngưỡng FK 30m, roll thẻ, blockProb, long roll 2%, box caution C1 (grep xác nhận `foulProb = cautionDist < 18 ? 0.15 * 0.25 : 0.15` còn nguyên sim.ts:1329–1330).
- Test tự chạy bởi QC: 87/87 PASS. Không test nào assert giá trị tuyệt đối 0.83 (grep `0.83` trong test/ = 0 kết quả); assert gkSaveProb đều dạng so sánh nên vẫn đứng.
- Đo lại khớp hết: headline 27/255/8248/10799 (76.4%)/125/19/34/61/44/5/5/20; fail modes 629/868/35/1019 (= 3551); per-type box 156/16/37/16, long 46/3/6/0, fk 42/3/14/4, header 6/1/3/0, pen 5/4/1/0; tổng kiểm 255/27/61/20; conversion 10.59%, save khóa 69.32%, save rate box 69.81%; unmatched 0/0/0.
- Target check: sút 25.5/trận ∈ 22–28 ✓; bàn 2.7/trận ∈ 2.5–3.0 ✓. Tuyên bố pass 1 corroborate bởi log c2-measure (goals=18 shots=253); delta pass 1 → pass 2 nhất quán với "chỉ đổi base" (sút 253 → 255 phẳng, bàn 18 → 27, save rate box 81.0% → 69.8%).

## Finding: không có finding chặn. Minor (đã sửa bởi parent)

- M1 — Backup trung gian `gk-pre-c2b.ts` KHÔNG phải trạng thái pass 1 (0.79): parent đã tự xác minh (byte-identical với gk.ts hiện tại, mtime mới hơn 52ms — cp chạy sau edit do gọi song song). Hệ quả chỉ ở audit trail: narrative hai pass vẫn đứng nhờ log c2-measure + comment gk.ts, nhưng artifact code pass 1 không tồn tại. Parent đã sửa dòng backup trong vong-09.md ghi rõ sự thật này + bài học thao tác (backup cp trước, xác nhận, rồi mới edit — không song song). Không cần đo lại.
