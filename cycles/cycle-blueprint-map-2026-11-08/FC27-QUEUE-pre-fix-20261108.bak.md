# Hàng chờ áp cơ chế FC 27 (+ lineage) vào engine Sakura

Lệnh ba 2026-11-06 21:13–21:14 (từ chat UI Game): **LẤY HẾT cơ chế về áp dụng vào engine — không phải chỉ 3–4 cái.**
Nguồn: `~/workspace/your_files/fc27-engine-comparison/FC27-VS-SAKURA-MECHANISMS.md` (47 KB, đọc 06/11) + file lineage `MECHANISM-LINEAGE-FIFA17-FC27-PES2021-EFOOTBALL.md` (chưa xong bên UI Game — khi xong sẽ nhắn sang, bổ sung danh mục vào đây rồi xếp lại thứ tự).

## Thứ tự (con quyết, theo vòng lặp engine)
- **L5c đang chạy xong đã** rồi mới xếp hàng áp cơ chế — không chen ngang vòng đang chẩn đoán/triển khai.
- Mỗi cơ chế = một vòng riêng (nháp → re-QC độc lập → triển khai → A/B cổng), một cơ chế một vòng, không phá cổng, trượt thì dừng/revert theo luật vòng.
- Thứ tự dưới đây là đề xuất theo tác động tới "giống trận thật"; xếp lại khi file lineage xong hoặc khi A/B vòng trước đổi ưu tiên.

## Vòng đang chạy
| Vòng | Cơ chế | Trạng thái |
|---|---|---|
| L5c | AMEND-D: lead damping + vá 2 lỗ tường + run model back line/GK | đang sửa nháp sau QC-1 FAIL (B1, B2) |

## Hàng chờ — Top 5 FC 27 (tác động lớn nhất, xếp trước)
| # | Cơ chế (nguồn file §) | Sakura hiện tại | Ghi chú áp dụng |
|---|---|---|---|
| L6 | **#1 + #2: chạy chỗ né việt vị + việt vị deterministic** (§2.5, §2.13, §3 #1/#2) | Offside thổi qua `rng.chance(0.25)` tại sim.ts:2124 (đã kiểm chứng bằng tay 06/11) — RNG giấu lỗi run generation; offsides 15–17/trận | Bỏ RNG → việt vị thổi 100% khi đủ điều kiện; run-delay: chạy song song line, cong vào khi bóng rời chân; run direction tính từ khoảng trống + line việt vị. Đếm lại 10 seed sau khi bỏ RNG; nếu vọt thì lỗi ở run generation, không vá lại bằng RNG. |
| L7 | **#3: pressing là positioning + trigger chọn lọc** (§2.8, §3 #3) | Press trong radius là press; quá thường + lỏng; nghi là một nguồn của throw-in vọt | Gate press (khoảng cách + lane + số người + tỉ số/thời gian); AI giữ shape/support là mặc định, "quyết định cướp" là action riêng; Team Press tắt ở 1/3 sân nhà (mượn nguyên vẹn). Đo pressEffective + solo share theo file 34 từ video thật trước. |
| L8 | **#4: ramp tăng tốc + profile tăng tốc tách khỏi tốc độ tối đa** (§2.4, §3 #4) | 3 nấc rời rạc walk/jog/sprint, tốc độ đạt ngay trong 1 tick; không middle gear, không ramp | Đường cong tăng tốc theo thời gian (accel từ FM acceleration/agility/balance/strength); peak hiệu chuẩn theo GSR SoccerTrack. Chồng lên GRF trio đã xếp hàng (velocity states/sticky/accel). Profile chỉ nhóm đường cong, không override pace thô. |
| L9 | **#5: game-state machine 2 lớp** (§2.15, §3 #5) | Instruction cố định cả trận; score được track nhưng không ai đọc | File 87 §7 → instruction modulation (dẫn đủ + cuối trận → tempo ↓, lineHeight ↓, pressIntensity ↓, recycle ↑; bị dẫn → ngược lại). Ngưỡng "đủ số bàn + còn bao nhiêu phút" vẫn BLANK — đo từ trận thật trước khi cài số cứng; bắt đầu 2 ngưỡng thô (dẫn ≥2 bàn sau phút 75 → control) rồi đo. |

## Hàng chờ — phần còn lại của danh mục §2 (xếp sau Top 5)
| Cơ chế (§) | Sakura hiện tại | Ghi chú áp dụng |
|---|---|---|
| Chuyền vào khoảng trống, không lock vào người (§2.6) | Through-ball 131,7/trận — nghi vấn lớn nhất của goals vọt | Đặt cổng through-ball/trận từ video thật trước khi siết scoring. Không mượn manual aiming. |
| Sút: joint-calibrate accuracy + save (§2.7) | Two-tier đã đúng hướng; on-target ~50% (thật ~33%), save ~87% (thật ~70%), tích số gần đúng nhưng từng thành phần lệch | Hiệu chuẩn accuracy roll + save roll cùng lúc (gk.ts đã ghi gap). Không mượn pGoal của EA (BLANK). |
| 1v1: 3 kết cục, off-balance (§2.9) | Tackle là thắng/thua; không có "giữ bóng nhưng mất thăng bằng" | Trạng thái trung gian: giữ bóng nhưng tốc độ/hướng hạn chế 1 nhịp; chỉ cho carrier đủ Balance/Agility/Dribbling (FM thật); xác suất + thời gian stumble đo từ video thật. |
| GK: parry tạo second ball có chủ ý + distribution là đầu phase (§2.10) | Đã có parry → rebound/corner; toGK = 0 (GK recycle deferred, design d3-gk chưa quyết) | Distribution về build-up chỉ cài SAU khi quyết design d3-gk. Không mượn GK PlayStyles (dùng chỉ số FM thật). |
| Set piece là phase có chủ ý (§2.11) | Corner header instant-style (skip block check); FK không wall, không GK set; conversion FK 13,8% bị thổi phồng | Cầu thủ trong box chạy chỗ TRƯỚC khi bóng tới (dùng cơ chế off-ball runs); FK cài wall + GK set rồi mới rescale xG FK. Throw-in: sửa gốc clearance-flight (L5c đang làm), không vá số. |
| Mệt mỏi nhìn thấy được trong hành vi (§2.12) | Energy chỉ là số; H2 press fade chỉ −1,7% | Nối energyFactor vào (a) tần suất press, (b) tốc độ sprint, (c) lỗi sai; đo fade H2 (pressEpisodes H1 vs H2) thành cổng riêng. Ngưỡng energy→hành vi đo từ video thật. |
| Phạm lỗi chiến thuật là quyết định có chủ ý (§2.18) | Tactical-foul decision OPEN (D8 PARKED) | Decision có điều kiện (đối thủ transition nguy hiểm + mình hết người + vùng sân) với cost rõ (thẻ, vị trí đá phạt); đo tỉ lệ từ trận thật rồi cài. |
| Role familiarity (§2.14) | Role cấu trúc theo phase, chưa có familiarity | Thêm roleFamiliarity từ FM (vị trí tự nhiên vs vị trí xếp) làm hệ số vào decision/positioning — đúng luật ba "tách chưa quen chiến thuật khỏi phong độ kém". Không mượn 37 Role nguyên si, không Role++/Evolutions. |
| Signature ability từ dữ liệu thật (§2.16) | FM attributes có, chưa biến thành hành vi riêng | Vd. long_shots cao + vision cao → xu hướng sút xa hợp lý; qua file 54 (cờ theo kỳ vọng) để không thành số trang trí. Không mượn rating EA. |
| Vật lý bóng theo loại action (§2.3) | Một stepBall chung cho chuyền/sút | Kiểm tra tạt bóng có cần Magnus/drag riêng không — đo rồi mới đổi. Không mượn công thức EA (BLANK). |

## KHÔNG mượn (ghi rõ để không quay lại)
- §2.1/§2.2: tick/determinism — Sakura đã hơn (30 Hz deterministic, tái lập paired-seed); slider chỉnh tay là công cụ người chơi, không phải cơ chế sim.
- §2.17: hệ cờ kỳ vọng — Sakura đã hơn (file 54/62/66, L0–L7); FC 27 không có gì tương đương.
- Mọi thứ cần người chơi bấm: triggered run L1+R1, Pass & Follow bấm tay, manual jockey/switch/tackle timing, ngắm chuyền/sút tay, camera/control window ở corner.
- Nhãn Explosive/Controlled/Lengthy như tier; ngưỡng Lengthy 172 cm; 37 Role nguyên si; Role++/Evolutions (Ultimate Team); hệ slider; "generative AI" (EA cũng không có bằng chứng); VAR (FC 27 BLANK).
- Quick Sim (§5): chỉ tính xác suất từ rating/form/tactics — không phải sim, không mượn. CPU vs CPU Kick Off mới là engine đầy đủ.

## Chờ file lineage (FIFA 17 / PES 2021 / eFootball)
- Khi file `MECHANISM-LINEAGE-*.md` xong bên UI Game và nhắn sang: bổ sung TOÀN BỘ danh mục cơ chế của mỗi phiên bản vào đây (bản nào ít tài liệu thì ghi rõ chỉ xác minh được bao nhiêu, còn lại BLANK — theo scope ba sửa 21:14), rồi xếp lại thứ tự hàng chờ.
- Làm việc sát với chat UI Game (chat_id 1feb763c-9328-4077-af58-ecb59946ed05) khi cần đối chiếu nguồn: mọi cơ chế trong file đều có nguồn xác minh, chưa xác minh ghi BLANK.

---

## Bổ sung lineage (file xong 2026-11-06 21:26, đã kiểm chứng trên disk: 858 dòng, 191.950 byte)
Nguồn: `~/workspace/your_files/fc27-engine-comparison/MECHANISM-LINEAGE-FIFA17-FC27-PES2021-EFOOTBALL.md`
- §0: danh mục TOÀN BỘ cơ chế theo 16 phiên bản (FIFA 17: 14 → 18: 8 → 19: 7 → 20: 29 → 21: 15 → 22: 14 → 23: 24 → FC 24: 15 nhóm + 34 PlayStyle → FC 25: 40 + 13 Rush → FC 26: 47 → FC 27: tóm tắt + link file so sánh → PES 2021: 17 → eFootball 2022: ~32 → 2023: ~38 → 2024: 28 → 2025: 39). Mỗi cơ chế 1 dòng: tên, làm gì, đổi gì so với bản trước, nguồn xác minh. Bản nào ít tài liệu ghi rõ BLANK.
- Đính chính trong file: "Authentic Sliders V5" là của FC 27, không phải FC 26; tổng số role FC 26 mâu thuẫn giữa các nguồn nên ghi BLANK, không chốt số.

### 14 chân lý ổn định 10 năm (§2, S-01–S-14) — dùng làm CHECKLIST REGRESSION cho mọi refactor lớn
Trước mọi lần refactor lớn (đổi hệ phase, fatigue, GK, run generation): (1) ghi baseline (suite + A/B 3 seed + gap vs video thật); (2) đối chiếu 14 chân lý — refactor không được vi phạm chân lý nào; (3) sau refactor chạy lại baseline — vi phạm thì revert, không patch tiếp. (Bài học 5 — eFootball 2022 là bằng chứng âm: không có catalog → mất Finesse Dribble 3 năm, Inspire/Intentional Foul/Master League 4+ năm.)
- S-01 chuyền là quyết định, không phải animation | S-02 rê bóng = kiểm soát sát chân + đổi hướng | S-03 1v1 có luật thắng/thua rõ ràng | S-04 thể lực ảnh hưởng thật lên hành động | S-05 thủ môn là một hệ riêng | S-06 việt vị là luật, không phải xác suất (Sakura vi phạm ở sim.ts:2124) | S-07 chiến thuật đội phải đổi được cách cầu thủ chạy chỗ | S-08 vật lý bóng nhất quán | S-09 set piece là hệ con đầy đủ | S-10 phạm lỗi chiến thuật là lựa chọn có giá | S-11 cầu thủ khác nhau phải chơi khác nhau | S-12 tăng tốc ≠ tốc độ tối đa | S-13 pressing là positioning + trigger | S-14 chạy chỗ không bóng quyết định chất lượng trận đấu (gap đứng yên 45,0% vs thật 7,5% là vi phạm chân lý này).

### 25 cơ chế từng có rồi mất (§3, L-01–L-25) — 3 cái đáng lấy lại
| Cơ chế | Tình trạng | Áp cho Sakura |
|---|---|---|
| **L-15 Inspire (PES 2021)** — đồng đội phản ứng theo playstyle của người cầm bóng | Mất ở eFootball 2022, KHÔNG quay lại tới v4.5; cơ chế DUY NHẤT trong danh sách mất mà không có bất kỳ dạng thay thế nào ở cả hai dòng game tới 2025–26 | **Xếp L9 (mới, ưu tiên cao)** — tiền thân trực tiếp của luật ba chốt 03/11 (cầu thủ phải nghĩ theo style + game state). Không hãng nào lấy lại được → khoảng trống mở cho Sakura đi trước. Thiết kế: đồng đội chọn run/positioning theo playstyle + role của carrier (Playmaker vs Target Man chạy chỗ khác nhau), đo bằng recvDisp/stand/offside. |
| **L-17 Context-sensitive kick accuracy (PES 2020–2021)** — accuracy phụ thuộc tư thế + vị trí tương đối + áp lực | Mất ở eFootball 2022, thay bằng Stunning/Power Gauge; FC 26 đi đúng hướng này nhưng chỉ áp cho first touch (7 yếu tố) | Áp nguyên tắc cho cả sút + chuyền + first touch (xếp cùng vòng hiệu chuẩn sút/chuyền). Không mượn Power Gauge. |
| **L-14 Finesse Dribble (PES 2021 → eFootball v4.0)** | Lấy lại được sau 3 năm, đúng tên cũ — bằng chứng cơ chế tốt thì cộng đồng đòi lại bằng được | Bài học quy trình, không phải cơ chế mới: cơ chế tốt bị bỏ vì đổi engine (không phải vì dở) thì giữ trong regression catalog để lấy lại, không để mất hẳn. |

### Case study đổi engine (§4) — bài học quy trình
- Frostbite 2016 (FIFA 17): đổi engine render, giữ sim lõi → legacy bugs sống sót. Song song Sakura: đổi một tầng mà giữ lõi thì bug cũ sống theo — kiểm tra regression sau mọi lần đổi tầng.
- Unreal 2022 (eFootball): đổi 3 thứ cùng lúc → mất 7 năm tuning Fox trong 1 lần. Song song Sakura: luật vòng "một cơ chế một vòng" đã đúng — không đổi 3 thứ cùng lúc.

## Thứ tự đã xếp lại (sau lineage)
| Vòng | Cơ chế | Nguồn |
|---|---|---|
| L5c | AMEND-D (đang chạy) | DIAG-L5b |
| L6 | Việt vị deterministic + chạy chỗ né việt vị (bỏ RNG 25% sim.ts:2124) | FC27 #1/#2, lineage Bài học 1, S-06 |
| L7 | Pressing gate (positioning + trigger chọn lọc) | FC27 #3, lineage Bài học 3, S-13 |
| L8 | Ramp tăng tốc tách khỏi tốc độ tối đa | FC27 #4, lineage Bài học 2, S-12 |
| **L9** | **Inspire — đồng đội phản ứng theo playstyle của carrier** | **Lineage L-15, tiền thân luật ba 03/11** |
| L10 | Game-state machine 2 lớp (tỉ số + thời gian, file 87 §7) | FC27 #5, lineage Bài học 4, S-07 |
| L11+ | Phần còn lại danh mục §2 FC27 + context-sensitive kick accuracy (L-17) + các chân lý S-01–S-11 chưa phủ | FC27 §2, lineage §2/§3 |
