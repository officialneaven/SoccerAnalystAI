# So sánh VISUAL 3D: Google Research Football (GRF) vs viewer SoccerAnalystAI

- Ngày: 2026-11-06. Chỉ nghiên cứu + so sánh, KHÔNG sửa code engine hay viewer.
- Câu hỏi của ba: GRF nhìn ổn hơn mình — có phải là visual không?

## Verdict (TL;DR)

**Không phải visual — gap chính là SIM (chuyển động), không phải rendering.**

- Chụp **ảnh tĩnh** đối đầu: viewer của mình giàu hơn GRF ở gần như mọi mục (sân vận động thật, model cầu thủ chi tiết, shadow, HUD, nhãn tên, glow).
- Xem **video đang chạy**: GRF nhìn giống bóng đá thật hơn vì cầu thủ của nó **không bao giờ đứng yên** — physics liên tục từng frame, velocity states, tăng/giảm tốc, sprint giữ tới khi có lệnh dừng. Cầu thủ của mình đứng yên 45% thời gian (đo thật), di chuyển theo snapshot 1fps + lerp, effort đổi ngay lập tức ở mỗi lần decide.
- Nói một câu: **ảnh tĩnh thì mình thắng, video chạy thì GRF thắng.** Cái ba thấy "ổn hơn" khi xem GRF là chuyển động, không phải đồ họa.

## Bằng chứng hình ảnh

### GRF (chính thức)

1. **Ảnh 4-panel chính thức từ blog Google Research** (kickoff / bàn thắng / phạm lỗi + thẻ vàng / phạt góc-phạt đền), đăng 06/2019:
   - Nguồn: https://research.google/blog/introducing-google-research-football-a-novel-reinforcement-learning-environment/
   - Ảnh trực tiếp: https://1.bp.blogspot.com/-tSPIa1HlNrg/XPqRavoz7lI/AAAAAAAAEMU/oGB2mmwSl_4TFVKN1NNCQD-qlDNZQr2VQCLcBGAs/s640/Screenshot%2B2019-06-05%2Bat%2B1.38.14%2BPM.png
   - Bản lưu local: [grf-official-4panel.png](sandbox://workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/grf-official-4panel.png)
   - Video demo chính thức: https://www.youtube.com/embed/F8DcgFDT9sc (nhúng trong blog)
2. **Repo upstream**: https://github.com/google-research/football — public archive, 3.672 stars, dựa trên Gameplay Football (C++, Apache-2.0). README xác nhận: engine C++ chạy được cả khi tắt render, ~25 triệu step/ngày trên máy 6 nhân; action mỗi 100ms.
3. **League-Soccer (GRF lineage, trên disk)**: [in-match-preview.png](sandbox://workspace/SoccerAnalystAI/repos/League-Soccer/docs/artwork/meme-kit/in-match-preview.png) — ảnh chụp thật trong trận của bản fork: ARS 0–0 MUN, phút 20:18.

### Viewer của mình

1. **Live deploy seed 8, t=0:00** (kiểm chứng 04/11): [seed8-t0.png](sandbox://workspace/SoccerAnalystAI/cloudflare-viewer/checks/seed8-t0.png) — https://soccer-sim-viewer.dannytran-onthego.workers.dev
2. **Live deploy seed 8, t=1:40 — chụp mới cho báo cáo này** (Playwright, viewport 1280×720, `?lite=1`, seek qua `window.__demo.seek` ×2, 06/11): [seed8-t100.png](sandbox://workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/seed8-t100.png) — script: `check-midmatch.cjs` cùng thư mục.
3. **Bản v2 cũ, seed 3, t=33:20** (để đối chiếu camera cũ ngoài sân): [v2-shot-t2000.jpg](sandbox://workspace/SoccerAnalystAI/cloudflare-viewer/checks/v2-shot-t2000.jpg)
4. Viewer v8.1 (chat UI Game, file `~/workspace/your_files/tactical-lab-matchviewer-real-v8-1-qc-fix.html`, ảnh QC trong `v8-1-qc-fix-shots/`) — báo cáo này lấy bản deploy seed 8 làm chuẩn vì đó là bản live.

## Bảng so sánh từng mục

| Mục | GRF (ảnh + code) | Viewer mình (ảnh + code) | Ai hơn |
|---|---|---|---|
| **Cầu thủ — model** | Humanoid low-poly đơn giản, tay chân thấy rõ khi chạy (panel "FOUL! YELLOW CARD" ảnh chính thức: cầu thủ lớn trong khung, tư thế chạy có chi). Không có tên, không có vòng sáng. | Model Mixamo GLB chi tiết hơn hẳn (người đầy đủ, áo MU đỏ / Arsenal vàng phân biệt rõ). Nhưng bản live **chỉ dùng dáng idle** — banner trong ảnh tự ghi: "Clip FBX không deploy kèm (mỗi file ~39MB) — cầu thủ dùng dáng idle". Run-bob chỉ là bob tổng hợp trong lerp (patch P11). | Model: mình. Animation thật khi chạy: GRF. |
| **Sân** | Cỏ xanh có sọc cắt, vạch trắng. Không có khán đài trong góc cao; góc thấp có khán đài xám đơn giản. | Sân Hòa Xuân GLB — khán đài đầy đủ, mái che, bảng quảng cáo. Giàu hơn rõ rệt. | Mình |
| **Camera** | Góc theo bóng, có lúc thấp + gần (panel phạm lỗi: cầu thủ chiếm nửa khung hình, giống TV). Góc cao mặc định vẫn thấy cả sân nhưng cầu thủ không tí hon. | In-bowl broadcast (0,25,45), FOV 40 — thấy gần hết sân, cầu thủ nhỏ trong khung. Bản v2 cũ còn tệ hơn (camera ngoài sân, khán đài che). | GRF (framing giống TV hơn) |
| **Ánh sáng / shadow** | Ánh sáng phẳng, shadow không thấy rõ ở ảnh chính thức. League-Soccer có shadow map trong code (`opengl_renderer3d.cpp`: `light.shadowMapTexture`) + post-process noise. | Shadow PCFSoft bật trong bản deploy (patch P10, sun ±80, 2048). Trên render phần mềm khó thấy rõ; cần GPU máy thật để xác nhận. | Hòa (code cả hai đều có shadow; mắt thường chưa phân biệt được) |
| **HUD / thông tin** | Tối giản: scorebug nhỏ trên cùng, minimap nhỏ góc dưới phải, banner chữ sự kiện ("FOUL! YELLOW CARD"). Không có gì khác trên sân. | Rất giàu: timeline scrubber, nút nhảy tới bàn thắng, event log kiểu bình luận, squad strip có thanh năng lượng, nhãn phase (`attacking_transition`), tỉ số live. | Mình (về lượng thông tin) |
| **Nhãn trên cầu thủ** | Không có. Sân sạch hoàn toàn. | Tên + trạng thái ("Đứng yên" / "Đi bộ" / "Chạy") + tam giác + vòng sáng + chữ REACT. **Chồng chéo thấy rõ trong ảnh chụp mới t=1:40: "ZubimendiŠeško" dính thành một chữ**, "Eze" / "Mainoo" / "REACT: tiếp cận" chồng nhau ở giữa sân. | GRF (sạch = đọc như thật hơn) |
| **Chuyển động (locomotion)** | **Physics liên tục từng frame** (engine C++, step 100ms/action nhưng vật lý/render chạy liên tục). Velocity states có trễ/chuyển đổi (`velocitystate.hpp`: Idle 0 / Dribble 3,5 / Walk 5,0 / Sprint 8,0 m/s; ngưỡng chuyển 1,8 / 4,4 / 6,2). Sprint là action giữ tới khi có lệnh dừng (sticky actions). Cầu thủ luôn ở một trạng thái chuyển động rõ ràng. | **Snapshot 1fps + lerp** (`demo-timeline.js`: `applyFrameAt(t)` nội suy vị trí giữa 2 frame 1 giây; heading lấy frame gần nhất). Engine sinh chuyển động: đứng yên **45,0%** (đo thật, thật 7,5%), receiver đứng yên trong flight 59,4% (thật 17,1%). Effort đổi ngay lập tức ở mỗi lần `decide()` (90 tick), không có tăng/giảm tốc. Trong ảnh t=1:40 vẫn thấy Tzolis, Rice, Timber ghi "Đứng yên" giữa trận. | **GRF — đây là gap lớn nhất** |
| **Tốc độ khung hình** | Render realtime 24fps (Video-Arena ghi GRF render 1280×720, 24fps, góc broadcast nghiêng). | Playback 1x/2x/4x trên dữ liệu 1fps nội suy — mượt về mặt hiển thị nhờ lerp, nhưng chuyển động "trôi" vì dữ liệu gốc chỉ có 1 mẫu/giây. | GRF (dữ liệu gốc đã là từng frame) |

## Phân tích: cái nào là rendering, cái nào là chuyển động

### Do RENDERING mà GRF hơn — chỉ 2 điểm, và cả 2 đều rẻ

1. **Framing camera giống TV hơn.** GRF đặt camera thấp + gần + theo bóng nên cầu thủ lớn trong khung. Viewer mình đặt cao + rộng nên cầu thủ tí hon — cùng một trận, cùng cầu thủ, chỉ khác camera là đã nhìn "thật" hơn. Đây là việc của chat UI Game (camera follow bóng), không phải engine.
2. **Sân sạch, không nhãn chồng chéo.** GRF không vẽ gì lên cầu thủ nên mắt đọc được đội hình + bóng ngay. Viewer mình vẽ quá nhiều thứ lên cầu thủ (tên + trạng thái + REACT + vòng + tam giác) và chúng chồng nhau — trong ảnh t=1:40, cụm giữa sân gần như không đọc được tên ai. Đây cũng là việc UI (nhãn chỉ hiện khi cần / chỉ hiện cầu thủ gần bóng).

### Do CHUYỂN ĐỘNG mà GRF hơn — đây mới là gap thật, và nó là SIM

- **Velocity states có nhớ trạng thái.** GRF không set tốc độ từng tick; nó giữ một `e_Velocity` (Idle/Dribble/Walk/Sprint) với ngưỡng chuyển có trễ (1,8 / 4,4 / 6,2 m/s), cộng `HumanSpeed` riêng cho SlowDribble/Run/Sprint (mặc định 3,0 / 4,8 / 7,0 m/s). Cầu thủ tăng tốc qua các số chạy, giảm tốc khi dừng — nhìn là thấy "nặng" như người thật (League-Soccer ghi rõ triết lý: "PES 5/6 speed profile: players feel weighted and deliberate").
- **Sprint giữ tới khi có lệnh dừng.** Action trong GRF là sticky: ra lệnh sprint thì cầu thủ sprint cho tới khi có lệnh khác. Engine mình thì ngược lại: `decide()` mỗi 90 tick cấp lại effort, `assignEffort()` gán jog cứng cho receiver trong flight (AMEND-B §1.0 đã chỉ đúng chỗ này), không có quán tính.
- **Không có "đứng yên" như một trạng thái mặc định.** Trong GRF, đứng yên là Idle — một trạng thái có điều kiện vào/ra. Trong engine mình, đứng yên là trạng thái *mặc định sinh ra từ kiến trúc*: mục tiêu điểm tĩnh + lead ≈ vị trí hiện tại → không có lý do gì để chạy (đã đo: receiver đứng yên trong flight 59,4%).
- **Bằng chứng ngược:** trong ảnh tĩnh, GRF trông *rẻ tiền hơn* mình (cầu thủ que diêm, không sân vận động, HUD sơ sài). Nếu gap là visual thì ảnh tĩnh GRF phải đẹp hơn — thực tế ngược lại. Cái ba thấy khi xem video GRF là chuyển động liên tục, không phải pixel đẹp.

### Mình hơn GRF (rendering + dữ liệu)

- Sân vận động, model, shadow, HUD, thông tin trận đấu: mình hơn hẳn. GRF không có khái niệm cầu thủ thật (không tên, không chỉ số, không phase, không L0–L7, không flag kỳ vọng) — nó chỉ có 22 agent giống nhau chạy theo policy. Mình có toàn bộ tầng dữ liệu mà GRF không có: fixture FM84, phase, event contract file 66, flag file 54.
- Nói như báo cáo trước: "GRF giống cầu thủ đang chạy, mình giống bóng đá đang được tính". Về mặt *nhìn*, GRF thắng vì chạy; về mặt *biết*, mình thắng vì tính.

## Kết luận: gap là visual hay sim?

**Gap là SIM — cụ thể là tầng vận tốc/locomotion — không phải visual.**

- Renderer của mình đã đủ tốt (thậm chí thừa: quá nhiều nhãn, quá nhiều HUD). Đổ thêm đồ họa vào không làm nó giống người thật hơn.
- Cái cần là: cầu thủ phải *di chuyển như người* — có số chạy, có tăng/giảm tốc, sprint giữ tới khi dừng, không đứng yên vô cớ. Đó là việc của L5 (tầng vận tốc), không phải việc của viewer.
- Hai việc visual rẻ tiền nên làm song song (thuộc chat UI Game, không phải L5): camera theo bóng + gần hơn, và bớt nhãn trên sân.

## Nên học gì từ GRF cho L5 (chỉ liệt kê, không triển khai)

1. **Velocity states có ngưỡng chuyển + trễ** (`velocitystate.hpp`: Idle 0 / Dribble 3,5 / Walk 5,0 / Sprint 8,0; switches 1,8 / 4,4 / 6,2): đừng chỉ set tốc độ từng tick — giữ một trạng thái vận tốc, chuyển số khi vượt ngưỡng. AMEND-B đã có `runSpeed`/flight effort nhưng chưa có state + ngưỡng chuyển; đây là mảnh còn thiếu để cầu thủ không nhấp nháy giữa các số chạy.
2. **Sticky actions — sprint giữ tới khi có lệnh dừng:** effort trong flight và run phải *giữ*, không cấp lại mỗi lần decide rồi rơi về jog. (AMEND-B quy tắc (a) đi đúng hướng này.)
3. **Accel/decel ramp:** tốc độ không nhảy từ jog lên sprint trong 1 tick; có đoạn tăng tốc và giảm tốc (đã nằm trong scope L5 theo LOOP.md — hướng GRF). Đây là thứ làm chuyển động nhìn "nặng" như người thật.
4. **Ball-follow camera + framing gần hơn (UI, không phải L5):** học cách GRF đặt camera theo bóng để cầu thủ lớn trong khung.
5. **Declutter — nhãn chỉ khi cần (UI, không phải L5):** GRF chứng minh sân sạch đọc như thật hơn sân đầy chữ, dù model đơn giản hơn nhiều.

## Nguồn

- GRF blog + ảnh 4-panel + video demo: research.google (link ở mục Bằng chứng).
- GRF repo: github.com/google-research/football (public archive, 3.672 stars, Apache-2.0).
- League-Soccer trên disk: `repos/League-Soccer/src/onthepitch/velocitystate.hpp` (Idle 0 / Dribble 3,5 / Walk 5,0 / Sprint 8,0; switches 1,8 / 4,4 / 6,2), `src/onthepitch/humanspeed.hpp` (SlowDribble 3,0 / Run 4,8 / Sprint 7,0 mặc định), `src/systems/graphics/rendering/opengl_renderer3d.cpp` (shadow map, textures, post-process noise), `docs/artwork/meme-kit/in-match-preview.png`.
- Viewer mình: `viewer-3d/demo-timeline.js` (lerp 1fps, `applyFrameAt`), `cloudflare-viewer/public/demo-timeline.js:396`, ảnh `cloudflare-viewer/checks/seed8-t0.png`, `cycles/cycle-l5-velocity-2026-11-06/seed8-t100.png` (chụp mới 06/11), `cloudflare-viewer/checks/v2-shot-t2000.jpg`.
- Số đo chuyển động: DIAG-L4B (`cycles/cycle-diag-l4b-2026-11-05/DIAG-L4B.md`) — stand 45,0% vs thật 7,5%; receiver đứng yên trong flight 59,4% vs thật 17,1%.
