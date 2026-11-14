# QC ĐỘC LẬP — PLAN-BO-SUNG-v1.md (vòng QC-1)

- Đối tượng QC: `PLAN-BO-SUNG-v1.md` (157 dòng, ngày 2026-11-08)
- Chuẩn đối chiếu: `AUDIT-EP-GAPS.md` (83 gap sau khử trùng: 22 Chặn / 46 Cần sửa / 15 Khuyến nghị, từ 111 gap thô; §2 A-01–A-22, §3 B-01–B-46, §4 C-01–C-15, §7 D-1–D-8)
- Bối cảnh: `nao-soccer-EP-catalog.md`, `FC27-MECHANISMS-QUEUE.md` (hàng đợi L5c → L6 → L7 → L8 → L9 → L10 → L11+)
- Phương pháp: chỉ làm việc trên disk, không browser, không sửa code, không sửa file plan. Đối chiếu bằng đọc tay + script kiểm tra tập hợp (gap IDs trong §5 vs cột "Gap xử lý" §4; M-01–M-17 vs tiền đề §4; D-1–D-8 vs AUDIT §7).
- Trạng thái plan sau QC này: **KHÔNG green_bug_free / KHÔNG Done.** Plan cần v2 sửa các finding Chặn trước khi thành final.

## 0. Kết quả kiểm tra nhanh (để v2 không phải đo lại)

| Hạng mục | Kết quả |
|---|---|
| Số lượng headline | PASS — plan header ghi đúng 83 gap / 22 Chặn / 46 Cần sửa / 15 Khuyến nghị, từ 111 gap thô (khớp AUDIT §1). |
| Bao phủ danh nghĩa §5 | PASS danh nghĩa, FAIL thực chất — §5 liệt kê đủ 83/83 mã gap (script xác minh, không thiếu mã nào), nhưng **37/83 gap chỉ xuất hiện ở §5 dưới dạng ghi chú "(phần …)" mà không có trong cột "Gap xử lý" của bất kỳ vòng §4 nào** (xem QC-12–QC-20, QC-31). Liệt kê tên ≠ có bước làm. |
| Mã gap lạ | FAIL — §4 dùng B-50, B-51 không tồn tại trong audit (QC-01). |
| Quyết định D-1–D-8 | PASS về mặt liệt kê — đủ 8 quyết định, nội dung các lựa chọn khớp AUDIT §7 (D-1 a/b/c/d, D-2 M1, D-3 ba phương án thứ tự, D-4 learning, D-5 scalar vs tích lũy, D-6 Defensive, D-7 tách bucket, D-8 bench). FAIL về mặt cổng: một số vòng ghi tiền đề quyết định mâu thuẫn với bảng §3 (QC-21, QC-22), và D-1 không liệt kê đủ vòng nó mở (QC-06). |
| L8 "không mở lại" | PASS ở câu chữ — §4 dòng 73: R-L8 "plan này không mở lại, chỉ chờ D-1". FAIL ở hệ quả — nhiều vòng khác vẫn hard-gate trên R-L8 pass mà không có nhánh (d) park (QC-06). |
| P0-1 cần parent/browser | PASS — §1 dòng 21 và §7 mục 1 ghi đúng việc này cần parent + browser task. |
| R-LINE chờ D-2 + R-L6 | PASS — khớp AUDIT B-45 ("hoãn DL01–DL10 tới sau khi ba quyết M1 và L6 chạy A/B"). |
| R-GAMESTATE từ chối ngưỡng cứng | PASS — §4 dòng 85: "không dùng ví dụ 4-0/3-0 làm ngưỡng", khớp AUDIT A-21. |
| Đo M-01–M-17 | 17/17 mục đo được định nghĩa, nhưng **6 mục đo mồ côi, không vòng §4 nào liệt kê làm tiền đề** (QC-27). |

## 1. Findings CHẶN (11)

### QC-01 — [Chặn] Mã gap B-50, B-51 không tồn tại trong audit
- Bằng chứng: `PLAN-BO-SUNG-v1.md:46` — M-16: "tiền đề EP55 (B-50/B-51)"; `:69` — R-ANALYTICS, cột Gap: "B-25, B-50, B-51, C-05". Script grep `AUDIT-EP-GAPS.md`: `B-50` = 0 hit, `B-51` = 0 hit; audit chỉ có B-01–B-46. §5 không hề có B-50/B-51 (chúng chỉ xuất hiện ở §2 M-16 và §4 R-ANALYTICS).
- Hậu quả: R-ANALYTICS tuyên bố xử lý 2 gap không ai định nghĩa — không thể QC, không thể nghiệm thu. Có thể tác giả plan lấy B-50/B-51 từ scratch file của auditor (G-…?) mà không đổi tên về mã audit, nhưng plan không ghi chú nguồn.
- Sửa cho v2: hoặc xóa B-50/B-51 khỏi M-16 và R-ANALYTICS, hoặc định nghĩa rõ chúng là gì (trích đúng gap gốc trong `scratch-gaps-*.md`, ghi ID gốc) và bổ sung vào §5. Không để mã gap không có định nghĩa trong plan final.

### QC-02 — [Chặn] B-15 có ba "nhà" mâu thuẫn nhau, footnote còn gán nhầm B-15 = EP26
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:68` — R-HARNESS, cột Gap có "B-15*".
  - `:91` (footnote): "* B-15 (EP26) không xếp vòng riêng — xử lý trong P0-2 (re-audit EP26 đối chiếu §8.2–8.4)."
  - `:132` (§5): "B-15 | R-LINE (phần set piece)".
  - Đối chiếu audit: B-15 = EP09 "Corner header instant-style + FK không GK set + FK conversion 13,8%" (AUDIT §3); còn EP26 + đối chiếu §8.2–8.4 là **B-30**, không phải B-15.
- Hậu quả: cùng một mã gap vừa thuộc R-HARNESS, vừa "không xếp vòng riêng, xử lý trong P0-2", vừa thuộc R-LINE — và footnote gán nội dung của B-30 cho B-15. Khi chạy, không ai biết B-15 (corner/FK) do vòng nào làm, và B-30 có nguy cơ bị tưởng đã xử lý qua footnote này. Đây là lỗi ánh xạ, không phải lỗi diễn đạt.
- Sửa cho v2: chọn MỘT nhà duy nhất cho B-15 (đề xuất: vòng set-piece/restart — nhưng xem QC-17, hiện không có vòng nào như vậy; hoặc tách B-15 thành 3 phần: corner header, FK GK-set, goal-kick deadlock → mỗi phần một vòng + tiền đề M-11). Sửa footnote thành B-30 (EP26), và xóa "B-15*" khỏi R-HARNESS nếu B-15 không thuộc harness.

### QC-03 — [Chặn] R-HARNESS + R-ANALYTICS chen ngang L8 — vi phạm chính nguyên tắc §0.2 và D-3 của plan
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:10` (§0.2): "Không mở vòng triển khai mới khi L8 còn kẹt cổng suite — trừ việc đo và việc thiết kế không chạm locomotion".
  - `:55` (D-3): "Giữ nguyên hàng đợi hiện tại (L8 → L6 → L7) cho tới khi ba quyết; không xếp vòng mới đè lên".
  - `:68–69` (§4): R-HARNESS "làm đầu tiên vì mọi vòng sau dùng nó", R-ANALYTICS ngay sau — cả hai đều là **vòng triển khai** (build harness + analytics), không phải việc đo, không phải việc thiết kế thuần.
  - `FC27-MECHANISMS-QUEUE.md`: "L5c đang chạy xong đã rồi mới xếp hàng áp cơ chế — không chen ngang vòng đang chẩn đoán/triển khai"; thứ tự ba quyết (MEMORY 2026-11-07): L8 trước, rồi L6, rồi L7.
- Hậu quả: plan tự phá cổng của chính nó — hai vòng triển khai mới được xếp trước L8 đang kẹt suite (150/164, 12 fail mới theo AUDIT A-04). Nếu harness/analytics được build trên engine đang kẹt L8, baseline của chúng nhiễm deadlock goal-kick, rồi mọi vòng sau dùng harness đó làm nền sẽ đo sai.
- Sửa cho v2: hoặc (a) hạ R-HARNESS/R-ANALYTICS xuống sau R-L8 (chỉ làm phần thiết kế harness/analytics trước D-1, không implement), hoặc (b) ghi rõ ngoại lệ có căn cứ và được ba duyệt (vì sao harness là tiền đề bắt buộc, không phải "vòng triển khai mới"), kèm cổng: harness chỉ đo trên seed/baseline đã đóng băng, không A/B trên suite đang đỏ. Không giữ cả §0.2 và thứ tự §4 như hiện tại — hai điều đó mâu thuẫn nhau.

### QC-04 — [Chặn] A-13 và A-19 chỉ được "ánh xạ" sang vòng đang mở ngoài plan (L5c / d3-gk) — không có bước đo, không có cổng đóng gap
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:109` (§5): "A-13 | L5c/§3 (đang mở) + R-PRESS (phần rest-defense)"; `:115`: "A-19 | d3-gk (đang mở) + R-L6 (phần distribution)".
  - AUDIT A-13 (§2) yêu cầu **đo**: "tỉ lệ throw-in dẫn tới clearance-flight ra biên trong engine theo từng nguồn (clearance / interception / first-touch-lost), đối chiếu với video thật trước khi bàn rest-defense". M-11 (`:41`) chỉ đo thời gian restart + throw-in/trận + conversion — **không có phân rã theo nguồn clearance-flight**. R-PRESS (`:75`) có tiền đề M-10, P0-2 (EP39), D-1 — không có M-11, không có chẩn đoán clearance-flight. Nghĩa là rest-defense có thể được thiết kế trước khi biết gốc lỗi throw-in 59/trận.
  - AUDIT A-19 (§2) yêu cầu **đo baseline**: "số lần GK phát bóng / chuyền ngắn mở build-up + số lần GK nhận bóng lại (recycle) mỗi trận, từ video thật, trước khi bàn design d3-gk". **Không có mục đo M- nào** đo GK distribution/recycle (M-11 chỉ có "vị trí GK lúc đá phạt"). R-L6 (`:71`) có tiền đề D-3, M-01, P0-2 (EP49) — không có baseline GK nào.
- Hậu quả: hai gap Chặn được "xử lý" bằng cách trỏ sang vòng ngoài plan mà plan không sở hữu, không đặt cổng, không đặt bước đo. Khi L5c/d3-gk đóng hay mở, plan không có tiêu chí nào để biết A-13/A-19 đã xong chưa.
- Sửa cho v2: bổ sung M-18 (A-13: phân rã throw-in theo nguồn clearance-flight, engine + video thật) làm tiền đề bắt buộc của R-PRESS phần rest-defense; bổ sung M-19 (A-19: baseline GK distribution + recycle từ video thật) làm tiền đề của mọi vòng distribution/d3-gk. Ghi rõ L5c/d3-gk là vòng ngoài plan thì plan chỉ theo dõi trạng thái của chúng ở đâu (file nào, ai cập nhật), không "ánh xạ" suông.

### QC-05 — [Chặn] A-16 chỉ ánh xạ sang D-3 (một quyết định) — không có bước đo nào làm bằng chứng cho quyết định đó
- Bằng chứng: `PLAN-BO-SUNG-v1.md:112` (§5): "A-16 | D-3 (ba quyết thứ tự)". Không có M- nào, không có vòng nào khác cho A-16.
- Đối chiếu AUDIT A-16 (§2, cột Đo/kiểm chứng): "Đo lại 5 cổng L5c đang trượt sau khi L8 qua cổng suite, rồi đối chiếu xem cổng nào chặn L6 trước L8 và cổng nào chặn ngược lại, làm bằng chứng cho ba quyết thứ tự".
- Hậu quả: ba được yêu cầu quyết thứ tự (D-3) mà không có bằng chứng đo nào trong plan để quyết — đúng lỗi mà audit cảnh báo. D-3 trở thành quyết định mù, vi phạm nguyên tắc §0.7 "số đo trước, số cài sau" của chính plan.
- Sửa cho v2: bổ sung mục đo M-20 (đo lại 5 cổng FAIL L5c sau khi L8 qua cổng suite: offsides, throw-in, save, lead, đứng yên — theo đúng 5 cổng AUDIT C-15 liệt kê) và ghi M-20 là tiền đề bắt buộc của D-3. Cho tới khi M-20 xong, D-3 chỉ ở trạng thái "chưa đủ bằng chứng", không phải "chờ ba bấm".

### QC-06 — [Chặn] Plan tuyên bố "tương thích mọi hướng L8" (§0.3) nhưng nhiều vòng hard-gate trên R-L8 pass — không có nhánh nào cho D-1 = (d) park L8 lấy L6 trước
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:11` (§0.3): "plan KHÔNG tự quyết hướng sửa L8… Mọi vòng phụ thuộc hướng L8 đều ghi rõ 'chờ D-1'".
  - `:74` R-LOCO: tiền đề "D-1 + R-L8 pass (suite xanh + A/B baseline)" — "Phụ thuộc hoàn toàn D-1".
  - `:75` R-PRESS: "A/B sau R-L8".
  - `:78` R-UTILITY: tiền đề "R-L8 + R-L6 + R-PRESS xong (rủi ro cao nhất, làm sau)".
  - `:53` (D-1) liệt kê vòng D-1 mở: R-L8, R-LOCO, R-RESOLVER, R-PRESS — **không liệt kê R-REACH** (dù `:72` R-REACH ghi "hiệu chuẩn (accel curve) chờ D-1") và không liệt kê R-UTILITY (dù nó chờ R-L8).
- Hậu quả: nếu ba chọn (d) park L8 lấy L6 trước, R-L8 không bao giờ "pass" — R-LOCO, R-PRESS (A/B), R-UTILITY chết kẹt vĩnh viễn mà plan không có đường vòng, không có điều kiện thoát, không định nghĩa "R-L8 pass" thay bằng gì trong nhánh (d). Đây là rò rỉ hướng giả định: plan ngầm giả định L8 cuối cùng sẽ pass (hướng a/b/c), chỉ hoãn việc, không hề thiết kế cho nhánh (d).
- Sửa cho v2: với mỗi vòng có tiền đề R-L8 pass, viết nhánh (d) tường minh: ví dụ R-PRESS A/B chạy trên baseline L6-first với điều kiện nào, R-LOCO làm được phần nào khi L8 park (thiết kế EP34 trên ramp hiện tại bị cấm theo A-04 — ghi rõ phần nào vẫn làm được), R-UTILITY mở khi nào nếu L8 park dài hạn. Đồng thời sửa bảng D-1 cho đủ: thêm R-REACH (phần hiệu chuẩn) và R-UTILITY vào danh sách vòng D-1 ảnh hưởng.

### QC-07 — [Chặn] M-05 hoãn sau D-1 tạo vòng tròn "quyết không có số đo" — và thứ tự M-05 vs R-L8 không được định nghĩa
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:35` — M-05 (quãng phanh thật + phân phối turn 0,5 s theo band tốc độ), loại P: "chỉ đo sau D-1 (tránh đo rồi phải đo lại theo hướng khác)".
  - AUDIT B-39 (§3) yêu cầu đo quãng phanh + phân phối turn **trước khi khóa hằng L8/EP34** ("TURN_MAX/TURN_K chỉ neo trên 1 số thật… ABRAKE PROVISIONAL thuần"). AUDIT A-04 (§2) nói "không đo thêm cho EP34 cho tới khi ba chọn hướng" — đó là lệnh cấm đo cho **EP34**, không phải lệnh cấm đo quãng phanh/turn nói chung.
  - Hướng (c) "tăng TURN_MAX/TURN_K" không thể quyết có căn cứ nếu chưa có phân phối turn thật và quãng phanh thật — đúng hai thứ M-05 đo. Plan bắt ba quyết D-1 trước, rồi mới đo thứ cần để quyết D-1.
  - Thêm nữa: R-L8 (`:73`) có tiền đề chỉ D-1, không có M-05; R-LOCO (`:74`) có tiền đề D-1 + R-L8 pass, không có M-05. Không chỗ nào nói M-05 chạy trước R-L8 implement v9 hay sau — mà v9 (hướng c) chính là vòng thay TURN_MAX/TURN_K.
- Sửa cho v2: tách M-05 thành M-05a (đo, làm ngay, loại Đ — quãng phanh + phân phối turn thật, vì đây là số đo nền độc lập hướng, dùng để **chọn** hướng) và M-05b (hiệu chuẩn lại theo hướng đã chọn, sau D-1 — nếu hướng đó làm số đo cũ mất hiệu lực thì ghi rõ phải đo lại cái gì). Ghi M-05a là tiền đề của D-1 (lựa chọn c) và của R-L8.

### QC-08 — [Chặn] L9 Inspire hoàn toàn vắng mặt trong plan; R-ROLES chờ hai vòng không được định nghĩa (R-L9, R-L10)
- Bằng chứng: grep toàn plan — "L9" chỉ xuất hiện 1 lần, tại `PLAN-BO-SUNG-v1.md:81` R-ROLES: tiền đề "M-13, R-L9 + R-L10 (xếp hàng sẵn, chưa làm)". Không có vòng R-L9 nào trong §4, không có dòng nào mô tả L9 Inspire (đồng đội phản ứng theo playstyle của carrier — `FC27-MECHANISMS-QUEUE.md`, lineage L-15, "ưu tiên cao", tiền thân luật ba 03/11). R-L10 cũng không có vòng riêng — chỉ có R-GAMESTATE (`:85`) là "L10 game-state machine", không ghi mã vòng R-L10.
- Hậu quả: R-ROLES có tiền đề treo trên vòng không tồn tại trong plan — không ai biết khi nào tiền đề thỏa, ai làm R-L9, R-L9 xếp ở đâu so với L8/L6/L7. L9 là vòng duy nhất trong Top-5 + lineage mà plan bỏ sót hoàn toàn, trong khi AUDIT B-46 (§3) bắt EP50 xếp sau L9/L10.
- Sửa cho v2: bổ sung vòng R-L9 (Inspire) vào §4 với gap liên quan, tiền đề, vị trí trong hàng đợi (sau L8/L6/L7 theo quyết ba, trước R-ROLES), hoặc ghi rõ bằng văn bản: "L9 chưa xếp trong plan bổ sung này vì [lý do], R-ROLES do đó TREO cho tới plan sau" — không để tiền đề trỏ tới vòng ma.

### QC-09 — [Chặn] B-17 (joint-calibrate shot/save, §2.7) bị ánh xạ sai vòng — R-PRESS không phải nhà của nó, M-12 mồ côi
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:134` (§5): "B-17 | R-PRESS (phần joint-calibrate §2.7)".
  - `:75` R-PRESS: tên vòng "L7 pressing gate + contain state + loose-ball resolver (EP07/EP39)", cột Gap "B-07, B-13, B-14, B-10" — **không có B-17**; tiền đề "M-10, P0-2 (EP39), D-1" — **không có M-12**.
  - AUDIT B-17 (§3): on-target ~50% (thật ~33%), save ~87% (thật ~70%), cần joint-calibrate accuracy + save cùng lúc (queue §2.7) + rebound second ball có chủ ý. M-12 (`:42`) chính là baseline joint này ("tiền đề EP38/EP40 (§2.7)") — nhưng **không vòng §4 nào liệt kê M-12 làm tiền đề** (xem QC-27).
- Hậu quả: hiệu chuẩn sút/cứu — một trong 5 cổng FAIL L5c (save 63,3% vs band 63,8%, và on-target/save lệch từng thành phần) — không có vòng nào sở hữu. Nhét nó vào R-PRESS (pressing) là sai chuyên môn: pressing gate không hiệu chuẩn accuracy/save roll.
- Sửa cho v2: lập vòng riêng R-SHOT (joint-calibrate EP38/EP40 + §2.7: on-target + save + rebound second ball), tiền đề M-12 + P0-2 (EP38/EP40), xếp sau R-HARNESS (cần A/B baseline) nhưng không chờ L8. Xóa B-17 khỏi R-PRESS trong §5.

### QC-10 — [Chặn] EP55–EP60 chưa được viết mà 5 vòng đã phụ thuộc vào re-audit toàn văn của chúng (P0-2)
- Bằng chứng:
  - Catalog: EP55–EP60 chỉ là **bảng lộ trình 1 dòng mô tả mỗi EP** trong đoạn mới; EP55 là "tiếp theo", EP56–EP60 chưa có thân. Plan `:157` (§7.3) tự hỏi: "EP55 đã ra? cron `chatgpt-brain-watch-30m` đang theo dõi".
  - Nhưng P0-1 (`:21`) yêu cầu "Lấy toàn văn EP01–EP60" như thể cả 60 EP đều đã tồn tại để lấy; và §4 đặt tiền đề P0-2 cho: R-HARNESS — "P0-2 (re-audit EP43/EP59)" (`:68`); R-ANALYTICS — "P0-2" cho EP55 (`:69`); R-PERCEPTION — "P0-2 (EP56)" (`:77`); R-MEMORY — "P0-2 (EP58)" (`:83`); R-GATES — cần bảng EP60 (`:89`, qua P0-3/A-17, AUDIT A-17 yêu cầu bảng từ toàn văn EP60).
- Hậu quả: P0-1 không thể "xong" cho EP55–EP60, và 5 vòng trên bị khóa bởi tiền đề không thể thỏa cho tới khi ChatGPT viết xong các EP đó — plan không phân biệt "chưa lấy về" với "chưa được viết", không có cổng "EP đã tồn tại chưa" trước P0-1.
- Sửa cho v2: tách P0-1 thành P0-1a (EP01–EP54 — đã tồn tại, lấy được) và P0-1b (EP55–EP60 — chỉ lấy khi cron báo EP đã ra; mỗi EP về thì audit hẹp + bổ sung plan, không tự động xếp vòng — đúng §7.3 nhưng phải áp cho cả tiền đề). Các vòng phụ thuộc EP55–EP60 ghi tiền đề là "P0-1b (EPxx đã ra) + P0-2 (EPxx)", không phải P0-2 suông.

### QC-11 — [Chặn] A-02 (M1 nhầm cánh, gap Chặn) không có bước đo chẩn đoán — R-M1 chỉ có D-2, D-2 lại trích sai phép đo
- Bằng chứng:
  - `PLAN-BO-SUNG-v1.md:70` R-M1: tiền đề chỉ "D-2". Không có M- nào.
  - AUDIT A-02 (§2, cột Đo/kiểm chứng): "Đo vị trí x/y trung bình từng cầu thủ cánh theo phase từ video thật, đối chiếu anchor hiện tại để xác nhận M1 là lỗi anchor hay lỗi role".
  - `:54` (D-2): "Đo M-02/M-09; không viết yêu cầu wing/line-geometry" — M-02 là re-QC số GSR (stand/pressDist/recvDisp), M-09 là overload theo arrival time; **cả hai đều không đo vị trí x/y cánh theo phase**. D-2 trích sai phép đo cho chính quyết định của nó.
- Hậu quả: R-M1 có thể sửa sai nguyên nhân (sửa anchor trong khi lỗi là role, hoặc ngược lại) vì bước phân biệt anchor-vs-role không tồn tại trong plan. A-02 là gap Chặn với 20.475 player-frames bằng chứng — không được phép vào vòng sửa mà không có chẩn đoán phân biệt.
- Sửa cho v2: bổ sung M-21 (vị trí x/y trung bình từng cầu thủ cánh theo phase, video thật vs anchor hiện tại) làm tiền đề bắt buộc của R-M1 (cùng D-2). Sửa dòng D-2 thành "Đo M-21 (+ M-02/M-09 nếu cần)".

## 2. Findings CẦN SỬA (19)

### QC-12 — [Cần sửa] B-33, B-34 chỉ có trong §5, không có trong §4 và không có phép đo nào
- Bằng chứng: `PLAN-BO-SUNG-v1.md:101` (§5): "B-33, B-34 | R-RESOLVER (phần EP31, sau M-01)". §4 R-RESOLVER (`:76`): cột Gap "A-10, A-18, A-06 (phần thiết kế)" — không có B-33/B-34; tiền đề "M-01, bảng owner, D-1" — không có phép đo nào cho chúng.
- Đối chiếu AUDIT: B-33 — continuous collision / tunnelling: "với PASS_SPEED 20 m/s, 1 tick bóng đi 0,67 m — đếm số lần bóng đi qua trong 1 m của đối thủ giữa 2 tick mà không ghi interception". B-34 — player-contact liên tục: "tỉ lệ duel có tiếp xúc thân người kéo dài > 0,5 s" từ video thật. Cả hai phép đo đều không có trong M-01–M-17.
- Sửa cho v2: bổ sung M-22 (đếm tunnelling theo định nghĩa B-33) và M-23 (tỉ lệ duel tiếp xúc > 0,5 s, video thật) làm tiền đề R-RESOLVER; thêm B-33, B-34 vào cột Gap của R-RESOLVER ở §4. Hoặc tách B-33/B-34 sang vòng collision riêng nếu R-RESOLVER chỉ làm resolver logic.

### QC-13 — [Cần sửa] B-06, B-08, B-09 không có phép đo nào; vòng nhận chúng không có tiền đề đo tương ứng
- Bằng chứng: §5 `:124` B-06 → "R-SPACE (phần 12.8)"; `:126` B-08 → "R-SPACE (phần shape)"; `:127` B-09 → "R-GAMESTATE (phần transition)". §4 R-SPACE (`:79`): Gap "A-07, B-44, B-43 (phần SP), A-20", tiền đề "M-09, D-6, R-L6" — không có B-06/B-08. §4 R-GAMESTATE (`:85`): Gap "A-21, B-27, B-38, B-46", tiền đề "M-14, D-3" — không có B-09.
- Đối chiếu AUDIT: B-06 — đo "số lần cầu thủ dùng thân chắn lane/chắn hướng chuyền (không tranh bóng trực tiếp) trong 1 trận"; B-08 — đo "width/depth/compactness của đội phòng ngự trong các pha positional attack" (low block); B-09 — đo "T_regain / T_escape sau mất bóng (phân phối, không chỉ tỉ lệ ở mốc 5 s/10 s); tách hiệu ứng transition (giây) khỏi game-state (phút)". Không M- nào đo ba thứ này (M-09 là overload arrival, M-14 là adaptation sau phút 75 — khác).
- Sửa cho v2: bổ sung M-24 (body-blocking count), M-25 (shape low-block theo phase), M-26 (T_regain/T_escape phân phối) và gắn làm tiền đề R-SPACE (M-24/M-25) và R-GAMESTATE (M-26); thêm B-06/B-08/B-09 vào cột Gap §4 tương ứng.

### QC-14 — [Cần sửa] B-02, B-28, B-24, B-42 bị gán nhầm vòng hoặc chỉ là ghi chú "(phần contract/benchmark)" không có deliverable
- Bằng chứng: §5 `:120` B-02 → "R-SCHEDULER (phần contract)"; `:144` B-28 → "R-SCHEDULER (phần contract)"; `:141` B-24 → "R-ANALYTICS (phần benchmark)"; `:106` B-42 → "R-PRESS (phần contract: P0-3)". §4: R-SCHEDULER (`:86`) Gap "A-05, B-32, C-10" (không B-02/B-28); R-ANALYTICS (`:69`) Gap "B-25, B-50, B-51, C-05" (không B-24); R-PRESS (`:75`) Gap không có B-42.
- Đối chiếu AUDIT: B-02 — đối chiếu từng trường Command Contract với file 66 + snapshot 1/s + timeline-v1, lập bảng khớp/lệch/thừa/thiếu (khi có toàn văn); B-28 — liệt kê mọi nơi ghi `p.x/p.y` trực tiếp ngoài `movePlayer`; B-24 — chọn 1 metric đo cùng định nghĩa trên cả engine lẫn 1 trận FC27 ghi lại; B-42 — đo tín hiệu phối hợp quan sát được từ video thật (chỉ tay, gọi, chạy tạo khoảng trống) rồi mới định nghĩa communication contract + chốt EP44 hay EP46-SP10 sở hữu.
- Sửa cho v2: B-02/B-28 là việc đối chiếu contract — giao cho P0-2 (re-audit EP24) với deliverable là bảng khớp/lệch, không giao cho R-SCHEDULER; B-24 là benchmark đối chiếu game — giao cho mục đo mới M-27 (1 metric engine-vs-FC27), không giao cho R-ANALYTICS; B-42 cần mục đo tín hiệu (M-28) trước, rồi P0-3 chốt owner EP44/SP10, rồi mới tới vòng thiết kế — không giao "phần contract" cho R-PRESS.

### QC-15 — [Cần sửa] B-04 bị gán cho R-LOCO qua M-05 — nhưng M-05 không đo thứ B-04 cần, và phép đo thuần bị hoãn sau cả L8
- Bằng chứng: §5 `:122`: "B-04 | R-LOCO (phần đo M-05)". M-05 (`:35`) đo "quãng phanh thật + phân phối turn 0,5 s theo band tốc độ". AUDIT B-04 (§3) yêu cầu: "Đo thời gian đổi hướng + tốc độ còn lại sau turn của cầu thủ thật từ video, đối chiếu với `turnPenalty` hiện tại trên cùng định nghĩa đo" — thời gian đổi hướng và tốc độ còn lại sau turn không có trong M-05. Ngoài ra R-LOCO (`:74`) có tiền đề D-1 + R-L8 pass — nghĩa là phép đo turn-phase (việc đo thuần, không đổi code) bị hoãn tới sau khi L8 pass, trong khi audit chỉ yêu cầu đo rồi đối chiếu với `turnPenalty`.
- Sửa cho v2: bổ sung M-29 (thời gian đổi hướng + tốc độ còn lại sau turn vs `turnPenalty`, loại Đ, làm ngay) và gắn cho R-LOCO/R-ORIENT tùy vòng nào sở hữu turn-phase; xóa ánh xạ B-04 → M-05.

### QC-16 — [Cần sửa] B-12 gán cho R-PHYSICS nhưng M-15 (baseline aerial) mồ côi — R-PHYSICS không có tiền đề M-15
- Bằng chứng: §5 `:130`: "B-12 | R-PHYSICS (phần aerial)". §4 R-PHYSICS (`:87`): Gap "B-35, B-36, B-37", tiền đề "M-06, P0-2 (EP32)" — không có B-12, không có M-15. M-15 (`:45`, baseline aerial EP06) không vòng §4 nào liệt kê làm tiền đề (QC-27).
- Đối chiếu AUDIT B-12: đo "tỉ lệ thắng aerial duel theo vị trí + tỉ lệ header thành bàn" rồi đối chiếu `evalAerial` + xG header — đúng nội dung M-15.
- Sửa cho v2: thêm B-12 vào cột Gap R-PHYSICS và thêm M-15 vào tiền đề của nó (hoặc tách vòng aerial riêng nếu R-PHYSICS chỉ làm ball-flight).

### QC-17 — [Cần sửa] B-16 (tactical foul / advantage, D8 PARKED) không có vòng nào — "R-GAMESTATE (phần D8)" không phải là một vòng
- Bằng chứng: §5 `:133`: "B-16 | R-GAMESTATE (phần D8)". §4 R-GAMESTATE (`:85`): Gap "A-21, B-27, B-38, B-46 (phần L10)" — không có B-16; tiền đề "M-14, D-3" — không có phép đo tactical foul.
- Đối chiếu AUDIT B-16 (§3): đo "tỉ lệ phạm lỗi chiến thuật + số pha advantage được hưởng lợi" từ video thật làm baseline cho D8; queue §2.18: tactical-foul decision OPEN (D8 PARKED), cần decision có điều kiện + cost rõ. Không có M- nào đo tactical foul/advantage.
- Sửa cho v2: bổ sung M-30 (baseline tactical foul + advantage, video thật) và ghi rõ D8 là quyết định riêng chưa có trong D-1–D-8 (hoặc bổ sung thành D-9 nếu ba cần quyết), và chỉ xếp vòng R-FOUL sau khi D8 được quyết. Không dùng ghi chú "(phần D8)" thay cho vòng.

### QC-18 — [Cần sửa] B-19 và B-22 chỉ là ghi chú "(phần SCN)" / "(phần hiệu chuẩn)" trong R-HARNESS — không có deliverable nào định nghĩa chúng
- Bằng chứng: §5 `:136` B-19 → "R-HARNESS (phần SCN)"; `:139` B-22 → "R-HARNESS (phần hiệu chuẩn)". §4 R-HARNESS (`:68`): Gap "B-01, B-20, B-21, B-29, B-41, B-15*" — không có B-19/B-22; tên vòng "Backtest harness + replay hash + determinism 90'" không nhắc SCN hay bảng hiệu chuẩn.
- Đối chiếu AUDIT: B-19 — đối chiếu từng scenario EP14 với 6 fixture SCN-001→006, lập bảng scenario nào đã có measure script / A/B tương ứng; B-22 — liệt kê mọi cổng A/B hiện hành + target số thật vào 1 bảng duy nhất, đếm có bao nhiêu cổng chưa có target thật.
- Sửa cho v2: ghi deliverable tường minh trong R-HARNESS: (i) bảng SCN-001→006 × scenario EP14 (B-19); (ii) bảng cổng A/B × target thật, đếm cổng chưa có target (B-22). Thêm B-19, B-22 vào cột Gap R-HARNESS.

### QC-19 — [Cần sửa] B-26 (attribute → hành vi) không có phép đo; R-ROLES hoãn nó sau L9/L10 mà audit không yêu cầu
- Bằng chứng: §5 `:143`: "B-26 | R-ROLES (phần attribute)". §4 R-ROLES (`:81`): Gap chỉ "B-46", tiền đề "M-13, R-L9 + R-L10".
- Đối chiếu AUDIT B-26 (§3): "Đo cùng 1 tình huống với 2 cầu thủ chỉ khác 1 attribute (vd. vision), ghi hành vi có đổi không" — thí nghiệm A/B thuộc tính, không có trong M-01–M-17 (M-13 là role consistency + familiarity, khác). AUDIT B-46 (chứ không phải B-26) mới là gap yêu cầu xếp EP50 sau L9/L10; B-26 không có yêu cầu chờ L9/L10.
- Sửa cho v2: bổ sung M-31 (thí nghiệm 1-tình-huống / 2-cầu-thủ-chỉ-khác-1-attribute) loại Đ, làm ngay; tách B-26 ra khỏi tiền đề R-L9/R-L10 (chỉ B-46 mới chờ L9/L10).

### QC-20 — [Cần sửa] B-31 (multi-rate tactical 5–10 Hz) bị gán sai vòng R-UTILITY và bị hoãn sau 3 vòng triển khai — trong khi audit nói "chỉ đo, chưa đổi"
- Bằng chứng: §5 `:99`: "B-31 | R-UTILITY (phần đo: M-01)". §4 R-UTILITY (`:78`): Gap "A-22, B-31", tiền đề "R-L8 + R-L6 + R-PRESS xong".
- Đối chiếu AUDIT B-31 (§3): "Đo reselection/jog-mean-lead trên 2 cấu hình decide (90 tick vs 6–18 tick) — chỉ đo, chưa đổi — để biết tầng 5–10 Hz có giảm reselection không". M-01 (`:31`) là breakdown lead + NOT_REACHED — không phải thí nghiệm 2 cấu hình decide. R-UTILITY là vòng "quyết định liên-option (sút vs chuyền vs rê)" — không liên quan tầng tactical.
- Sửa cho v2: bổ sung M-32 (thí nghiệm decide 90 tick vs 6–18 tick, chỉ đo) loại Đ, làm ngay, không chờ L8/L6/L7; chuyển B-31 sang vòng sở hữu đúng (R-SCHEDULER hoặc vòng đo độc lập — vì nó là câu hỏi về tầng decide, liên quan ADR-01 multi-rate và B-32 lifecycle), xóa khỏi R-UTILITY.

### QC-21 — [Cần sửa] R-PERCEPTION bắt tiền đề D-7 (đánh số) — mâu thuẫn §3 D-7, và các vòng cùng bucket được đối xử không nhất quán
- Bằng chứng: §4 R-PERCEPTION (`:77`): tiền đề "M-03, D-7 (đánh số), P0-2 (EP56)". §3 `:59` (D-7): "Làm việc dưới tên làm việc chưa đánh số; không tự đánh số L11/L12/L13" khi chưa quyết — tức thiết kế perception được làm dưới tên làm việc, không cần chờ D-7. Trong khi đó R-HARNESS (`:68`, thuộc bucket BACKTEST-HARNESS) và R-UTILITY (`:78`, thuộc bucket UTILITY-DECISION) không hề liệt kê D-7 làm tiền đề.
- Sửa cho v2: bỏ D-7 khỏi tiền đề R-PERCEPTION (chỉ giữ M-03 + P0-2 EP56); D-7 chỉ là cổng **đánh số** (đặt tên vòng L11/L12/L13) trước khi commit/deploy, áp dụng thống nhất cho cả ba bucket, không phải cổng mở thiết kế.

### QC-22 — [Cần sửa] R-FATIGUE tự mâu thuẫn: tiền đề ghi D-5, ghi chú nói phần nối làm được trước D-5
- Bằng chứng: §4 R-FATIGUE (`:82`): tiền đề "M-04, D-5", ghi chú "Phần nối trên scalar hiện tại làm được trước D-5; phần thay mô hình chờ D-5". §3 `:57` (D-5) cũng nói "Chỉ làm B-05 (nối energy vào press + lỗi trên scalar hiện tại…); không thiết kế lại B22" khi chưa quyết.
- Hậu quả: nếu tiền đề là D-5 thì phần nối (B-05) không thể bắt đầu trước D-5; nếu phần nối làm được trước D-5 thì tiền đề ghi sai. Vòng này sẽ bị treo hoặc bị làm sai cổng tùy người đọc dòng nào.
- Sửa cho v2: tách R-FATIGUE thành R-FATIGUE-a (nối energy vào press/lỗi trên scalar hiện tại — tiền đề M-04, không cần D-5) và R-FATIGUE-b (thay mô hình tích lũy — tiền đề D-5). Hoặc giữ một vòng nhưng ghi tiền đề "M-04; D-5 chỉ cho phần thay mô hình".

### QC-23 — [Cần sửa] R-SPACE chờ R-L6 (lane) không có căn cứ audit; B-43 (SP05 wing-swap) lọt vào R-REACH/R-SPACE mà không qua cổng M1 (D-2)
- Bằng chứng: §4 R-SPACE (`:79`): tiền đề "M-09, D-6, R-L6 (lane)". AUDIT B-44/A-07/A-20 không yêu cầu spatial control chờ offside L6 xong — B6 Space MISSING và lane baseline là tiền đề của EP02/EP47, không phải của L6. R-L6 (`:71`) là vòng offside deterministic; "lane" trong R-L6 chỉ là "phần lane" của A-20, không phải một vòng lane độc lập đã pass.
- Thêm nữa: B-43 (§5 `:107`) → "R-SPACE + R-REACH". AUDIT B-43(b): "SP05 Wing Swap & Ball Transfer: M1 nhầm cánh 100% — mọi kết luận wing-swap nhiễm lỗi anchor", và "hoãn SP05 tới sau khi M1 được ba quyết". Nhưng R-REACH (`:72`) tiền đề "M-01, M-07, P0-2 (EP37)" — không có D-2; R-SPACE (`:79`) tiền đề không có D-2. SP05 có thể được làm trong hai vòng này trước khi M1 được quyết.
- Sửa cho v2: bỏ "R-L6 (lane)" khỏi tiền đề R-SPACE (thay bằng tiền đề đo lane thật — xem QC-24); tách B-43 thành từng SP: SP05 ghi rõ tiền đề D-2 (treo tới khi M1 quyết), các SP khác theo tiền đề riêng; không gộp cả B-43 vào hai vòng mà không phân rã.

### QC-24 — [Cần sửa] R-L6: tiền đề "M-01 (phần run generation)" là ghi nhãn sai; P0-2 (EP49) chặn quá rộng; phép đo lane (A-20) không tồn tại
- Bằng chứng:
  - §4 R-L6 (`:71`): tiền đề "D-3 (thứ tự), M-01 (phần run generation), P0-2 (EP49)".
  - M-01 (`:31`) đo breakdown lead / NOT_REACHED / t_start−t_kick / lane ngắn tại kick / reselection log / counterfactual / định nghĩa lead — **không có đo run-delay / run direction từ video thật** mà AUDIT A-03 yêu cầu ("đếm lại offsides 10 seed sau khi đo run generation (run-delay / run direction) từ video thật, tách lỗi run khỏi lỗi thổi trước khi bàn passer-side filter").
  - P0-2 (EP49): EP49 là line geometry (AUDIT B-45: EP49 phải khớp OFF-01–04) — việc re-audit EP49 là cần cho R-LINE, nhưng bắt R-L6 (offside deterministic) chờ re-audit EP49 là chặn quá rộng: L6 là vòng sửa RNG + passer-side filter, không phải vòng line geometry.
  - A-20 (AUDIT §2): đo "số lane chuyền mở / bị bịt theo từng third + tỉ lệ chuyền xuyên lane" làm baseline cho EP02 — **không có M- nào** đo lane; R-L6 ghi "lane quality (B6/B7-đo)" trong tên vòng nhưng không có tiền đề đo lane.
- Sửa cho v2: bổ sung M-33 (run generation: run-delay/run direction, video thật) làm tiền đề R-L6 thay cho nhãn "M-01 (phần run generation)"; bổ sung M-34 (lane mở/bịt theo third + chuyền xuyên lane) làm tiền đề cho A-20 (R-L6 phần lane + R-SPACE); đổi tiền đề P0-2 (EP49) của R-L6 thành P0-2 (EP10/EP41 — các EP offside) và để EP49 cho R-LINE.

### QC-25 — [Cần sửa] R-RESOLVER thiếu tiền đề P0-2 (EP54); A-18 thiếu phép đo tần suất xung đột; loose-ball resolver bị hai vòng cùng nhận (vi phạm §0.6)
- Bằng chứng:
  - §4 R-RESOLVER (`:76`): tiền đề "M-01, bảng owner (P0-3), D-1 (phần arrival)" — không có P0-2 (EP54). AUDIT A-10 (§2) yêu cầu: "Đối chiếu EP54 × ADR-03 × blueprint §10 thành một bảng (loại xung đột nào ai xử lý, thứ tự ưu tiên nào thắng) **từ toàn văn** trước khi thiết kế" — việc này chỉ làm được sau P0-2 (EP54).
  - AUDIT A-18 (§2) yêu cầu: "Đếm trong 1 trận engine số lần 2+ cầu thủ cùng chọn một intent / một điểm đến mà không có bên nào nhường, đối chiếu với video thật" — không có M- nào đếm tần suất xung đột.
  - §0.6 (`:12`): "Một chủ một slot… không hai vòng cùng làm một slot". Nhưng R-PRESS (`:75`) nhận "loose-ball resolver" trong tên vòng, trong khi R-RESOLVER (`:76`) nhận "conflict resolver B7… + arrival contest rules" — loose-ball auction là một trong 3 hình thức resolver của ADR-03 (AUDIT A-10), tức cùng một slot B7.
- Sửa cho v2: thêm P0-2 (EP54) vào tiền đề R-RESOLVER; bổ sung M-35 (đếm tần suất xung đột 2+ cầu thủ cùng intent/điểm đến, engine + video thật) làm tiền đề R-RESOLVER; quyết owner: loose-ball resolver thuộc R-RESOLVER **hoặc** R-PRESS — ghi vào bảng owner P0-3, xóa khỏi vòng còn lại.

### QC-26 — [Cần sửa] R-ORIENT ghi tiền đề "M-03 (phần góc nhận)" — M-03 không có phần góc nhận; nửa sau của B-03 không có phép đo
- Bằng chứng: §4 R-ORIENT (`:88`): tiền đề "M-03 (phần góc nhận), P0-2 (EP35)", ghi chú "thiết kế sau khi đo góc nhận + chân thuận". M-03 (`:33`) đo "phương pháp đo scan: hướng đầu/hướng thân suy từ tracking… đo False Awareness Rate" — không nhắc góc nhận bóng hay chân thuận.
- Đối chiếu AUDIT B-03 (§3): "Đo phân phối góc nhận bóng (trước/sau/ngang hông) + tỉ lệ dùng chân không thuận từ video thật trước khi thêm state" — đây là nửa thứ hai của B-03, khác với nửa scan (EP56).
- Sửa cho v2: bổ sung M-36 (phân phối góc nhận + tỉ lệ chân không thuận, video thật) loại Đ; sửa tiền đề R-ORIENT thành "M-36, P0-2 (EP35)" (M-03 chỉ là tiền đề của R-PERCEPTION, không phải R-ORIENT).

### QC-27 — [Cần sửa] 6 mục đo mồ côi: M-02, M-05, M-11, M-12, M-15, M-17 không vòng §4 nào liệt kê làm tiền đề
- Bằng chứng (script đếm trên toàn plan): M-02 chỉ xuất hiện ở §2 (`:32`), §3 D-2 (`:54`, dạng "đo M-02" không phải tiền đề vòng) và §5; M-05 chỉ ở §2 (`:35`) và §5 B-04; M-11 chỉ ở §2 (`:41`); M-12 chỉ ở §2 (`:42`); M-15 chỉ ở §2 (`:45`); M-17 chỉ ở §2 (`:47`). Không vòng nào trong §4 (`:68–89`) liệt kê 6 mã này ở cột Tiền đề.
- Hậu quả: Phase 1 tuyên bố "làm trước mọi vòng triển khai" (`:27`), nhưng 6/17 phép đo (35%) không có vòng tiêu thụ — đo xong không ai dùng, hoặc vòng cần chúng (R-PHYSICS cần M-15, vòng joint-calibrate cần M-12, R-L8/R-PERCEPTION cần M-17, vòng nào cần M-11 cho restart/set-piece) không bị ràng buộc phải chờ chúng. Đây là lỗi nhất quán §2 ↔ §4, không phải lỗi thiếu đo.
- Sửa cho v2: với mỗi M mồ côi, hoặc gắn vào đúng vòng tiêu thụ (M-02 → cổng hiệu chuẩn chung + R-M1? xem QC-11; M-05 → R-L8/R-LOCO, xem QC-07; M-11 → vòng restart/set-piece — xem QC-02/QC-17; M-12 → vòng R-SHOT mới, xem QC-09; M-15 → R-PHYSICS, xem QC-16; M-17 → R-L8/R-PERCEPTION với thứ tự đúng, xem QC-28), hoặc xóa mục đo khỏi Phase 1 kèm lý do. Không để mục đo không có consumer trong plan final.

### QC-28 — [Cần sửa] M-06 và M-16 yêu cầu chạy code — mâu thuẫn phạm vi §0 "KHÔNG chạy suite/A/B" của chính plan
- Bằng chứng: §0 (`:5`): "Phạm vi plan: chỉ xếp việc + thứ tự + cổng. KHÔNG sửa code, KHÔNG chạy suite/A/B, KHÔNG commit/deploy trong vòng này." Nhưng M-06 (`:36`): "chạy `simulateShot` trên 1 quả sút mẫu so với `resolveShotFlight` (chỉ đo, chưa đổi code)" — chạy code. M-16 (`:46`): "Kiểm tra 7 số đếm `analytics.ts` vs `stats-pipeline.ts` trên cùng một A/B run" — chạy A/B. M-01 (`:31`) cũng cần log engine + counterfactual classification — đều cần chạy engine/measure script, nhưng plan không nêu script nào chạy chúng, ai chạy, trên seed nào.
- Sửa cho v2: hoặc sửa §0 thành "plan vòng này không tự chạy suite/A/B, nhưng các mục đo M-06/M-16/M-01 được thực hiện ở vòng đo riêng (ghi rõ vòng đo nào, script nào, seed nào)", hoặc chuyển M-06/M-16 thành việc "đọc code tĩnh + ghi chênh lệch lý thuyết" nếu thật sự không chạy. Không để plan vừa cấm chạy vừa yêu cầu chạy.

### QC-29 — [Cần sửa] Thứ tự ưu tiên P0-1 ngược với phụ thuộc của Phase 3 (EP01–EP36 lấy cuối cùng nhưng nhiều vòng cần chúng đầu tiên)
- Bằng chứng: P0-1 (`:21`): "Ưu tiên lấy EP37–EP46 trước…, rồi EP47–EP54…, rồi EP01–EP36". Nhưng các vòng §4 cần P0-2 re-audit các EP nhóm 01–36 ngay từ đầu: R-SCHEDULER cần EP30 (`:86`), R-PHYSICS cần EP32 (`:87`), R-ORIENT cần EP35 (`:88`), R-PRESS cần EP39 (`:75`), R-HARNESS cần EP43 (`:68`). Nếu EP01–EP36 lấy cuối, 5 vòng này chờ lâu nhất dù được xếp sớm trong Phase 3.
- Sửa cho v2: đổi thứ tự P0-1 theo phụ thuộc thực: lấy trước các EP mà vòng Phase 3 đầu tiên cần (EP30/EP32/EP35/EP39/EP43 + EP37–EP46 nhóm A-01), rồi mới tới phần còn lại; hoặc ghi rõ Phase 3 không chạy theo thứ tự bảng §4 mà chạy theo thứ tự P0-2 xong EP nào thì mở vòng đó (kèm bảng EP → vòng).

### QC-30 — [Cần sửa] A-15 (fm3 Reality Matrix) không có vòng nào sở hữu phần "đối chiếu từng ô fm3"
- Bằng chứng: §5 `:111`: "A-15 | M-02 + P0-2 (fm3)". P0-2 (`:22`) là "Re-audit hẹp **từng EP** theo toàn văn" — fm3 là Benchmark Matrix (phần "Trước các EP" trong catalog), không phải một EP, nên không có file `RE-AUDIT-EP<nn>.md` nào cho fm3. AUDIT A-15 (§2) yêu cầu: "Đo lại stand thật 7,5% / pressDist thật 14,8% trực tiếp từ dữ liệu SoccerTrack thô rồi **đối chiếu từng ô fm3**, ghi nguồn đo theo từng số".
- Sửa cho v2: giao A-15 cho một vòng/bước có tên (ví dụ R-ANALYTICS hoặc một bước P0-4 "đối chiếu fm3"), với deliverable là bảng từng ô fm3 × số đo thật × nguồn file thô (đầu ra của M-02). Không dùng ghi chú "P0-2 (fm3)" thay cho owner.

## 3. Findings KHUYẾN NGHỊ (4)

### QC-31 — [Khuyến nghị] C-15 ("Bảng xếp hàng gắn EP ↔ cổng FAIL") và C-14 (đồ thị phụ thuộc EP55–EP60) không có vòng/bước nào sản xuất chúng
- Bằng chứng: §5 `:124`: "C-15 | Bảng xếp hàng (gắn EP ↔ cổng FAIL)"; `:123`: "C-14 | P0-3 (đồ thị phụ thuộc)". §4 không có vòng nào có deliverable là bảng EP ↔ cổng FAIL; P0-3 (`:23`) liệt kê các bảng owner cần lập — không có đồ thị phụ thuộc EP55–EP60 (EP55→EP59/EP60, EP56→EP57/EP58 theo AUDIT C-14 §4).
- Đối chiếu AUDIT: C-15 — "Gắn mỗi EP vào 0–5 cổng FAIL (sửa trực tiếp / gián tiếp / không liên quan) trong bảng xếp hàng, đo lại A/B 3 seed sau mỗi EP được lấy"; C-14 — "Vẽ đồ thị phụ thuộc EP55–EP60 rồi mới xếp thứ tự; không lấy thứ tự 55→60 trong bảng làm thứ tự làm".
- Sửa cho v2: thêm hai deliverable vào P0-3 (hoặc P0-4): (i) bảng EP ↔ 5 cổng FAIL (C-15, với 5 cổng: offsides → L6, throw-in → L5c/§3, save → joint-calibrate §2.7, lead → RCH-01/vòng 5, đứng yên → L8 + PER-03); (ii) đồ thị phụ thuộc EP55–EP60 (C-14). Ghi rõ hai bảng này là cổng mở Phase 3 (không có bảng thì không xếp vòng EP55–EP60).

### QC-32 — [Khuyến nghị] R-UTILITY nhận thêm EP37 ("sau R-REACH") — trùng với R-REACH; R-REACH nhận thêm A-14 (third-man) — sai vòng
- Bằng chứng: §4 R-UTILITY (`:78`): tên vòng "Utility decision liên-option (B4/12.1) + EP37 (sau R-REACH)". R-REACH (`:72`) đã sở hữu EP37 ("Reachability-constrained targeting…", Gap "B-43 (phần EP37)"). §4 R-REACH Gap còn có "A-14 (phần đo)" — A-14 là third-man (EP05/EP46), phép đo M-07 là baseline third-man cho EP05/EP46, không phải cho reachability.
- Sửa cho v2: xóa "+ EP37" khỏi R-UTILITY (utility decision 12.1/B4 không cần EP37; EP37 ở lại R-REACH); xóa "A-14 (phần đo)" khỏi R-REACH, gắn M-07 cho vòng sở hữu EP05/EP46 (vòng third-man — hiện chưa có vòng nào; xem xét gộp vào R-REACH chỉ khi ghi rõ lý do, hoặc lập vòng R-THIRD riêng).

### QC-33 — [Khuyến nghị] Xung đột namespace: plan dùng mã B20/B24/B23/B7/B6/B4 (MAPPING) lẫn với mã audit B-20/B-24/B-23/B-07… mà không có chú giải
- Bằng chứng: §4 `:68` R-HARNESS "(B20/B24/EP59/EP43/EP16/EP15)"; `:69` R-ANALYTICS "(B23/EP21/EP55)"; `:71` R-L6 "lane quality (B6/B7-đo)"; `:76` R-RESOLVER "Conflict resolver B7"; `:78` R-UTILITY "(B4/12.1)". Trong audit, B-20 = determinism 180 s, B-24 = reference-game benchmark, B-23 = target chưa re-QC — hoàn toàn khác nghĩa với B20 (backtest MISSING), B24 (replay/hash), B23 (analytics REFACTOR) của MAPPING.
- Sửa cho v2: thêm chú giải namespace ở đầu §4 (vd. "Bxx không gạch nối = mã MAPPING; B-xx = mã gap audit"), hoặc đổi toàn bộ mã MAPPING sang dạng "MAPPING-B20" để không ai đọc nhầm B-20 thành B20 khi đối chiếu §5.

### QC-34 — [Khuyến nghị] §6: "không tự revert nếu chưa có lệnh — theo luật vòng L5c/L4" — trích dẫn chưa kiểm chứng, căng với §0.1
- Bằng chứng: `PLAN-BO-SUNG-v1.md:150` (§6): "không tự revert nếu chưa có lệnh — theo luật vòng L5c/L4". §0.1 (`:9`): "…đo lại 10 seed → KEEP hoặc REVERT. … Cổng cứng trượt thì dừng + chẩn đoán, không deploy." `FC27-MECHANISMS-QUEUE.md`: "trượt thì dừng/revert theo luật vòng" — không nói "không tự revert nếu chưa có lệnh".
- Sửa cho v2: hoặc trích đúng nguồn (file/lệnh nào của L5c/L4 nói "không tự revert nếu chưa có lệnh"), hoặc sửa §6 thành "trượt thì dừng + chẩn đoán; revert chỉ khi có lệnh của ba/parent" và ghi rõ đó là quyết định của plan này (không gán cho luật vòng L5c/L4 nếu không có bằng chứng). Đây là điểm nhỏ nhưng §6 là cổng dừng toàn plan — trích dẫn sai ở cổng dừng là rủi ro.

## 4. Những điểm plan làm ĐÚNG (ghi nhận để v2 giữ lại)

- Header đếm đúng 83/22/46/15 từ 111 thô (khớp AUDIT §1); §5 liệt kê đủ 83 mã gap (không rơi mã nào ở mức danh nghĩa).
- Đủ 8 quyết định D-1–D-8, nội dung khớp AUDIT §7.
- P0-1 ghi đúng "cần parent + browser task" (§1 `:21`, §7 mục 1); A-01 được chặn đúng (không thiết kế EP37–EP46 khi chưa có toàn văn).
- R-L8 ghi đúng "plan này không mở lại, chỉ chờ D-1" (`:73`); nguyên tắc §0.3/§0.5 (không tự quyết hướng L8, quyết định ba là cổng) đúng hướng — chỉ thiếu nhánh (d) ở hệ quả (QC-06).
- R-LINE chờ D-2 + R-L6 pass (khớp AUDIT B-45); R-GAMESTATE từ chối dùng 4-0/3-0 làm ngưỡng cứng (khớp AUDIT A-21); R-FATIGUE ghi đúng "không mượn công thức EA (BLANK)"-tương tự ở R-PHYSICS (`:87`).
- Phân loại Đ/P ở Phase 1 là ý đúng — chỉ sai ở hai mục cụ thể M-05/M-17 (QC-07 và lưu ý dưới).

## 5. Lưu ý bổ sung cho v2 (không lập mã riêng)

- **M-17 (P)**: plan hoãn phân rã starvation tới sau khi L8 qua cổng với lý do "stand hiện nhiễm deadlock" (`:47`). Nhưng AUDIT A-12 yêu cầu đo phân phối đứng yên engine-vs-thật để **tách** starvation decision/perception/intent — chính phép đo này mới cho biết bao nhiêu phần đứng yên là do deadlock L8, bao nhiêu là do decision/perception. Hoãn toàn bộ M-17 sẽ mất baseline pre-L8 (không so được trước/sau). Đề xuất v2: tách M-17 thành M-17a (đo ngay, baseline pre-L8) và M-17b (đo lại sau L8).
- **M-03**: plan ghi "hoặc ghi BLANK nếu không đo được" (`:33`) — đúng hướng (AUDIT §6: GSR không có hướng đầu), nhưng không ghi ai quyết BLANK, dựa trên tiêu chí nào, và nếu BLANK thì R-PERCEPTION/R-ORIENT làm gì tiếp (treo hay thiết kế với giả định nào). V2 nên ghi cổng BLANK tường minh.
- **M-07**: annotation third-man "2 người annotate độc lập" (`:37`) — plan không ghi 2 người là ai, dùng công cụ nào, độ đồng thuận tính bằng gì (AUDIT B-11 yêu cầu kiểm tra độ đồng thuận). V2 nên ghi owner + công cụ annotation, hoặc ghi rõ "cần parent/ba bố trí người annotate".
- **M-02**: re-QC từ "dữ liệu SoccerTrack thô" (`:32`) — plan không ghi đường dẫn file thô, script re-QC nào, hay ai giữ dữ liệu. V2 nên ghi đường dẫn + script, nếu chưa có thì ghi "chưa có dữ liệu thô trên disk — M-02 BLOCKED cho tới khi có".
- **Phiên bản**: header nói v1 "chờ QC rồi mới thành v2 (final)", nhưng §6 (`:151`) nói khi P0-1 xong thì "cập nhật plan lên v3 (không dùng v2 làm yêu cầu triển khai cho EP chưa re-audit)". V2 nên thống nhất: v2 là final của **khung xếp việc**, hay v2 chỉ là bản trung gian trước v3 sau re-audit — và ghi rõ v2 được dùng làm gì.
- **QUEUE.md đã stale**: thứ tự trong file QUEUE (L6 → L7 → L8) khác quyết ba 2026-11-07 (L8 trước, rồi L6, rồi L7) mà plan §3 D-3 dùng ("L8 → L6 → L7"); AUDIT §8 cũng đã ghi 2 mâu thuẫn nội bộ (game-state L9 vs L10; §2.12 sprint đã nối nhưng ghi như chưa làm). Plan v2 nên ghi một dòng "nguồn thứ tự nào thắng khi QUEUE.md và quyết ba mâu thuẫn" thay vì im lặng.

## 6. Kết luận QC

- **Tổng findings: 34** — Chặn: 11 (QC-01–QC-11) · Cần sửa: 19 (QC-12–QC-30) · Khuyến nghị: 4 (QC-31–QC-34).
- **Plan v1 KHÔNG đạt để thành v2 final.** Lỗi nặng nhất không phải thiếu mã gap (danh nghĩa đủ 83/83) mà là: (1) ánh xạ §5 ≠ §4 ở 37 gap — nhiều gap chỉ được nhắc tên; (2) 6 phép đo mồ côi + nhiều phép đo audit yêu cầu không tồn tại (A-02, A-13, A-19, A-16, A-20, B-06/B-08/B-09/B-16/B-33/B-34…); (3) hai vòng triển khai mới chen ngang L8 đang kẹt; (4) không có nhánh cho D-1 = (d) park; (5) L9 vắng mặt; (6) mã gap ma B-50/B-51 và B-15 ba nhà.
- **Điều kiện tối thiểu để v2 được QC lại**: sửa hết 11 finding Chặn (đặc biệt QC-01, QC-02, QC-03, QC-06, QC-10), bổ sung các mục đo còn thiếu (M-18–M-36 theo gợi ý từng finding — v2 được phép đánh số lại cho gọn, nhưng phải có bảng đối chiếu mã đo cũ → mới), và chạy lại script đối chiếu §5 ↔ §4 (mọi gap trong §5 phải xuất hiện trong cột Gap của đúng một vòng §4, hoặc trong P0/P1/P2 với deliverable + owner rõ ràng).
- Không ghi green_bug_free / Done cho plan.
