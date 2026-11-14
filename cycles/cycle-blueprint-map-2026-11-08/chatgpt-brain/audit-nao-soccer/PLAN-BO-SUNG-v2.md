# PLAN BỔ SUNG v2 (FINAL — khung xếp việc) — Từ audit Não Soccer EP01–EP54 + EP55–EP60

- Ngày: 2026-11-08. Cơ sở: `AUDIT-EP-GAPS.md` (83 gap sau khử trùng: 22 Chặn / 46 Cần sửa / 15 Khuyến nghị, từ 111 gap thô của 3 auditor).
- Tiền thân: `PLAN-BO-SUNG-v1.md` (bản nháp) + QC độc lập vòng QC-1 (`scratch-qc-v1.md`, 34 findings: 11 Chặn / 19 Cần sửa / 4 Khuyến nghị). **V2 sửa hết 11 Chặn và 19 Cần sửa; 4 Khuyến nghị đã xử lý (QC-31–QC-34) — xem bảng đối chiếu dưới.**
- Trạng thái: **v2 là FINAL của KHUNG XẾP VIỆC** (thứ tự + cổng + owner). Mọi kết luận EP là **PROVISIONAL** cho tới khi đo kiểm chứng. **Không ghi green_bug_free / Done.** Khi P0-1a xong (toàn văn EP01–EP54 về disk) + re-audit hẹp từng EP, plan cập nhật lên **v3**; không dùng v2 làm yêu cầu triển khai cho EP chưa re-audit.
- Phạm vi vòng này: chỉ xếp việc + thứ tự + cổng. KHÔNG sửa code, KHÔNG chạy suite/A/B, KHÔNG commit/deploy trong vòng plan này. Các mục đo Phase 1 cần chạy engine/measure script được thực hiện ở **vòng đo riêng** (mỗi mục ghi script + seed + baseline trong log vòng đo), không phải trong vòng plan này (xem §0.8).

## Chú giải namespace (QC-33)

- `A-xx / B-xx / C-xx` (có gạch nối) = **mã gap audit** trong `AUDIT-EP-GAPS.md` (A-01–A-22, B-01–B-46, C-01–C-15).
- `MAP-Bxx` (tiền tố MAP-, không gạch nối) = **mã module MAPPING.md** (B01–B24: MAP-B20 = backtest MISSING, MAP-B24 = replay, MAP-B23 = analytics, MAP-B06 = Space, MAP-B07 = conflict resolution, MAP-B04 = utility decision, MAP-B03 = perception, MAP-B22 = fatigue).
- `M-xx` = mục đo Phase 1 (§2). `D-x` = quyết định của ba (§3). `R-xxx` = vòng triển khai Phase 3 (§4). `P0-x` = bước Phase 0 (§1).

## Đối chiếu QC-1 → v2 (34 findings, tất cả đã xử lý)

| QC | Mức | Sửa ở v2 |
|---|---|---|
| QC-01 | Chặn | Xóa 2 mã gap ma (QC-01 nêu tên) khỏi toàn plan — chúng không tồn tại trong audit. M-16 viết lại: chỉ còn B-25 (phần EP55) + C-05 qua P0-3. |
| QC-02 | Chặn | B-15 tách 3 phần, mỗi phần một nhà duy nhất: (i) corner header + (ii) FK → R-RESTART; (iii) goal-kick deadlock → R-L8. Footnote sửa thành **B-30 (EP26)** → P0-2. Xóa "B-15*" khỏi R-HARNESS. |
| QC-03 | Chặn | §0.2 viết lại: cấm vòng TRIỂN KHAI mới khi L8 kẹt; R-HARNESS/R-ANALYTICS tách 2 pha — (a) thiết kế (làm ngay, không chạm code) và (b) triển khai (sau R-L8 pass hoặc nhánh (d)). |
| QC-04 | Chặn | Bổ sung M-18 (A-13: phân rã throw-in theo nguồn clearance-flight) làm tiền đề R-PRESS phần rest-defense; M-19 (A-19: baseline GK distribution/recycle) làm tiền đề mọi vòng distribution/d3-gk. §8 mới: theo dõi trạng thái vòng ngoài plan L5c/§3 và d3-gk (file nào, ai cập nhật). |
| QC-05 | Chặn | Bổ sung M-20 (đo lại 5 cổng FAIL L5c sau khi L8 qua cổng suite) làm tiền đề bắt buộc của D-3; tới khi M-20 xong, D-3 ở trạng thái "chưa đủ bằng chứng". |
| QC-06 | Chặn | §3.1 mới: nhánh (d) park L8 tường minh cho từng vòng phụ thuộc R-L8 pass (R-LOCO, R-PRESS A/B, R-REACH hiệu chuẩn, R-RESOLVER arrival, R-UTILITY). Bảng D-1 bổ sung R-REACH (phần hiệu chuẩn) + R-UTILITY. Định nghĩa "R-L8 pass" ở R-L8. |
| QC-07 | Chặn | M-05 tách M-05a (Đ, đo ngay — quãng phanh + phân phối turn, là số đo nền để CHỌN hướng, tiền đề D-1 lựa chọn (c) + R-L8) và M-05b (P, hiệu chuẩn lại theo hướng đã chọn). |
| QC-08 | Chặn | Bổ sung vòng R-L9 (Inspire) và nhãn R-L10 cho R-GAMESTATE; R-ROLES nay có tiền đề trỏ tới vòng tồn tại trong plan. |
| QC-09 | Chặn | Lập vòng riêng R-SHOT (joint-calibrate EP38/EP40 + §2.7, tiền đề M-12); xóa B-17 khỏi R-PRESS. |
| QC-10 | Chặn | P0-1 tách P0-1a (EP01–EP54, đã tồn tại) và P0-1b (EP55–EP60, chỉ lấy khi cron báo EP đã ra). Mọi vòng phụ thuộc EP55–EP60 ghi tiền đề "P0-1b (EPxx đã ra) + P0-2 (EPxx)". |
| QC-11 | Chặn | Bổ sung M-21 (vị trí x/y trung bình từng cầu thủ cánh theo phase, video thật vs anchor hiện tại) làm tiền đề bắt buộc của R-M1; sửa dòng D-2 thành "Đo M-21 (+ M-02/M-09 nếu cần)". |
| QC-12 | Cần sửa | Bổ sung M-22 (đếm tunnelling B-33) + M-23 (tỉ lệ duel tiếp xúc > 0,5 s, B-34) làm tiền đề R-RESOLVER; thêm B-33/B-34 vào cột Gap R-RESOLVER. |
| QC-13 | Cần sửa | Bổ sung M-24 (body-blocking), M-25 (shape low-block), M-26 (T_regain/T_escape phân phối); gắn M-24/M-25 → R-SPACE, M-26 → R-L10; thêm B-06/B-08/B-09 vào cột Gap §4 tương ứng. |
| QC-14 | Cần sửa | B-02/B-28 → P0-2 (EP24) với deliverable bảng khớp/lệch + danh sách writer (không giao R-SCHEDULER); B-24 → M-27 (không giao R-ANALYTICS); B-42 → M-28 + P0-3 chốt owner + R-COMM (chưa xếp). |
| QC-15 | Cần sửa | Bổ sung M-29 (thời gian đổi hướng + tốc độ còn lại sau turn vs `turnPenalty`, loại Đ, đo ngay) cho R-LOCO; xóa ánh xạ B-04 → M-05. |
| QC-16 | Cần sửa | Thêm B-12 vào cột Gap R-PHYSICS + M-15 vào tiền đề của nó. |
| QC-17 | Cần sửa | Bổ sung M-30 (baseline tactical foul + advantage) + quyết định mới D-9 (tactical foul/advantage, queue D8 PARKED); vòng R-FOUL chỉ xếp sau D-9 (placeholder ở §4). |
| QC-18 | Cần sửa | R-HARNESS ghi deliverable tường minh: (i) bảng SCN-001→006 × scenario EP14 (B-19); (ii) bảng cổng A/B × target thật, đếm cổng chưa có target (B-22). Thêm B-19/B-22 vào cột Gap R-HARNESS. |
| QC-19 | Cần sửa | Bổ sung M-31 (thí nghiệm 1-tình-huống / 2-cầu-thủ-chỉ-khác-1-attribute), loại Đ, đo ngay; B-26 tách ra khỏi tiền đề R-L9/R-L10 → vòng mới R-ATTR. |
| QC-20 | Cần sửa | Bổ sung M-32 (thí nghiệm decide 90 tick vs 6–18 tick, chỉ đo), loại Đ, đo ngay; B-31 chuyển sang R-SCHEDULER (tiền đề M-32), xóa khỏi R-UTILITY. |
| QC-21 | Cần sửa | Bỏ D-7 khỏi tiền đề R-PERCEPTION; D-7 chỉ là cổng **đánh số** trước commit/deploy, áp dụng thống nhất cho cả 3 bucket, không phải cổng mở thiết kế. |
| QC-22 | Cần sửa | R-FATIGUE tách R-FATIGUE-a (nối trên scalar hiện tại, tiền đề M-04, không cần D-5) và R-FATIGUE-b (thay mô hình, tiền đề D-5). |
| QC-23 | Cần sửa | Bỏ "R-L6 (lane)" khỏi tiền đề R-SPACE (thay bằng M-34); B-43 tách theo SP: SP05 ghi rõ tiền đề D-2 (→ R-WING), các SP khác theo tiền đề riêng. |
| QC-24 | Cần sửa | Bổ sung M-33 (run-delay/run direction, video thật) thay nhãn "M-01 (phần run generation)" ở R-L6; bổ sung M-34 (lane mở/bịt theo third + chuyền xuyên lane); tiền đề P0-2 (EP49) của R-L6 đổi thành P0-2 (EP10/EP41), EP49 để cho R-LINE. |
| QC-25 | Cần sửa | Thêm P0-2 (EP54) + M-35 (đếm tần suất xung đột) vào tiền đề R-RESOLVER; owner loose-ball resolver = R-RESOLVER (ghi vào bảng owner P0-3, xóa khỏi R-PRESS). |
| QC-26 | Cần sửa | Bổ sung M-36 (phân phối góc nhận + tỉ lệ chân không thuận) loại Đ; tiền đề R-ORIENT sửa thành "M-36, P0-2 (EP35)". |
| QC-27 | Cần sửa | Mọi mục đo nay có cột "Tiêu thụ bởi" ở §2 — 6 mục mồ côi v1 đã có consumer: M-02 → P0-4 + R-HARNESS; M-05 → M-05a/b (D-1 + R-L8); M-11 → R-RESTART; M-12 → R-SHOT; M-15 → R-PHYSICS; M-17 → M-17a/b (R-L8 + R-PERCEPTION). |
| QC-28 | Cần sửa | §0.8 mới: vòng plan không chạy suite/A/B; mục đo cần chạy code (M-01/M-06/M-16) thực hiện ở vòng đo riêng, ghi script + seed + baseline trong log vòng đo. |
| QC-29 | Cần sửa | P0-1a đổi thứ tự theo phụ thuộc thực: EP37–EP46 + EP30/EP32/EP35/EP39/EP43 trước, rồi EP47–EP54, rồi EP01–EP36 còn lại; Phase 3 mở theo EP nào P0-2 xong EP đó. |
| QC-30 | Cần sửa | Bổ sung bước P0-4 "đối chiếu fm3" (A-15) với deliverable bảng từng ô fm3 × số thật × nguồn file thô (đầu ra M-02). |
| QC-31 | Khuyến nghị | P0-3 bổ sung 2 deliverable: (i) bảng EP ↔ 5 cổng FAIL (C-15); (ii) đồ thị phụ thuộc EP55–EP60 (C-14) — cổng mở Phase 3 cho vòng EP55–EP60. |
| QC-32 | Khuyến nghị | Xóa "+ EP37" khỏi R-UTILITY (EP37 ở lại R-REACH); xóa "A-14 (phần đo)" khỏi R-REACH → vòng mới R-THIRD (tiền đề M-07). Sửa thêm: "B-43 (phần EP37)" ở v1 là gán nhầm — B-43 là EP46, phần reachability của EP37 thuộc A-01 + R-REACH qua tiền đề P0-2 (EP37). |
| QC-33 | Khuyến nghị | Chú giải namespace ở đầu file (xem trên); mọi mã MAPPING trong v2 viết dạng `MAP-Bxx`. |
| QC-34 | Khuyến nghị | §6 viết lại câu revert: không gán cho "luật vòng L5c/L4" khi chưa có bằng chứng trích dẫn; ghi rõ "revert chỉ khi có lệnh ba/parent" là quyết định của plan này. |
| — | Bổ sung QC (ghi chú) | M-17 tách M-17a (Đ, baseline pre-L8, đo ngay) / M-17b (P, đo lại sau L8). M-03: cổng BLANK tường minh (ai quyết, tiêu chí nào, vòng sau làm gì nếu BLANK). M-07: người annotate + công cụ do parent bố trí; độ đồng thuận = Cohen's κ. M-02: dữ liệu thô có trên disk (`soccertrack-data/`, xem M-02) — KHÔNG blocked, chỉ cần ghi đường dẫn + script trong vòng đo. Nguồn thứ tự thắng khi mâu thuẫn: quyết ba 2026-11-07 (L8 → L6 → L7) thắng QUEUE.md (ghi L6 → L7 → L8); QUEUE.md cần cập nhật ở vòng sau, ngoài phạm vi plan này. |

## 0. Nguyên tắc plan (bắt buộc, vi phạm là dừng vòng)

1. **Luật vòng lặp nhà:** mỗi vòng = đo thật → nêu cơ chế → sửa nháp + QC độc lập → triển khai → A/B trên seed cố định → đo lại 10 seed → KEEP hoặc REVERT. Một cơ chế một vòng. Cổng cứng trượt thì dừng + chẩn đoán, không deploy.
2. **Không mở vòng TRIỂN KHAI mới (implement/code) khi L8 còn kẹt cổng suite** — trừ việc đo, việc thiết kế không chạm locomotion, và vòng đo Phase 1. R-HARNESS và R-ANALYTICS chỉ làm **pha (a) thiết kế** trước D-1; **pha (b) triển khai** chờ R-L8 pass hoặc nhánh (d) (§3.1). Baseline của mọi vòng triển khai sau không được nhiễm deadlock goal-kick.
3. **Tương thích mọi hướng L8:** plan KHÔNG tự quyết hướng sửa L8 (a slow-to-turn coupling / b pivot cự ly gần / c tăng TURN_MAX/TURN_K / d park L8 lấy L6 trước — đang chờ ba, quyết định D-1). Mọi vòng phụ thuộc hướng L8 đều ghi rõ "chờ D-1" và chỉ làm phần độc lập hướng trước. **Mỗi vòng có tiền đề "R-L8 pass" đều có nhánh (d) tường minh ở §3.1** — không vòng nào chết kẹt vĩnh viễn nếu ba chọn (d).
4. **Toàn văn trước thiết kế:** EP nào chỉ có tên/khung thì không viết yêu cầu triển khai — chỉ xếp vòng đo + vòng lấy toàn văn (A-01). Thiết kế mù trên khung là lỗi.
5. **Quyết định của ba là cổng, không phải việc nền:** 9 quyết định D-1–D-9 (§3) là cổng mở vòng; không vòng nào được "giả định ba sẽ chốt theo hướng X" để chạy trước. D-3 ở trạng thái "chưa đủ bằng chứng" cho tới khi M-20 xong.
6. **Một chủ một slot:** EP trùng nhau (EP21/EP55, EP44/SP10, EP54/ADR-03/§10, EP17/EP27/EP60, EP33/EP15/EP27/EP51, EP37–EP46 × EP01–EP17) phải chốt owner ở P0-3 trước khi xếp vòng — không hai vòng cùng làm một slot. Loose-ball resolver thuộc R-RESOLVER (không thuộc R-PRESS).
7. **Số đo trước, số cài sau:** mọi hằng số/threshold mới (ngưỡng L10, FOV, scan interval, trigger weights, SZ/NU/DL/TI/RE/SB/FT/IG) phải có phương pháp đo + baseline thật trước khi cài; số placeholder của blueprint (§9–§13) không cài mù.
8. **Phạm vi chạy của plan này:** vòng plan (audit + xếp việc) KHÔNG sửa code, KHÔNG chạy suite/A/B, KHÔNG commit/deploy. Các mục đo Phase 1 cần chạy engine/measure script (M-01 log engine + counterfactual, M-06 `simulateShot`, M-16 đối chiếu trên A/B run) được thực hiện ở **vòng đo riêng**: mỗi mục ghi script + seed + baseline (run đã đóng băng trên disk, không chạy A/B mới) trong log vòng đo. Không mục đo nào được tự chạy suite/A/B mới trong vòng plan.
9. **Nguồn thứ tự thắng khi mâu thuẫn:** quyết ba 2026-11-07 (L8 trước, rồi L6, rồi L7) thắng QUEUE.md (đang ghi L6 → L7 → L8, đã stale). QUEUE.md cần cập nhật ở vòng sau, ngoài phạm vi plan này.

## 1. Phase 0 — Lấy toàn văn EP về disk + re-audit hẹp (tiền đề của mọi thiết kế EP)

| Bước | Việc | Ghi chú |
|---|---|---|
| P0-1a | Lấy toàn văn EP01–EP54 từ 2 đoạn ChatGPT ("Não Soccer" cũ `6aefccb8…` đã đầy; "Não Soccer (1)" mới `6af00827…` đang chạy) về disk, nguyên văn, chia file theo EP | **Việc này cần parent + browser task — coordinator/subagent không có browser.** Không lấy được toàn văn thì A-01 vẫn Chặn và mọi vòng thiết kế EP37–EP54 đều không mở được. Thứ tự lấy theo phụ thuộc thực (QC-29): (1) EP37–EP46 (nhóm A-01, chỉ có tên) + EP30/EP32/EP35/EP39/EP43 (vòng Phase 3 đầu tiên cần); (2) EP47–EP54; (3) EP01–EP36 còn lại. Phase 3 mở theo EP nào P0-2 xong EP đó, không chờ lấy hết. |
| P0-1b | Lấy toàn văn EP55–EP60 — CHỈ khi cron `chatgpt-brain-watch-30m` báo EP đã ra | Mỗi EP về thì audit hẹp + bổ sung plan, không tự động xếp vòng. Mọi tiền đề "P0-2 (EP55–EP60)" trong plan này đều hiểu là "P0-1b (EPxx đã ra) + P0-2 (EPxx)". |
| P0-2 | Re-audit hẹp từng EP theo toàn văn: đối chiếu lại gap của EP đó, ghi KHỚP / SỬA / HỦY theo từng gap; EP nào toàn văn mâu thuẫn với khung thì gap cũ hết hiệu lực | Mỗi EP re-audit xong mới được xếp vòng triển khai. File re-audit lưu cùng thư mục audit, tên `RE-AUDIT-EP<nn>.md`. Deliverable kèm theo: EP24 → bảng khớp/lệch Command Contract vs file 66 (B-02) + danh sách mọi nơi ghi `p.x/p.y` trực tiếp ngoài `movePlayer` (B-28) + đối chiếu contract EP24 vs file 66 (C-08); EP26 → đối chiếu từng điều khoản với §8.2–8.4 (B-30); EP28 → ghi rõ từng mục tổng hợp dẫn tới EP nào + trạng thái PROVISIONAL (C-09); EP47–EP54 → mỗi mã SZ/NU/DL/TI/RE/SB/FT/IG gắn 1 định nghĩa đo + 1 nguồn video thật (C-13). |
| P0-3 | Lập bảng owner cho các slot trùng (EP21/EP55, EP44/SP10, EP54/ADR-03/§10, EP17/EP27/EP60, EP33/EP15/EP27/EP51, EP37–EP46 × EP01–EP17, EP51×EP45×EP33) + loose-ball resolver → R-RESOLVER | Bảng owner là cổng mở vòng thiết kế của các EP liên quan (C-03, C-05, C-10, C-11, A-17, B-42). **Deliverable bổ sung (QC-31):** (i) bảng EP ↔ 5 cổng FAIL L5c (C-15: offsides → L6, throw-in → L5c/§3, save → joint-calibrate §2.7, lead → RCH-01/vòng 5, đứng yên → L8 + PER-03); (ii) đồ thị phụ thuộc EP55–EP60 (C-14: EP55 chặn EP59/EP60, EP56 chặn EP57/EP58). Hai bảng này là cổng mở Phase 3 cho vòng EP55–EP60. (iii) Ghi chú C-04 vào QUEUE.md ("chưa có benchmark hành vi engine-vs-game", đầu vào M-27). |
| P0-4 | Đối chiếu từng ô fm3 (Benchmark Matrix) với số đo thật (A-15) | Deliverable: bảng từng ô fm3 × số thật × nguồn file thô (đầu ra M-02). Owner: A-15 + B-23. |

\* B-30 (EP26) không xếp vòng riêng — xử lý trong P0-2 (re-audit EP26 đối chiếu §8.2–8.4).

## 2. Phase 1 — Đo (backlog đo, làm trước mọi vòng triển khai)

Chia 2 loại: **Đ (độc lập hướng L8 — làm ngay)** và **P (phụ thuộc hướng L8 — làm sau D-1)**. Mỗi mục đo ghi: gap gốc, đầu ra, và **vòng tiêu thụ** (không mục đo nào mồ côi — QC-27).

| Mã | Mục đo | Gap | Loại | Đầu ra | Tiêu thụ bởi |
|---|---|---|---|---|---|
| M-01 | 7 mục đo vòng 5: breakdown lead theo độ dài chuyền; NOT_REACHED theo runSpeed × d_short; t_start − t_kick; lane ngắn mở tại kick; reselection log; counterfactual classification (LEAD_TOO_FAR / LATE_START / WRONG_SPEED / MULTIPLE / UNREACHABLE_EVEN_WITH_SPRINT); định nghĩa lead (mục 7 ĐÃ TRẢ LỜI: từ receiver lúc kick tới flight target) | A-06, B-18, B-43 | Đ | Bảng breakdown + phân loại NOT_REACHED — tiền đề EP31, EP37/RCH-01, MAP-B07 | R-REACH, R-RESOLVER |
| M-02 | Re-QC số GSR từ dữ liệu SoccerTrack thô: stand thật 7,5%, pressDist thật 14,8%, recvDisp median thật 2,3 m — ghi chuỗi truy vết số → file thô | A-15, B-23 | Đ | 3 số có nguồn đo truy vết được — tiền đề fm3 (A-15) và mọi cổng hiệu chuẩn | P0-4, R-HARNESS (bảng B-22) |
| M-03 | Phương pháp đo scan: hướng đầu/hướng thân suy từ tracking, hoặc ghi BLANK nếu không đo được; đo False Awareness Rate trên timeline thật | B-03 (phần scan), §6 EP56 | Đ | Phương pháp đo scan + baseline False Awareness Rate — tiền đề EP56/MAP-B03 | R-PERCEPTION |
| M-04 | Đường cong mệt mỏi thật H1/H2: tốc độ sprint, pressEpisodes H1 vs H2, error rate theo energy | A-09, B-05 | Đ | Đường cong + cổng fade H2 riêng — tiền đề quyết D-5 (scalar vs tích lũy) | R-FATIGUE-a, R-FATIGUE-b, D-5 |
| M-05a | Quãng phanh thật (từ 4,5 m/s về dừng) + phân phối turn 0,5 s theo band tốc độ — SỐ ĐO NỀN để chọn hướng L8 | B-39 | Đ | Neo cho TURN_MAX/TURN_K/ABRAKE | D-1 (lựa chọn (c)), R-L8 |
| M-05b | Hiệu chuẩn lại quãng phanh/turn theo hướng L8 đã chọn (chỉ khi hướng đó làm số đo M-05a mất hiệu lực — ghi rõ phải đo lại cái gì) | B-39 | P | Hằng L8/EP34 đã hiệu chuẩn theo hướng | R-L8 |
| M-06 | Quỹ đạo bóng thật: 1 chuyền 20 m, 1 sút 25 m, 1 tạt — thời gian bay + điểm rơi vs `tFlight` phẳng; Magnus/drag tạt vs chuyền ngắn | B-35, B-36, B-37 | Đ | Chênh lệch quỹ đạo — tiền đề EP32; chạy `simulateShot` trên 1 quả sút mẫu so với `resolveShotFlight` (chỉ đo, chưa đổi code; chạy ở vòng đo riêng, §0.8) | R-PHYSICS |
| M-07 | Third-man annotation: 2 người annotate độc lập, Δt_contact/Δt_kick/Δt_release, độ đồng thuận; đếm số pha third-man/trận + tỉ lệ thành công | A-14, B-11 | Đ | Baseline third-man + phương pháp annotation — tiền đề EP05/EP46, THR-04 | R-THIRD |
| M-08 | Pattern thay người thật: phút thay, energy lúc thay, thay theo tỉ số | A-08 | Đ | Baseline thay người — tiền đề thiết kế bench/squad (EP52) | R-SUBS, D-8 |
| M-09 | Overload theo khả năng tiếp cận (arrival time) từ video thật, không đếm đầu người; tần suất overload cục bộ (hiện BLANK) | A-07, B-44 | Đ | Định nghĩa đo overload — tiền đề EP48/EP47 | R-SPACE, R-WING |
| M-10 | Press/contain thật: pressDist + contain (goal-side 5–15 m) + tỉ lệ chuyển contain→press theo từng điều kiện kích hoạt + tỉ lệ tackle 3 kết cục + regain từ bóng lỏng | B-13, B-14 | Đ | Baseline trigger gate + contain — tiền đề L7/EP07/EP39 | R-PRESS |
| M-11 | Restart thật: thời gian mỗi loại restart + interruption; throw-in/trận + conversion corner/FK + vị trí GK lúc đá phạt | A-13, B-15 | Đ | Baseline restart — tiền đề EP09/EP42/EP51 | R-RESTART |
| M-12 | Shot/save joint: on-target% + save% + rebound-second-ball theo từng loại sút, từ video thật | B-17 | Đ | Baseline joint-calibration — tiền đề EP38/EP40 (§2.7) | R-SHOT |
| M-13 | Role: consistency của role theo phase + role familiarity từ FM (vị trí tự nhiên vs vị trí xếp) | B-46 | Đ | Baseline role — tiền đề EP50/EP22 | R-ROLES |
| M-14 | Đối thủ thật đổi pressing/line theo tỉ số; tempo/lineHeight/pressIntensity của đội dẫn ≥2 bàn sau phút 75 | A-21, B-27, B-38 | Đ | Điểm gãy đo được (nếu có) — tiền đề L10/EP08/EP33/EP23 | R-L10 |
| M-15 | Aerial duel + header: tỉ lệ thắng theo vị trí + tỉ lệ header thành bàn | B-12 | Đ | Baseline aerial — tiền đề EP06 | R-PHYSICS |
| M-16 | Kiểm tra 7 số đếm `analytics.ts` vs `stats-pipeline.ts` trên cùng một A/B run đã đóng băng trên disk (run id/seed ghi trong log vòng đo, không chạy A/B mới — §0.8); định nghĩa "causality" bằng link event cha → con trên timeline thật | B-25 (phần EP55) | Đ | Bảng khớp/lệch từng thống kê — tiền đề EP55 | R-HARNESS, R-ANALYTICS |
| M-17a | Đứng yên: phân phối khoảng đứng yên liên tục engine vs thật, tách starvation decision / perception / intent — BASELINE PRE-L8, đo ngay | A-12 | Đ | Phân rã starvation pre-L8 (để so trước/sau) | R-L8, R-PERCEPTION |
| M-17b | Đo lại phân phối đứng yên sau khi L8 qua cổng suite | A-12 | P | Phân rã starvation post-L8, đối chiếu M-17a | R-L8 |
| M-18 | Phân rã throw-in theo nguồn clearance-flight: tỉ lệ throw-in dẫn tới clearance-flight ra biên trong engine theo từng nguồn (clearance / interception / first-touch-lost), đối chiếu video thật | A-13 | Đ | Bảng throw-in × nguồn — gốc lỗi throw-in 59/trận | R-PRESS (phần rest-defense) |
| M-19 | Baseline GK distribution + recycle từ video thật: số lần GK phát bóng / chuyền ngắn mở build-up + số lần GK nhận bóng lại (recycle) mỗi trận | A-19 | Đ | Baseline GK distribution/recycle — tiền đề mọi vòng distribution/d3-gk | d3-gk (§8, ngoài plan), R-L6 (phần distribution) |
| M-20 | Đo lại 5 cổng FAIL L5c sau khi L8 qua cổng suite: offsides, throw-in, save, lead, đứng yên (đúng 5 cổng AUDIT C-15 liệt kê) | A-16 | P | Bằng chứng đo cho quyết định thứ tự D-3 | D-3 |
| M-21 | Vị trí x/y trung bình từng cầu thủ cánh theo phase từ video thật, đối chiếu anchor hiện tại — xác nhận M1 là lỗi anchor hay lỗi role | A-02 | Đ | Chẩn đoán phân biệt anchor-vs-role | R-M1, R-WING, R-LINE |
| M-22 | Đếm tunnelling: với PASS_SPEED 20 m/s, 1 tick bóng đi 0,67 m — đếm số lần bóng đi qua trong 1 m của đối thủ giữa 2 tick mà không ghi interception | B-33 | Đ | Số lần tunnelling/trận | R-RESOLVER |
| M-23 | Tỉ lệ duel có tiếp xúc thân người kéo dài > 0,5 s, từ video thật | B-34 | Đ | Baseline player-contact liên tục | R-RESOLVER |
| M-24 | Số lần cầu thủ dùng thân chắn lane / chắn hướng chuyền (không tranh bóng trực tiếp) trong 1 trận, từ video thật | B-06 | Đ | Baseline body-blocking | R-SPACE |
| M-25 | Width/depth/compactness của đội phòng ngự trong các pha positional attack (low block), từ video thật | B-08 | Đ | Baseline shape low-block theo phase | R-SPACE |
| M-26 | T_regain / T_escape sau mất bóng (phân phối, không chỉ tỉ lệ ở mốc 5 s / 10 s); tách hiệu ứng transition (giây) khỏi game-state (phút) | B-09 | Đ | Phân phối T_regain/T_escape | R-L10 |
| M-27 | Chọn 1 metric và đo cùng định nghĩa trên cả engine lẫn 1 trận FC27 ghi lại (vd. through-ball/trận), ghi chênh lệch | B-24 | Đ | 1 metric engine-vs-FC27 đo song song | P0-3 (ghi chú C-04 vào QUEUE.md) |
| M-28 | Tín hiệu phối hợp quan sát được từ video thật (chỉ tay, gọi, chạy tạo khoảng trống cho đồng đội) | B-42 | Đ | Baseline tín hiệu phối hợp — tiền đề định nghĩa communication contract | P0-3 (chốt owner EP44/SP10), R-COMM |
| M-29 | Thời gian đổi hướng + tốc độ còn lại sau turn của cầu thủ thật từ video, đối chiếu với `turnPenalty` hiện tại trên cùng định nghĩa đo | B-04 | Đ | Chênh lệch turn-phase vs `turnPenalty` | R-LOCO |
| M-30 | Tỉ lệ phạm lỗi chiến thuật + số pha advantage được hưởng lợi, từ video thật | B-16 | Đ | Baseline tactical foul/advantage — tiền đề D8 | D-9, R-FOUL |
| M-31 | Thí nghiệm 1-tình-huống / 2-cầu-thủ-chỉ-khác-1-attribute (vd. vision), ghi hành vi có đổi không | B-26 | Đ | Bằng chứng attribute → hành vi | R-ATTR |
| M-32 | Thí nghiệm decide 90 tick vs 6–18 tick: đo reselection / jog-mean-lead trên 2 cấu hình — CHỈ ĐO, CHƯA ĐỔI | B-31 | Đ | Tầng tactical 5–10 Hz có giảm reselection không | R-SCHEDULER |
| M-33 | Run generation từ video thật: run-delay / run direction của người chạy chỗ | A-03 | Đ | Baseline run generation — tách lỗi run khỏi lỗi thổi trước khi bàn passer-side filter | R-L6 |
| M-34 | Số lane chuyền mở / bị bịt theo từng third + tỉ lệ chuyền xuyên lane, từ video thật | A-20 | Đ | Baseline lane cho EP02 | R-L6, R-SPACE |
| M-35 | Đếm trong 1 trận engine số lần 2+ cầu thủ cùng chọn một intent / một điểm đến mà không có bên nào nhường, đối chiếu video thật trên cùng định nghĩa xung đột | A-18 | Đ | Tần suất từng loại xung đột | R-RESOLVER |
| M-36 | Phân phối góc nhận bóng (trước/sau/ngang hông) + tỉ lệ dùng chân không thuận, từ video thật | B-03 (phần orientation/foot) | Đ | Baseline góc nhận + chân thuận — tiền đề thêm state EP35 | R-ORIENT |
| M-37 | Passing network + support availability từ video thật (SoccerTrack) | B-43 | Đ | Baseline possession network — tiền đề SP01–SP10 | R-SPACE, R-THIRD |

Ghi chú đo:
- **M-02 (đường dẫn + script):** dữ liệu thô có trên disk tại `~/workspace/SoccerAnalystAI/soccertrack-data/` — file `ball-117093-1st.npz`, `bas-117093.json`, `gsr-window-117093-1st.json` (xác minh 2026-11-08). M-02 KHÔNG blocked; script re-QC ghi tên + seed trong log vòng đo. Nếu vòng đo không tìm thấy file thô cho trận cần re-QC thì ghi "M-02 BLOCKED — thiếu file thô trận X", không tự bịa số.
- **M-03 (cổng BLANK):** BLANK do chủ vòng đo quyết khi dữ liệu tracking (GSR + SoccerTrack thô) không có trường hướng đầu sau khi đã kiểm tra cả hai nguồn; ghi rõ "BLANK vì [nguồn đã kiểm tra]". Nếu BLANK: R-PERCEPTION thiết kế với FOV là **tham số mô phỏng, không phải dữ liệu nghiên cứu**, ghi PROVISIONAL; R-ORIENT dùng M-36 (đo từ video, độc lập tracking) nên không treo theo.
- **M-07 (annotation):** 2 người annotate độc lập do parent/ba bố trí (plan không tự chỉ định người); công cụ annotation ghi tên trong log vòng đo; độ đồng thuận tính bằng **Cohen's κ**, ghi số κ vào kết quả; κ thấp thì vòng đo báo lại, không tự chốt THR-04.
- **M-01/M-06/M-16 (chạy code):** thực hiện ở vòng đo riêng theo §0.8 — ghi script + seed + baseline (run đã đóng băng) trong log vòng đo; không chạy suite/A/B mới.

## 3. Phase 2 — Quyết định của ba (cổng mở vòng, không phải việc nền)

| Mã | Quyết định | Mở vòng nào | Bằng chứng đo (tiền đề) | Nếu chưa quyết thì làm được gì |
|---|---|---|---|---|
| D-1 | Hướng sửa L8: (a)/(b)/(c)/(d) park lấy L6 trước | R-L8 (khóa), R-LOCO (EP34/EP36), R-RESOLVER (phần arrival), R-PRESS (phần A/B), R-REACH (phần hiệu chuẩn), R-UTILITY | M-05a (lựa chọn (c) cần phân phối turn + quãng phanh thật); M-17a (baseline đứng yên pre-L8) | Chỉ làm phần độc lập hướng: đo M-01–M-04, M-06–M-16, M-18–M-19, M-21–M-37; thiết kế pha (a) R-HARNESS, R-ANALYTICS |
| D-2 | M1 anchor: mở vòng sửa riêng? | R-M1, R-WING (EP04/SP05), R-LINE (EP49) | Đo M-21 (+ M-02/M-09 nếu cần) | Không viết yêu cầu wing/line-geometry |
| D-3 | Thứ tự: L6 trước L8 / P0 reachability trước L8 / giữ L8 → L6 → L7 | Thứ tự R-L6 vs R-L8 vs R-REACH | **M-20 bắt buộc** (đo lại 5 cổng FAIL L5c sau khi L8 qua cổng suite); tới khi M-20 xong, D-3 ở trạng thái "chưa đủ bằng chứng", không phải "chờ ba bấm" | Giữ nguyên hàng đợi hiện tại (L8 → L6 → L7) cho tới khi ba quyết; không xếp vòng mới đè lên |
| D-4 | EP58 "learning" là gì (adaptation / memory / neural-loại) | R-MEMORY (EP58) | Toàn văn EP58 (P0-1b + P0-2) | Không xếp EP58; EP46-SP08 cũng treo theo (chồng EP58) |
| D-5 | EP53: giữ energy scalar + nối thêm hành vi, hay thay mô hình tích lũy trạng thái | R-FATIGUE-b (EP53/MAP-B22) | M-04 (đường cong mệt mỏi H1/H2) | Chỉ làm R-FATIGUE-a (nối energy vào press + lỗi trên scalar hiện tại); không thiết kế lại MAP-B22 |
| D-6 | EP48 scope: còn "Defensive" không | R-SPACE (EP48) | M-09 (định nghĩa overload theo arrival time) | Đo M-09; không thiết kế NU01–NU10 |
| D-7 | Tách 3 bucket L11+ thành PERCEPTION / UTILITY-DECISION / BACKTEST-HARNESS để đánh số | Đánh số vòng thuộc 3 bucket trước commit/deploy (không phải cổng mở thiết kế) | — | Làm việc dưới tên làm việc chưa đánh số; không tự đánh số L11/L12/L13 |
| D-8 | Thiết kế bench/squad model cho EP52: có làm không, khi nào | R-SUBS (EP52) | M-08 (pattern thay người thật) | Chỉ đo M-08; không xếp vòng EP52 |
| D-9 | Tactical foul / advantage (queue D8 PARKED): có thiết kế quyết định có điều kiện + cost rõ không | R-FOUL (chưa xếp) | M-30 (baseline tactical foul + advantage) | Chỉ đo M-30; không xếp vòng R-FOUL |

### 3.1. Nhánh D-1 = (d) park L8 lấy L6 trước — định nghĩa cho từng vòng phụ thuộc R-L8 pass (QC-06)

"R-L8 pass" (nhánh a/b/c) = suite xanh (0 fail) + chạy xong A/B baseline 3 seed, kết quả ghi vào `IMPLEMENT-L8.md`. Nhánh (d):

| Vòng | Nhánh (d): park L8, lấy L6 trước |
|---|---|
| R-L8 | Không mở; L8 park cho tới khi ba mở lại. |
| R-LOCO | Vẫn đóng — A-04: EP34/EP36 xây trên ramp hiện tại thừa hưởng đúng limit cycle goal-kick; không thiết kế EP34/EP36 khi L8 park. M-29 (đo turn-phase) vẫn đo ngay ở Phase 1 để dùng sau. |
| R-PRESS (phần A/B) | Thiết kế làm bình thường; A/B chạy trên **baseline L6-first** (R-L6 pass + suite xanh trên locomotion pre-L8) thay cho R-L8 pass. |
| R-RESOLVER (phần arrival) | Thiết kế arrival contest rules trên baseline L6-first, ghi PROVISIONAL, kiểm tra lại khi L8 mở lại. |
| R-REACH (phần hiệu chuẩn) | Hiệu chuẩn (accel curve) trên baseline L6-first với ramp hiện tại, ghi PROVISIONAL, hiệu chuẩn lại khi L8 mở lại. Thiết kế targeting không đổi. |
| R-UTILITY | Mở khi R-L6 + R-PRESS pass trên baseline L6-first (thay cho điều kiện "R-L8 + R-L6 + R-PRESS xong"). |

## 4. Phase 3 — Vòng triển khai theo thứ tự ưu tiên

Mỗi vòng: nháp → QC độc lập → A/B seed cố định (3 seed, rồi 10 seed nếu pass) → pass mới commit/deploy; fail thì dừng + chẩn đoán, không deploy. Vòng nào có tiền đề Chặn chưa gỡ thì không mở. **Quy tắc kiểm chứng (§5 ↔ §4): mỗi gap trong §5 xuất hiện trong cột Gap của ≥1 vòng §4 (ghi rõ phần khi chia), hoặc ở P0/P1/P2 với deliverable + owner rõ ràng — xem Phụ lục V.**

| Mã vòng | Tên vòng | Gap xử lý | Tiền đề (phải xong trước) | Ghi chú |
|---|---|---|---|---|
| R-HARNESS | Backtest harness + replay hash + determinism 90' (MAP-B20/MAP-B24/EP59/EP43/EP16/EP15) | B-01, B-19, B-20, B-21, B-22, B-29, B-41, A-17 (phần bảng cổng — đầu vào cho R-GATES) | a) thiết kế: P0-2 (EP43), M-16, M-02 (bảng B-22); b) triển khai: R-L8 pass (nhánh a/b/c) hoặc baseline L6-first xanh (nhánh d); phần EP59 chờ P0-1b (EP59 đã ra) + P0-2 (EP59) | Hai pha: (a) thiết kế làm ngay, không chạm code; (b) triển khai sau cổng L8/(d). Deliverable: (i) bảng SCN-001→006 × scenario EP14 (B-19); (ii) bảng cổng A/B × target thật, đếm cổng chưa có target (B-22); (iii) determinism 90' + state hash. |
| R-ANALYTICS | Analytics §29 + EP55 causality (MAP-B23/EP21/EP55) | B-25 | a) thiết kế EP21: P0-2 (EP21), M-16; b) phần EP55: P0-1b (EP55 đã ra) + P0-2 (EP55) + P0-3 (owner EP21/EP55); triển khai sau R-HARNESS-b | Độc lập hướng L8 ở pha thiết kế; giữ nguyên file 66. |
| R-M1 | Sửa anchor nhầm cánh M1 (vòng riêng đã đề xuất) | A-02 | D-2, M-21 | Độc lập hướng L8; mở vòng theo quyết ba. |
| R-L6 | Offside deterministic + passer-side filter + lane quality (MAP-B06/MAP-B07 — đo M-34) | A-03, A-20 (phần lane cho offside), B-45 (phần L6), A-19 (phần distribution) | D-3 (thứ tự), M-33, M-34, M-19 (phần distribution), P0-2 (EP10/EP41) | EP49 thuộc R-LINE, không thuộc R-L6. Thiết kế độc lập hướng L8; A/B sau khi L8 qua cổng hoặc theo D-3. |
| R-SHOT | Joint-calibrate shot/save EP38/EP40 + §2.7 (on-target + save + rebound second ball có chủ ý) | B-17 | M-12, P0-2 (EP38/EP40) | Vòng mới v2 (QC-09). Sau R-HARNESS (cần baseline A/B); không chờ L8. |
| R-REACH | Reachability-constrained targeting EP37 + khóa target sau kick + counterfactual classification (P0/P1/P4 vòng 5) | A-06 (phần targeting), B-18 | M-01, P0-2 (EP37) | Thiết kế độc lập hướng; hiệu chuẩn (accel curve) chờ D-1; nhánh (d) xem §3.1. |
| R-L8 | Khóa hướng L8 + implement v9 + re-QC + A/B | A-04 (phần sửa deadlock), A-12 (phần stand sau L8), B-39, B-15 (phần goal-kick deadlock) | D-1, M-05a, M-05b (hiệu chuẩn theo hướng), M-17a (baseline pre-L8), M-17b (đo lại sau pass) | Chính là vòng đang kẹt — plan này không mở lại, chỉ chờ D-1. "R-L8 pass" = suite xanh (0 fail) + A/B baseline 3 seed chạy xong. |
| R-LOCO | Locomotion EP34 + dribbling EP36 (sau L8) | A-04 (phần EP34/EP36), B-39 (phần EP34), B-40, B-04 | D-1 + R-L8 pass; M-29 (đo ngay ở Phase 1, tiêu thụ khi mở) | Phụ thuộc hoàn toàn D-1. Nhánh (d): vẫn đóng (A-04). |
| R-PRESS | L7 pressing gate + contain state (EP07/EP39) | B-07, B-13, B-14, A-13 (phần rest-defense) | M-10, M-18 (rest-defense), P0-2 (EP39), D-1 (phần A/B) | Thiết kế độc lập hướng; A/B sau R-L8 (a/b/c) hoặc trên baseline L6-first (d). Loose-ball resolver thuộc R-RESOLVER, không thuộc vòng này. |
| R-RESOLVER | Conflict resolver MAP-B07: chọn 1 trong 3 hình thức (EP54 graph / ADR-03 reservation+auction / central resolver) + arrival contest rules + loose-ball auction | A-10, A-18, A-06 (phần thiết kế), B-33, B-34 | M-01, M-22, M-23, M-35, P0-2 (EP54), P0-3 (bảng owner), D-1 (phần arrival) | Không cài hai resolver song song. Owner loose-ball auction = vòng này (P0-3). |
| R-THIRD | Third-man EP05/EP46-SP (THR-01–04) | A-14, B-11, B-43 (phần third-man/support (a)) | M-07, M-37, P0-2 (EP05/EP46) | Vòng mới v2 (QC-32). Độc lập hướng L8; A/B sau harness. |
| R-PERCEPTION | Perception MAP-B03 + EP56 scanning (PER-01–04) | B-03 (phần scan), EP56 (§6), A-12 (phần perception/starvation) | M-03, M-17a, P0-1b (EP56 đã ra) + P0-2 (EP56) | Thiết kế sau khi có phương pháp đo scan; không cài số mù. Không có D-7 trong tiền đề (D-7 chỉ là cổng đánh số). Nếu M-03 BLANK: FOV là tham số mô phỏng, PROVISIONAL. |
| R-UTILITY | Utility decision liên-option (MAP-B04/12.1) | A-22 | R-L8 + R-L6 + R-PRESS xong (nhánh a/b/c) — hoặc R-L6 + R-PRESS pass trên baseline L6-first (nhánh d, §3.1) | Vòng rủi ro cao nhất — để sau L8/L6/L7. EP37 đã xóa khỏi vòng này (ở lại R-REACH); B-31 đã chuyển sang R-SCHEDULER. |
| R-SPACE | Spatial control EP47 + numerical superiority EP48 (sau MAP-B06) | A-07, B-44, B-43 (SP01–SP04, SP06–SP10, trừ SP05), B-06, B-08, C-12 | M-09, M-24, M-25, M-34, M-37, D-6 | Không đếm đầu người — đo bằng arrival time. SP05 chờ D-2 (→ R-WING). |
| R-WING | Wing play EP04/SP05 (wing-swap + overload cánh) | B-43 (phần SP05), B-10 | D-2, M-21, M-09 | Vòng mới v2 — v1 D-2 nêu tên R-WING nhưng §4 không có vòng này. |
| R-RESTART | Restart flow EP09/EP42/EP51 (corner/FK/throw-in/goal-kick: thời gian + conversion) | B-15 (phần corner header + FK), C-02 (phần restart) | M-11, P0-2 (EP09/EP42/EP51) | Vòng mới v2 (QC-02/QC-27: M-11 nay có consumer). Phần goal-kick deadlock của B-15 thuộc R-L8, không thuộc vòng này. |
| R-LINE | Defensive line EP49 + offside geometry | B-45 | D-2, M-21, R-L6 pass | Hoãn tới sau M1 và L6 A/B (DL01–DL10). |
| R-L9 | Inspire (PES 2021): đồng đội phản ứng theo playstyle của carrier | B-46 (phần L9 Inspire) | D-3 (thứ tự — sau L8/L6/L7 theo quyết ba) | Vòng mới v2 (QC-08: v1 bỏ sót L9 hoàn toàn). Trước R-ROLES. |
| R-L10 | Game-state machine 2 lớp (R-GAMESTATE) + EP08/EP23/EP33/EP57 (phần adaptation) | A-21, B-27, B-38, B-46 (phần L10), B-09, C-01, C-07 | M-14, M-26, D-3 | Nhãn R-L10 = R-GAMESTATE (v1 không ghi mã vòng R-L10). Ngưỡng đo trước khi cài số cứng; không dùng ví dụ 4-0/3-0 làm ngưỡng. |
| R-ROLES | Tactical identity EP50 + role familiarity (sau L9/L10) | B-46 (phần EP50 TI01–TI09), C-06 | M-13, R-L9 + R-L10 | Xếp sau L9/L10, không chen ngang. B-26 đã tách sang R-ATTR (không chờ L9/L10). |
| R-FATIGUE-a | Nối energy vào press/lỗi trên scalar hiện tại (MAP-B22/§2.12) | B-05 | M-04 | Không cần D-5. |
| R-FATIGUE-b | Thay mô hình tích lũy trạng thái EP53 | A-09 | M-04, D-5 | Thay kiến trúc MAP-B22, không phải REFACTOR nhỏ. |
| R-ATTR | Attribute → hành vi contract EP22/S-11 | B-26 | M-31 | Vòng mới v2 (QC-19). Độc lập L9/L10. |
| R-SUBS | Bench/squad model + EP52 thay người | A-08 | M-08, D-8 | Không xếp khi chưa có thiết kế bench được ba duyệt. |
| R-MEMORY | Team memory EP58 + EP46-SP08 (sau khi định nghĩa learning) | A-11, B-43 (phần SP08) | D-4, P0-1b (EP58 đã ra) + P0-2 (EP58) | Dạng neural bị loại theo luật nhà. SP08 chờ D-4. |
| R-SCHEDULER | Event scheduler tập trung EP30 + lifecycle event | A-05, B-31, B-32, C-10 | P0-2 (EP30), M-32, R-HARNESS-b (determinism) | Không áp mù — vẽ lifecycle đè lên 4 điểm hiện tại trước. B-02/B-28 thuộc P0-2 (EP24), không thuộc vòng này. |
| R-PHYSICS | Ball physics EP32: nối tốc độ phẳng với vật lý bay + stepBall theo action | B-35, B-36, B-37, B-12, B-43 (phần SP01/SP03 tốc độ chuyền (c)) | M-06, M-15, P0-2 (EP32) | Không mượn công thức EA (BLANK); `simulateShot` chỉ nối sau khi đo chênh lệch. |
| R-ORIENT | Body orientation + foot selection EP35 (module mới có state mới) | B-03 (phần orientation/foot) | M-36, P0-2 (EP35) | State mới — thiết kế sau khi đo góc nhận + chân thuận. |
| R-GATES | Gộp cổng acceptance EP17/EP27/EP60 thành một bảng (không thêm cổng mới) | A-17 (phần gộp bảng) | P0-3 (bảng owner), P0-1b (EP60 đã ra) + P0-2 (EP60), R-HARNESS (bảng cổng A/B) | Chỉ lập bảng + ghi rõ "G-blueprint" vs cổng nhà G1/G2/G3. |
| R-FOUL | (CHƯA XẾP — placeholder) Tactical foul / advantage (queue D8 PARKED) | B-16 | M-30, D-9 | Chỉ mở sau D-9. |
| R-COMM | (CHƯA XẾP — placeholder) Communication contract EP44/SP10 | B-42, B-43 (phần SP10) | M-28, P0-3 (chốt owner EP44/SP10) | Chỉ mở sau P0-3 chốt owner. |

## 5. Bảng ánh xạ gap → vòng (tra nhanh — mọi gap đều có nhà)

Quy tắc: mỗi gap xuất hiện trong cột Gap của ≥1 vòng §4 (ghi rõ phần khi chia), hoặc ở P0/P1/P2 với deliverable + owner rõ ràng. Không gap nào chỉ xuất hiện ở §5.

| Gap | Nhà | Gap | Nhà |
|---|---|---|---|
| A-01 | P0-1a + P0-2 (re-audit EP37–EP46) | B-29 | R-HARNESS |
| A-02 | R-M1 | B-30 | P0-2 (EP26, đối chiếu §8.2–8.4) |
| A-03 | R-L6 | B-31 | R-SCHEDULER (tiền đề M-32) |
| A-04 | R-L8 (deadlock) + R-LOCO (EP34/EP36) | B-32 | R-SCHEDULER |
| A-05 | R-SCHEDULER | B-33, B-34 | R-RESOLVER (tiền đề M-22/M-23) |
| A-06 | R-REACH (targeting) + R-RESOLVER (thiết kế) | B-35, B-36, B-37 | R-PHYSICS |
| A-07 | R-SPACE | B-38 | R-L10 |
| A-08 | R-SUBS | B-39 | R-L8 (tiền đề M-05a/M-05b) + R-LOCO (phần EP34) |
| A-09 | R-FATIGUE-b | B-40 | R-LOCO |
| A-10 | R-RESOLVER | B-41 | R-HARNESS |
| A-11 | R-MEMORY | B-42 | M-28 + P0-3 (owner) + R-COMM (chưa xếp) |
| A-12 | M-17a/M-17b + R-L8 (stand) + R-PERCEPTION (perception) | B-43 | R-SPACE (SP01–SP04, SP06–SP10 trừ SP05) + R-THIRD (third-man/support (a)) + R-WING (SP05, chờ D-2) + R-PHYSICS (SP01/SP03 tốc độ chuyền (c)) + R-MEMORY (SP08, chờ D-4) + R-COMM (SP10, chờ P0-3) |
| A-13 | M-18 + L5c/§3 (§8, ngoài plan) + R-PRESS (rest-defense) | B-44 | R-SPACE |
| A-14 | R-THIRD (tiền đề M-07) | B-45 | R-LINE (phần line geometry) + R-L6 (phần L6) |
| A-15 | P0-4 (bảng fm3, đầu vào M-02) | B-46 | R-ROLES (EP50) + R-L9 (phần Inspire) + R-L10 (phần game-state) |
| A-16 | M-20 + D-3 (quyết thứ tự) | C-01 | R-L10 (phần EP45) |
| A-17 | R-GATES (gộp bảng) + R-HARNESS (bảng cổng, đầu vào) | C-02 | P0-3 (bảng EP51×EP45×EP33) + R-RESTART (phần restart) |
| A-18 | R-RESOLVER (tiền đề M-35) | C-03 | P0-3 (bảng owner EP37–EP46 × EP01–EP17) |
| A-19 | M-19 + d3-gk (§8, ngoài plan) + R-L6 (phần distribution) | C-04 | P0-3 (ghi chú vào QUEUE.md, đầu vào M-27) |
| A-20 | R-L6 (lane cho offside) + R-SPACE (lane geometry) | C-05 | P0-3 (bảng owner EP21/EP55) |
| A-21 | R-L10 | C-06 | R-ROLES (phần familiarity) |
| A-22 | R-UTILITY | C-07 | R-L10 (phần baseline adaptation) |
| B-01 | R-HARNESS | C-08 | P0-2 (EP24) |
| B-02 | P0-2 (EP24, bảng khớp/lệch contract) | C-09 | P0-2 (EP28) |
| B-03 | R-PERCEPTION (phần scan, M-03) + R-ORIENT (phần orientation/foot, M-36) | C-10 | R-SCHEDULER |
| B-04 | R-LOCO (tiền đề M-29, đo ngay) | C-11 | P0-3 (sơ đồ ranh giới EP33/EP15/EP27/EP51) |
| B-05 | R-FATIGUE-a | C-12 | R-SPACE (phần định nghĩa đo SZ) |
| B-06 | R-SPACE (tiền đề M-24) | C-13 | P0-2 (định nghĩa đo theo từng mã EP47–EP54) |
| B-07 | R-PRESS | C-14 | P0-3 (đồ thị phụ thuộc EP55–EP60) |
| B-08 | R-SPACE (tiền đề M-25) | C-15 | P0-3 (bảng EP ↔ 5 cổng FAIL) |
| B-09 | R-L10 (tiền đề M-26) | | |
| B-10 | R-WING (tiền đề M-09) | | |
| B-11 | R-THIRD (tiền đề M-07) | | |
| B-12 | R-PHYSICS (tiền đề M-15) | | |
| B-13, B-14 | R-PRESS | | |
| B-15 | R-RESTART (corner header + FK) + R-L8 (goal-kick deadlock) | | |
| B-16 | M-30 + D-9 + R-FOUL (chưa xếp) | | |
| B-17 | R-SHOT (tiền đề M-12) | | |
| B-18 | R-REACH | | |
| B-19 | R-HARNESS (deliverable bảng SCN) | | |
| B-20 | R-HARNESS | | |
| B-21 | R-HARNESS | | |
| B-22 | R-HARNESS (deliverable bảng cổng A/B × target) | | |
| B-23 | M-02 + P0-4 | | |
| B-24 | M-27 (đo; đầu ra → P0-3/C-04) | | |
| B-25 | R-ANALYTICS | | |
| B-26 | R-ATTR (tiền đề M-31) | | |
| B-27 | R-L10 | | |
| B-28 | P0-2 (EP24, danh sách writer p.x/p.y) | | |

## 6. Cổng dừng / điều kiện dừng plan

- Dừng toàn plan bổ sung khi: ba quyết dừng / ba đổi thứ tự làm vô hiệu Phase 3 / "Não Soccer (1)" ra EP mới mâu thuẫn với audit này (khi đó re-audit hẹp EP mới trước khi chạy tiếp, không chạy mù).
- Dừng từng vòng khi: cổng cứng A/B trượt (dừng + chẩn đoán, không deploy); tiền đề Chặn của vòng chưa gỡ; toàn văn EP của vòng mâu thuẫn với khung đã audit (re-audit trước).
- **REVERT:** vòng trượt cổng thì dừng + chẩn đoán, không deploy; **REVERT code chỉ thực hiện khi có lệnh của ba/parent** — đây là quyết định của plan này. (Luật vòng nhà: đo lại 10 seed → KEEP hoặc REVERT là kết quả đo; việc revert code đã triển khai cần lệnh ba, không tự revert.)
- Plan này hết hiệu lực ở mức khung khi P0-1a xong (toàn văn về) — khi đó re-audit hẹp từng EP và cập nhật plan lên v3 (không dùng v2 làm yêu cầu triển khai cho EP chưa re-audit).

## 7. Việc cần parent / browser (plan v2 không tự làm được)

1. **P0-1a lấy toàn văn EP01–EP54** — cần browser task (coordinator không có browser). Đây là việc chặn nhiều nhất (A-01).
2. **9 quyết định D-1–D-9** — cần ba quyết (qua parent báo cáo). D-3 chỉ quyết được sau khi M-20 xong.
3. **Lấy EP mới từ "Não Soccer (1)"** khi ChatGPT bổ sung tiếp (EP55 đã ra? cron `chatgpt-brain-watch-30m` đang theo dõi) — mỗi EP mới về thì audit hẹp + bổ sung plan, không tự động xếp vòng (P0-1b).
4. **M-07 annotation:** cần parent/ba bố trí 2 người annotate độc lập + công cụ annotation.
5. **M-02 script re-QC:** tên script + seed ghi trong log vòng đo (dữ liệu thô đã có trên disk, xem M-02).

## 8. Vòng ngoài plan — theo dõi trạng thái (QC-04)

Plan không sở hữu các vòng này, không đặt cổng cho chúng — chỉ theo dõi trạng thái để biết A-13/A-19 đóng hay chưa.

| Vòng ngoài | Theo dõi ở file | Ai cập nhật | Gap liên quan đóng khi |
|---|---|---|---|
| L5c / §3 (sửa gốc clearance-flight) | `cycles/cycle-l5c-diag-2026-11-06/IMPLEMENT-L5c.md` | Coordinator, mỗi khi file đó đổi | A-13: L5c/§3 đóng + M-18 xong + R-PRESS phần rest-defense pass |
| d3-gk (GK distribution/recycle design) | `FC27-MECHANISMS-QUEUE.md` §2.10 + design doc cycle-l6 | Coordinator, mỗi khi queue/design đổi | A-19: design d3-gk được quyết + M-19 xong + R-L6 phần distribution pass |

## Phụ lục V — Kiểm chứng đối chiếu (chạy sau khi viết v2)

Phương pháp: script grep trên file này (không sửa nội dung khi kiểm chứng).

- **§5 ↔ §4:** mọi mã gap trong §5 phải xuất hiện trong cột Gap của ≥1 vòng §4 (ghi rõ phần khi chia), hoặc ở P0/P1/P2 với deliverable + owner. Kết quả (script 2026-11-08): §5 có đủ **83/83** mã (A-01–A-22, B-01–B-46, C-01–C-15, không thiếu không thừa); **66** mã có mặt trong cột Gap §4; **17** mã còn lại (A-01, A-15, A-16, B-02, B-23, B-24, B-28, B-30, C-03, C-04, C-05, C-08, C-09, C-11, C-13, C-14, C-15) đều có nhà ở P0/P1/P2 với deliverable + owner; **0** mã chỉ xuất hiện ở §5 mà không có nhà; **0** mã ở §4 mà không có ở §5. PASS.
- **Mục đo ↔ consumer:** mọi mã M-01–M-37 phải có ≥1 vòng §4 (hoặc P0/P2/D-x) liệt kê làm tiền đề/đầu vào. Kết quả (script 2026-11-08): **39/39** mục đo (M-01–M-04, M-05a/b, M-06–M-16, M-17a/b, M-18–M-37) đều có consumer; **0** mục mồ côi (v1 có 6). PASS.
- **Mã gap ma:** 2 mã QC-01 nêu không còn xuất hiện như mã gap đang dùng trong §2–§5 (chỉ còn nhắc tên trong bảng đối chiếu QC ở đầu file). Kết quả (script 2026-11-08): **0** hit trong §2–§5. PASS.
- **Quyết định:** D-1–D-9 đủ 9 quyết định, khớp AUDIT §7 (D-1–D-8) + D-9 mới (queue D8 PARKED).
