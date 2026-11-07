# QC vòng 1 — Bản nháp thiết kế sửa L5 (AMEND-B) (2026-11-06)

- Verdict: **FAIL** — 2 finding chặn, 9 finding không chặn. Sửa rồi re-QC vòng 2.
- QC: subagent độc lập (verify-only), không sửa file, không triển khai code. Bản ghi này do con chép lại từ báo cáo QC giao 2026-11-06 ~15:01.
- File QC: `design-offball-runs-AMEND-B-DRAFT.md` (45.415 byte). Thiết kế gốc và AMEND-A không đụng.

## Finding CHẶN

### B1 — §1.1 + §1.5: "quy tắc (a) đã bao phủ toàn bộ quần thể" là suy luận chưa chứng minh
Bản nháp viết: DIAG-L4B đo `vKick > vJog` ở 272/272 ca NOT_REACHED, tức mọi receiver đều đang sprint lúc kick (run của họ đã là sprint run); quy tắc (a) đã bao phủ toàn bộ quần thể; §1.5: UNREACHABLE_AT_JOG 166 "Về ~0 (quần thể này đều sprint lúc kick)".
Bằng chứng QC:
- DIAG-L4B đo `vKick` (vận tốc tại tick kick) > `vJog` — đó là EFFORT tại tick kick, không phải `runSpeed` (tốc độ gán cho run) mà quy tắc (a) khóa vào. Hai đại lượng khác nhau; nháp đồng nhất chúng mà không có phép đo nối hai đại lượng.
- Dữ liệu thô `diag-l4b-raw.json` KHÔNG có trường `runSpeed` — không tính lại được phân phối runSpeed.
- Cross-tab QC tự chạy: NOT_REACHED theo role×kind = Attack/m1 187, Attack/m2 82, Progress/m2 3. Attack/m1 sprint cần đồng thời goalward branch + lane trống + pace≥14; pace≥14 thỏa với cả 187 ca Attack/m1, nhưng branch và lane đều không được ghi — không biết bao nhiêu ca thực sự có runSpeed=sprint.
- Nguồn sprint-effort khác tại tick kick chưa loại trừ: nhánh loose-ball và nhánh corner-zone trong assignEffort (đều trước fallthrough, đều có thể gán sprint cho receiver cùng đội) — DIAG-L4B không đo chúng.
- Hệ quả dây chuyền: cổng cứng NOT_REACHED ≤10 (§5.3) có lý do "(a) xóa lớp AT_JOG (166)" — dựa vào đồng nhất chưa chứng minh; lever sprint-theo-vNeed bị hoãn cũng dựa vào cùng đồng nhất. Nếu (a) chỉ bao phủ một phần của 166 ca, phần dư có thể vượt cổng 10 mà nháp không có hướng xử lý.
Hướng sửa (chọn 1 trong 2): (i) làm mềm §1.5 thành kỳ vọng có điều kiện ("Về ~0 NẾU phân phối runSpeed xác nhận") + nâng breakdown NOT_REACHED theo runSpeed lúc kick thành cổng cứng; hoặc (ii) re-key quy tắc (a) theo sprint-at-kick effort (đại lượng đã đo) thay vì runSpeed, và ghi rõ cơ chế.

### B2 — §2.3: bảo đảm through-ball dựa trên mô hình code sai + backstop thiếu cơ chế miễn flight/retreat
Bản nháp viết: "tường KHÔNG BAO GIỜ áp trong nhánh flight (thứ tự override: flight > run — nhánh flight đặt tx,ty = lead point TRƯỚC và độc lập với nhánh run)"; lớp (ii) backstop "sau movePlayer"; miễn flight/retreat được ghi nhưng không có cơ chế.
Bằng chứng QC (đọc code):
- Câu thứ tự SAI: movement loop (snapshot L4 :1238, live sim.ts:1060): nhánh run tính tx,ty TRƯỚC, nhánh flight GHI ĐÈ tx,ty = lead point SAU đó, rồi MỘT lệnh movePlayer(p, tx, ty) chung (snapshot :1359). Flight không đặt trước, không độc lập. Lớp (i) đúng là an toàn với flight, nhưng vì lý do ngược lại (flight ghi đè sau kẹp). Người triển khai làm theo mô hình của nháp có thể đặt kẹp SAU nhánh flight (kẹp luôn lead point — giết through-ball).
- Lớp (ii) backstop "sau movePlayer" mà không có cơ chế nào để biết nhánh flight có chạy hay không. movePlayer là lệnh chung cho mọi cầu thủ; nháp không ghi cờ nào (ví dụ flightFired) để backstop bỏ qua. Triển khai theo đúng chữ viết sẽ snap cả receiver through-ball hợp pháp đang vượt line trong flight lẫn runner đang retreat — mâu thuẫn trực tiếp với miễn flight và miễn retreat, và với cổng cứng through-ball > 0.
Hướng sửa: sửa câu thứ tự cho đúng code (flight ghi đè SAU run, dùng chung movePlayer); đặc tả rõ cơ chế cho lớp (ii): ghi cờ per-player khi nhánh flight chạy (và kiểm tra hướng cho retreat) rồi mới áp backstop; thêm test: receiver trong flight vượt line KHÔNG bị kẹp; runner retreat KHÔNG bị snap về line.

## Finding KHÔNG CHẶN

- **N1:** §1.2 (b2) + §6.1: cặp tolerance 0,1m / tối đa 4 lần lặp không đạt được — tính lại trên ví dụ toward-carrier của nháp: |Δlead| = 3,33m → 1,44m → 0,63m sau 4 lần, tiêu chí 0,1m không đạt; trường hợp xấu (lead sprint 40m) cần ~8 lần. Cơ chế vẫn đúng, chỉ hằng số sai. Sửa: nâng cap lên 8 lần (hoặc nới tolerance lên 0,5m) và sửa test cho khớp. Kiểm tra tự nhất quán "|lead − pos| / v_exec ≈ dist(carrier, lead)/20 trong sai số 0,1m" lẫn đơn vị — hai vế đều là giây, tolerance phải là 0,1s hoặc so sánh lại bằng mét.
- **N2:** §6.1 thiếu test trực tiếp cho quy tắc (a) — không có test nào kiểm tra flight effort đi theo runSpeed. Thêm test sim-level (assignEffort là private — dựng scenario flight + sprint run rồi assert effort).
- **N3:** §2.3 lập luận "không tái tạo stand" chưa đúng cho BuildUp/M2 — BuildUp (cap 10m, không gate) và M2 (cap 3m) với hướng gần thuần-x có thể đứng tại line tới ~66 tick / ~20 tick; câu "lateral/diagonal đã thay hướng ở lần issue sau" không áp cho run thuần-x. Giữ cổng stand §7 làm kiểm chứng, nhưng ghi nhận rủi ro dư có giới hạn thay vì ngụ ý cơ chế tự ngăn đứng yên.
- **N4:** §5.3 + bảng PROVISIONAL: "PRE gộp = 9" sai số học — toGK 1/1/2 (tổng 4) + recycle 1/1/2 (tổng 4) = 8, không phải 9. Sửa 9 → 8 ở cả hai chỗ.
- **N5:** Hai cách nói quá mạnh — "reflection corner được đóng bởi thứ tự này": sai từ, tường không ngăn reflectAtEdge lật hướng run, chỉ giới hạn hậu quả (không vượt line); sửa thành "hậu quả bị giới hạn". "Lớp C2 biến mất vì tường kẹp lại mỗi tick": quá mạnh, secondLast tính một lần mỗi tick trước loop, hậu vệ di chuyển sau runner trong cùng tick nên ca kiểu C2 vẫn có thể xảy ra; sửa thành "giảm mạnh", ghi nhận phần dư.
- **N6:** §1.2 (b1): hướng chiếu khi |v|≈0 chưa xử lý — receiver đứng yên với run vừa issue có |v|≈0 → lead ở nguyên vị trí, trong khi quy tắc (a) sẽ cho họ sprint trong flight theo hướng run (runDirX/runDirY đã biết nhưng không dùng). Ghi rõ: dùng hướng run khi |v|≈0 (hoặc nêu giả định).
- **N7:** §1.1 "~30 flight sprint/trận" là ước tính chưa đo — phép tính drain đúng (+0,0014/tick; flight 30–60 tick → +0,04–0,08/flight; ×30 → ≲2–3 điểm) nhưng con số ~30 flight/trận không được đo ở đâu. Ghi nhãn là ước tính; báo cáo năng lượng cuối trận ở A/B sẽ kiểm chứng.
- **N8:** §3 (p12): phân loại "theo nguồn sở hữu" cần chính xác hơn — "NOT_REACHED" là fail mode của pass_failed, không phải loại event; người triển khai phải map từ chuỗi detail của pass_failed. Ghi rõ mapping.
- **N9:** §5.3 floor toGK+recycle ≥2 là cổng CỨNG cho một mục đã deferred — Phần 3 vẫn deferred và AMEND-B không đụng cơ chế GK nào; floor có thể trượt vì nguyên nhân ngoài phạm vi AMEND-B. Đề nghị: chuyển floor thành tripwire (điều tra, không dừng vòng) hoặc ghi rõ phản ứng khi floor trượt (revert L5 hay chấp nhận với mục GK xếp hàng).

## Đã xác minh ĐÚNG (không finding)

Số đo §0 đúng nguồn DIAG-L4B hết (E1 49/69, C1 10, continuation A=0, dIssue trung vị 0,08m, NOT_REACHED 103/90/79, 259/272 cần hơn jog, 0/1.931 success cần hơn jog, 166/93/13, shouldClear 21→182, shaky 6,5×, passDist shaky 61,3m vs 49,4m, DC evals 278→400, pressing 84,8%→64,7%, clearance 14/4/5→74/63/49, flight branch 100% với 2.798 flights offLead 0, vKick>vJog 272/272, sprint 0 tick trong flight); số v1 DIAG-L4B được gắn cờ "không trích dẫn" đúng và không bị dùng lén. §7 giữ nguyên khớp từng ngưỡng; số test 87→101 đúng. Quy tắc (c): công thức vNeed khớp classifier DIAG-L4B; D_reach 0,50 có cơ sở (sim.ts:1722–1725); biên vNeed==vSprint → không discount đúng; through-ball dài hợp lệ không bị giết theo cấu trúc. Quy tắc (b): helper khớp đúng công thức movePlayer; hệ số co ≤0,47 đúng; taper compose trong mỗi lần lặp, không double-taper; ca toward-carrier được xử lý đúng (t* = 0,63s cho ví dụ 18m/8,6 m/s). Tường theo HƯỚNG có lý do đo được (Progress 44/114 + ~7,07m attackX/run); offsides đo riêng theo role trong A/B. shouldClear không sửa là nhất quán; clearance là chỉ số xem là đúng vì cổng throw-in [4,12] đã chặn clearance. Phụ lục chính xác; cả 4 hằng số mới đều ghi PROVISIONAL. Vị trí quy tắc (a) trong assignEffort đúng là trước fallthrough M4 (live sim.ts:701). Cổng NOT_REACHED ≤10 khả thi về nguyên tắc (166+93 xử lý theo lý thuyết, phần dư ~13 UNKNOWN ≈ 4–5/trận, cổng 10 có ~2× headroom) — nhưng khả thi thực tế phụ thuộc B1.

## Hướng sửa (quyết của con sau QC, 2026-11-06)

1. Sửa B1 theo hướng (i) — làm mềm §1.5 thành kỳ vọng có điều kiện + nâng breakdown NOT_REACHED theo runSpeed lúc kick thành cổng cứng (lever vNeed trở thành bắt buộc vòng sau nếu phần dư tập trung ở jog-run receivers). Giữ cơ chế (a) theo runSpeed vì đó là đại lượng thiết kế dùng, nhưng không tuyên bố bao phủ khi chưa đo.
2. Sửa B2: câu thứ tự đúng code + cơ chế cờ flightFired cho backstop + test miễn flight/retreat.
3. Sửa kèm N1–N9.
4. Re-QC vòng 2 sau sửa.
