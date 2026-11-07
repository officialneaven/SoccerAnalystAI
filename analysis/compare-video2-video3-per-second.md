# So sánh theo từng giây — Video 2 và Video 3 vs engine hiện tại

Ngày: 2026-10-31. Người làm: subagent (phần video 2 + video 3, song song với agent chính làm video 1).
Quy tắc: CHỈ ĐỌC engine, không sửa code, không copy code repo khác, không bịa số đo.

## Cách gọi tên để khỏi nhầm

Trong đợt này, theo đúng nhiệm vụ được giao:
- **Video 2 = TcI_2RH-YT0** (523 giây): xây lại match engine — set pieces, defending, trận đầy đủ không glitch, bóng ra ngoài phải lấy lại được.
- **Video 3 = VZxLQrceiA4** (495 giây): mô phỏng vật lý / procedural animation — chân chạm bóng thật, training steps, kicking yếu/ngã/sai animation khi chưa đủ steps.

Chú ý: trong các tin nhắn trước đó của ba, thứ tự gửi link ngược lại (VZx gửi trước TcI). Báo cáo này ghi theo ID file, không ghi theo thứ tự gửi link.

## Nguồn và giới hạn

- Transcript: `videos/ref/transcripts/TcI_2RH-YT0.txt` và `videos/ref/transcripts/VZxLQrceiA4.txt`. Cả hai đều là ASR máy (faster-whisper tiny), file tự ghi chú là một vài từ có thể nghe nhầm, nên các claim dưới đây là ý chính (gist), không phải trích nguyên văn.
- Không trích nguyên văn transcript trong báo cáo này (0 từ trích trực tiếp), mọi claim đều diễn đạt lại bằng lời của người viết.
- Đối chiếu: `analysis/video-engine-study.md` (§2 gap map, §3 số đo sau sửa, §4 còn thiếu), `engine/src/sim.ts`, `engine/src/pass.ts`, `engine/src/ball-physics.ts`, `engine/src/gk.ts` (chỉ đọc).
- Verdict: ĐÚNG = engine đã làm và có số đo; CHƯA ĐÚNG = engine làm khác hoặc số đo lệch mục tiêu; CHƯA CÓ = engine không có tính năng đó; CHƯA ĐO = chưa có số đo.
- "Engine hiện tại" ở đây là code sau đợt sửa của study §3 (đã nối ball flight, pass arrival, thẻ theo roll từng lỗi), không phải baseline trước sửa, trừ khi ghi rõ.

---

## VIDEO 2 — TcI_2RH-YT0 (523 giây): xây lại match engine

### V2-01 — Giây 24.0–60.7: engine cũ thiếu set pieces, thiếu fouls, animation giật, nhiều prototype nối nhau khó build tiếp; bản xây lại dùng lại được nhiều logic cũ, là base tốt hơn nhưng chưa xong

- Claim (diễn đạt lại): bản cũ không đại diện bóng đá tốt, bản mới là nền tảng tốt hơn để phát triển tiếp, vẫn chưa hoàn thiện.
- Đối chiếu: study §4 liệt kê 12 việc còn thiếu, trong đó có GK hệ con riêng, defending đủ bộ, set pieces thành chế độ riêng. `sim.ts` vẫn là một file lớn duy nhất chứa decide, flight, tackle, foul, corner, penalty — chưa tách thành module move/dribble/control/kick/GK độc lập.
- Bằng chứng: `engine/src/sim.ts` (toàn file); `analysis/video-engine-study.md` §4.1.
- **Verdict: CHƯA ĐÚNG** — đã có set pieces và fouls (xem các dòng dưới), nhưng kiến trúc vẫn là monolith, chưa phải base module tách rời như claim của video.

### V2-02 — Giây 60.7–87.1: trận đầy đủ chạy được, không glitch và vỡ như trước; bóng ra ngoài phải lấy lại được, trước đây phải restart cả trận và mất tiến trình

- Claim (diễn đạt lại): trận chạy trọn vẹn, không vỡ; bóng ra ngoài vẫn tiếp tục được.
- Đối chiếu: study §3.3 ghi test 24/24 PASS sau đợt sửa. Trong `sim.ts`, chuyền hỏng ra ngoài được clamp vào sân rồi đổi quyền cho cầu thủ gần điểm biên nhất (`advanceFlight`, nhánh out-of-play), không restart trận.
- Bằng chứng: `engine/src/sim.ts` — `advanceFlight` (out-of-play), `changePossession`; study §3.3 (24/24 test).
- **Verdict: ĐÚNG** — với một edge case đã ghi trong study §3.4: flight đang bay lúc hết giờ có thể không resolve, xác suất khoảng 0,03%/trận, không phải glitch vỡ trận.

### V2-03 — Giây 87.1–108.1: vẫn cần nhiều tháng nữa, cần tuning attributes, decision-making và positioning, mỗi thứ vài tuần

- Claim (diễn đạt lại): base tốt nhưng chưa xong, còn phải tuning thuộc tính, ra quyết định và vị trí.
- Đối chiếu: study §4 ghi rõ các lever hiệu chuẩn còn lại (readiness, kick base, thuế chuyền ngang) và việt vị, sút 2 tầng — nhưng trong nhiệm vụ này không chạy thêm vòng đo mới, nên không có số tuning mới.
- Bằng chứng: study §4.1 (mục 1, 2, 3, 9, 10).
- **Verdict: CHƯA ĐO** — không có số đo tuning mới trong báo cáo này.

### V2-04 — Giây 108.2–145.0: headers là nền cho corners; cầu thủ có stats tốt nhất hoặc vị trí tốt nhất sẽ thắng bóng, ghi bàn hoặc phá bóng, giống corners thật

- Claim (diễn đạt lại): thêm headers trước, rồi mới thêm corners; tranh chấp góc dựa vào stats và vị trí, kết quả là ghi bàn hoặc phá.
- Đối chiếu: `sim.ts` có `takeCorner` — chọn người tạt theo crossing cao nhất, chọn mục tiêu theo heading + jumping_reach cao nhất, rồi roll một xác suất ghi bàn tối đa 0,12, không có tranh chấp vị trí, không có đường bay góc, không có header ở open play.
- Bằng chứng: `engine/src/sim.ts` — `takeCorner`; study §2.2 (corner: giải quyết tức thời).
- **Verdict: CHƯA ĐÚNG** — có corner và có dùng stats để chọn người, nhưng không có cuộc tranh chấp header thật, không có vị trí chạy chỗ.

### V2-05 — Giây 145.0–187.2: free kicks giống corners; bóng đặt đúng chỗ phạm lỗi, cầu thủ vào box chờ tạt/chuyền, hậu vệ lập tường và nhảy lên chặn sút; lực sút hiện đang quá mạnh nên xem vui; vị trí nửa ngẫu nhiên; trong test có free kick trong box, nhưng trong game thật đó sẽ là penalty

- Claim (diễn đạt lại): đá phạt có đặt bóng, dàn xếp box, tường nhảy chặn, lực mạnh, vị trí không hoàn toàn cố định.
- Đối chiếu: engine không có hành vi nào trong số đó. Sau foul, engine chỉ emit event `free_kick` và giữ bóng cho đội bị phạm lỗi, không đặt bóng, không lập tường, không nhảy chặn, không sút phạt trực tiếp. Riêng ý "free kick trong box thì trong game thật sẽ là penalty": engine chỉ chuyển thành penalty với roll 25% khi foul trong 18 m của khung thành nhà, còn lại vẫn emit `free_kick` ngay cả trong box — tức là không tự động chuyển như luật thật.
- Bằng chứng: `engine/src/sim.ts` — nhánh foul trong tackle check (emit `free_kick`, không gọi hàm đá phạt); study §2.2 và §4.1 mục 8 (phạt trực tiếp chỉ đổi quyền).
- **Verdict: CHƯA CÓ** — không có chế độ đá phạt.

### V2-06 — Giây 187.2–226.8: chỉ còn penalties là chưa có trong set pieces (vì goal kicks và throw-ins đã có); penalty không cần tường, đặt bóng ở chấm phạt đền, cầu thủ sút, thủ môn cố cứu; toàn bộ set pieces chịu ảnh hưởng của attributes; trong môi trường test lặp lại, tác giả cho mọi cầu thủ 99 stats

- Claim (diễn đạt lại): penalties hoàn thiện bộ set pieces; mọi set piece đều phụ thuộc attributes; số 99 trong test chỉ là số test, không phải số thật.
- Đối chiếu (phần penalty): `takePenalty` chọn người sút theo penalty_taking cao nhất, xác suất ghi bàn 0,55–0,85, roll tức thời, không có flight tới chấm, không có thủ môn bay/cứu theo vị trí.
- Đối chiếu (phần goal kicks/throw-ins): engine không có event goal kick hay throw-in. Bóng ra ngoài chỉ đổi quyền cho người gần nhất (xem V2-02), không phân biệt ném biên hay phát bóng.
- Bằng chứng: `engine/src/sim.ts` — `takePenalty`, `changePossession`; study §2.2 (ném biên/phát bóng = đổi quyền gần đúng, không event).
- **Verdict: CHƯA ĐÚNG** — penalty có dạng xác suất theo attribute, nhưng không phải cuộc đấu sút vs thủ môn; goal kick/throw-in thì không có event.

### V2-07 — Giây 226.8–280.0: defending trước đây bị bỏ qua, ngoài hai animation xoạc trượt và xoạc đứng; test mới chỉ có hậu vệ + thủ môn + tiền đạo; thêm jockeying, blocking, interceptions, và xoạc có risk-reward, không được spam xoạc đứng cho tới khi thắng bóng

- Claim (diễn đạt lại): phòng ngự cần đủ bộ hành vi, và xoạc phải có giá phải trả, không spam được.
- Đối chiếu từng hành vi:
  - Jockeying: field `defState` trong `sim.ts` có ghi chú các giá trị Jockeying/Covering/Marking/Guarding/Pressing, nhưng grep toàn file cho thấy `defState` chỉ được khởi tạo là null và đọc ra ở snapshot, không có chỗ nào gán nó trong trận. Hành vi di chuyển gần nhất là pressing (bán kính 15–35 m theo pressIntensity) và marking (offset 2–5 m về phía khung thành nhà theo marking), nhưng đó không phải trạng thái jockeying.
  - Blocking: counter `blocks` tồn tại trong `SimPlayer` và được xuất ra ở metrics, nhưng grep cho thấy không có chỗ nào tăng nó trong trận. Outcome "blocked" cho sút được ghi rõ là reserved cho v2, không được tạo ra ở v1.
  - Interceptions: có thật ở arrival — đối phương trong 1,5 m và gần bóng hơn người nhận sẽ cắt bóng (`resolvePassFlight`).
  - Tackle risk-reward / chống spam: tackle check chỉ mỗi 900 tick (30 giây), chỉ khi đối phương trong 2,5 m, xác suất thắng clamp 0,02–0,18, xoạc hỏng có roll phạm lỗi, nên không spam được theo từng tick.
- Bằng chứng: `engine/src/sim.ts` — `defState` (khai báo + snapshot, không gán), `blocks`/`takeBallWins` (khai báo + xuất metrics, không tăng), `resolvePassFlight` (interception 1,5 m), tackle check (900 tick, 2,5 m, pWin 0,02–0,18).
- **Verdict: tách ra ở bảng tổng kết** — vì claim này gộp 4 hành vi, báo cáo này đếm nó thành 4 dòng riêng dưới đây (V2-08 đến V2-11) để không gộp verdict đúng/sai lẫn nhau. Dòng này không tính vào tổng.

### V2-08 — Giây 254.2–270.1 (phần jockeying trong V2-07): hậu vệ kèm giữ khoảng cách, không lao vào ngay

- Đối chiếu: như trên, không có trạng thái hay hành vi jockeying riêng; pressing là lao về phía carrier khi trong bán kính, marking là đứng lệch về phía khung thành nhà so với tiền đạo gần nhất.
- Bằng chứng: `engine/src/sim.ts` — step (press radius, marking offset); `defState` không được gán.
- **Verdict: CHƯA CÓ**

### V2-09 — Giây 254.2–270.1 (phần blocking trong V2-07): hậu vệ chặn đường bóng/sút

- Đối chiếu: không có block nào trong trận; sút cũng không có block giữa đường bay (study §3.2 ghi rõ mid-flight blocks là v2).
- Bằng chứng: `engine/src/sim.ts` — `blocks` không tăng; Flight comment (mid-flight blocks = v2).
- **Verdict: CHƯA CÓ**

### V2-10 — Giây 254.2–270.1 (phần interceptions trong V2-07): cắt bóng trên đường chuyền

- Đối chiếu: có thật, kiểm tra ở arrival trước khi xét người nhận có tới kịp hay không. Study §3.4 chẩn đoán failure mix ở seed 42: interception chiếm 70/336 đường chuyền hỏng (khoảng 21%) trước vòng hiệu chỉnh 1; bán kính sau đó đã thu từ 2,0 m xuống 1,5 m.
- Bằng chứng: `engine/src/sim.ts` — `resolvePassFlight`; study §3.4 (failure mix).
- **Verdict: ĐÚNG**

### V2-11 — Giây 264.8–274.9 (phần tackle risk-reward trong V2-07): không spam xoạc đứng cho tới khi thắng

- Đối chiếu: tackle check thưa (900 tick), xác suất thắng thấp và bị clamp, xoạc hỏng có thể thành foul và thẻ (roll từng lỗi, xem V2-14). Số đo study: tắc bóng 17,0/trận sau hiệu chỉnh 1 vòng (trước sửa 16,4), không phải hàng trăm lần/trận như bản lỗi cũ từng ghi (700/trận ở check mỗi 30 tick).
- Bằng chứng: `engine/src/sim.ts` — tackle check; study §3.4 (tắc bóng 17,0/trận).
- **Verdict: ĐÚNG** — cơ chế chống spam đã có; tỉ lệ tắc bóng/trận so với mục tiêu khoảng 10 vẫn chưa được chốt lại trong nhiệm vụ này, nên không ghi là đã đạt mục tiêu tuyệt đối.

### V2-12 — Giây 280.0–295.8: tiền đạo có thể qua hậu vệ bằng cách đẩy bóng vào khoảng trống nếu nhanh hơn, hoặc rê qua nếu dribbling tốt hơn, thắng được pha xoạc

- Claim (diễn đạt lại): tấn công có hai cách qua người — tốc độ đẩy bóng vào space, và kỹ thuật rê thắng xoạc.
- Đối chiếu: carrier luôn rê về phía khung thành đối phương (movePlayer về goalX, giữa sân), không có hành động đẩy bóng vào space riêng. Dribbling chỉ xuất hiện gián tiếp: nó làm giảm xác suất thắng xoạc của đối phương trong công thức pWin (decisions + dribbling của carrier), và pace không xuất hiện riêng trong công thức xoạc đó.
- Bằng chứng: `engine/src/sim.ts` — step carrier dribble, tackle pWin (tackling × work_rate × (1,2 − (decisions + dribbling)/40) × energy × strength).
- **Verdict: CHƯA ĐÚNG** — có kháng cự bằng dribbling trong công thức xoạc, nhưng không có hai cách qua người riêng biệt như video.

### V2-13 — Giây 60.7–80.6 (áp lại cho cả video 2): bóng ra ngoài phải lấy lại được bằng ném biên/phát bóng, không restart

- Claim (diễn đạt lại): bóng ra ngoài phải có cách đưa lại vào cuộc đúng luật chơi.
- Đối chiếu: engine đưa bóng lại vào cuộc bằng đổi quyền cho người gần nhất, không phát sinh event ném biên hay phát bóng, không phân biệt bóng ra biên dọc hay biên ngang, không phân biệt đội nào được hưởng.
- Bằng chứng: `engine/src/sim.ts` — `advanceFlight` out-of-play, `changePossession`; study §2.2.
- **Verdict: CHƯA CÓ** — bóng thì lấy lại được (không restart), nhưng không có ném biên/phát bóng.

### V2-14 — Giây 145.0–226.8 và nhánh foul trong sim: set pieces và fouls chịu ảnh hưởng của attributes

- Claim (diễn đạt lại): set pieces không phải roll trơ, mà phụ thuộc chỉ số cầu thủ.
- Đối chiếu: corner dùng crossing (người tạt) và heading + jumping_reach (mục tiêu); penalty dùng penalty_taking; foul/card dùng roll từng lỗi với hệ số aggression — nhưng study §3.4 ghi rõ fixture hiện tại không có attribute aggression nên hệ số này đang dormant, pCard phẳng 0,28 cho tới khi có dữ liệu.
- Bằng chứng: `engine/src/sim.ts` — `takeCorner`, `takePenalty`, card roll (pCard = 0,28 × (0,5 + aggression/20)); study §3.4 (aggression dormant).
- **Verdict: ĐÚNG** — cho corner/penalty; riêng card thì hệ số aggression chưa kích hoạt, ghi rõ ở đây chứ không tính là sai toàn bộ claim.

### V2-15 — Giây 301.4–342.2: ghép mọi hệ vào một trận, nạp tactics, sân, kit; kickoff chưa làm, hiện tại tranh chấp như drop ball, nhưng sửa được trong khoảng một ngày vì giống set pieces; có bàn từ corner; scoreboard test

- Claim (diễn đạt lại): tích hợp chạy được lần đầu, kickoff là phần chưa làm.
- Đối chiếu: engine có `kickoff` — nhưng nó reset toàn bộ cầu thủ về anchor (dịch chuyển tức thời) và giao bóng cho STC, không phải tranh chấp drop ball, không phải dàn xếp giao bóng. Kickoff được gọi sau mỗi bàn, sau penalty ghi bàn, sau corner ghi bàn, và ở tick 0.
- Bằng chứng: `engine/src/sim.ts` — `kickoff` (reset anchors, STC carrier); study §4.1 mục 8 (kickoff tranh chấp thay vì reset dịch chuyển).
- **Verdict: CHƯA ĐÚNG** — kickoff có, nhưng là reset dịch chuyển, không phải tranh chấp; cả hai bên đều chưa xong kickoff, nhưng theo hai cách khác nhau.

### V2-16 — Giây 365.0–379.2: AI chuyền bóng quanh sân tìm cơ hội tốt, first touch để chạy đón bóng hoặc xoay người, sút khi rõ ràng cần sút, không phải kiểu chuyền Tiki-Taka hoàn hảo

- Claim (diễn đạt lại): AI chơi bóng ở mức hợp lý, không hoàn hảo, biết đỡ bước một và sút khi rõ.
- Đối chiếu: engine có first-touch control ở arrival (control roll × readiness theo hình học di chuyển, `receiverReadiness` trong `pass.ts`), người nhận chạy tới lead point trong lúc bóng bay, sút chỉ khi trong tầm (box <16 m với roll 7%, xa 16–30 m với roll 2%) và theo chất lượng cơ hội. Nhưng số đo study §3.4 sau hiệu chỉnh 1 vòng: chuyền chính xác 74,5% (mục tiêu 80–85%, chưa đạt), sút 32,0/trận (mục tiêu 22–28, hơi cao).
- Bằng chứng: `engine/src/sim.ts` — decide (shoot rolls), `resolvePassFlight` (first-touch); `engine/src/pass.ts` — `receiverReadiness`; study §3.4 (74,5%, 32,0).
- **Verdict: CHƯA ĐÚNG** — cơ chế first-touch và sút khi rõ đã có, nhưng số đo chuyền/sút vẫn lệch mục tiêu.

### V2-17 — Giây 477.6–493.4: mọi tính năng muốn có đều đã có ở một trạng thái nào đó, phần còn lại là polish và trải nghiệm người dùng

- Claim (diễn đạt lại): không còn tính năng trắng hoàn toàn, chỉ còn mài giũa.
- Đối chiếu: study §4 liệt kê các tính năng còn ở dạng ghi nhận-only hoặc chưa có: sentOff chỉ ghi nhận (vẫn đá 11v11), sút pre-roll v1, phạt trực tiếp không sút, ném biên/phát bóng không event, GK chưa phải hệ con trong trận. Nói "mọi tính năng đều có ở một trạng thái" thì đúng ở mức rộng, nhưng các trạng thái đó bao gồm cả "chưa có" ở V2-05, V2-08, V2-09, V2-13.
- Bằng chứng: study §4.1–§4.2; `engine/src/sim.ts` — sentOff comment (recorded only).
- **Verdict: ĐÚNG** — ở mức "đã có ở một trạng thái nào đó" (kể cả trạng thái ghi nhận-only hoặc gần đúng), không phải ở mức "đã hoàn thiện".

### V2-18 — Giây 24.0–33.8 (phần fouls trong V2-01): engine cũ không có fouls; bản mới phải có fouls

- Claim (diễn đạt lại): fouls là phần bắt buộc của bóng đá thật.
- Đối chiếu: engine có foul event với ý đồ (counter-stop / dangerous-stop / buildup-stop / other, theo file M60–M62), phân theo 1/3 sân của người phạm lỗi, và thẻ theo roll từng lỗi (pCard 0,28 × (0,5 + aggression/20), vàng 2 thành đỏ, sentOff ghi nhận-only, vẫn đá 11v11). Số đo study §3.4 sau hiệu chỉnh: 4,00 thẻ vàng/trận (mục tiêu 3–4, đạt), phạm lỗi 13,2/trận.
- Bằng chứng: `engine/src/sim.ts` — tackle foul branch, card roll; study §3.4 (vàng 4,00/trận, lỗi 13,2/trận).
- **Verdict: ĐÚNG** — fouls và thẻ đã có và có số đo; riêng hiệu ứng đuổi người (10v11) vẫn là CHƯA CÓ, ghi rõ ở đây và tính vào gap lớn, không trừ verdict của fouls.

---

## VIDEO 3 — VZxLQrceiA4 (495 giây): mô phỏng vật lý / procedural animation

### V3-01 — Giây 0.0–33.0: mô hình procedural animation sau khoảng 1 tỷ training steps, mục tiêu thêm khoảng 5 tỷ nữa trong vài tuần tới để tự nhiên hơn, phản hồi nhanh hơn, ổn định hơn; đây là phiên bản đầu tiên

- Claim (diễn đạt lại): animation được huấn luyện, càng nhiều steps càng tốt hơn, bản hiện tại mới là v1.
- Đối chiếu: engine không có huấn luyện nào, không có steps, không có mô hình ML. Mọi hằng số trong `pass.ts` đều ghi rõ là PROVISIONAL (tự đặt, chưa hiệu chuẩn từ dữ liệu đo thật).
- Bằng chứng: `engine/src/pass.ts` (header: constants PROVISIONAL); study §4.1 mục 12 (không làm ML kiểu video trong đợt này).
- **Verdict: CHƯA CÓ**

### V3-02 — Giây 33.0–64.2: mọi chuyển động được tạo ra ngay trong lúc chạy, bắt chước cử động tay, cổ chân, chân và cơ thể để tạo animation hoàn toàn mới, thay vì căn thời gian một animation mocap có sẵn để chạm bóng

- Claim (diễn đạt lại): animation sinh ra lúc chạy, không phải phát lại clip mocap đã làm sẵn.
- Đối chiếu: sim không có animation. Study §2.2 ghi rõ: sim không có animation; thứ gần nhất là các nhánh decide (dribble/pass/shot) và effort (sprint/jog/walk). Viewer dùng clip FBX có sẵn là chuyện của viewer, không phải của engine trong nhiệm vụ này, nên không tính vào đây.
- Bằng chứng: study §2.2 (animation: sim không có animation).
- **Verdict: CHƯA CÓ**

### V3-03 — Giây 64.2–95.0: cách huấn luyện — ném mọi animation vào script, chia thành nhóm cầu thủ cần biết (dribble, control, kick, GK, defending...), ném khoảng 50 tình huống cho hơn 8.000 cầu thủ mỗi giây, chạy vài ngày, nếu may thì học được

- Claim (diễn đạt lại): huấn luyện theo nhóm kỹ năng, số lượng lớn, thời gian dài.
- Đối chiếu: không có script huấn luyện, không có nhóm kỹ năng ML, không có cầu thủ mô phỏng theo giây nào trong engine. Engine chạy 22 cầu thủ ở 30 tick/giây theo luật viết tay, không phải 8.000 cầu thủ/giây theo ML.
- Bằng chứng: `engine/src/sim.ts` (30 tick/giây, 22 cầu thủ, luật viết tay); study §4.1 mục 12.
- **Verdict: CHƯA CÓ**

### V3-04 — Giây 95.0–127.5: bước cuối là đấu với classifier — cho classifier 10 frame từ mocap thật và 10 frame do model tạo, hỏi frame nào là mocap; model lừa được classifier càng nhiều thì reward càng cao, animation càng đẹp; hiện tại lừa được khoảng 40%, tăng khoảng 1% mỗi 1–2 giờ huấn luyện

- Claim (diễn đạt lại): chất lượng animation được đo bằng khả năng lừa classifier phân biệt mocap thật/giả.
- Đối chiếu: không có classifier, không có reward theo classifier, không có số đo lừa classifier nào trong engine. Chất lượng animation của engine không được đo bằng cách này, cũng không được đo bằng cách nào khác trong phạm vi engine.
- Bằng chứng: không có file classifier nào trong `engine/src/`; study không ghi số classifier nào.
- **Verdict: CHƯA CÓ**

### V3-05 — Giây 127.5–148.6: tay trông lạ khi dribble hoặc đi bộ là do model học mẹo tạm để lừa classifier, hoặc dữ liệu đầu vào xấu, chưa học được tay nên trông ra sao; phần cần nhìn là chân

- Claim (diễn đạt lại): lỗi tay là lỗi học mẹo/dữ liệu, chưa phải lỗi chân.
- Đối chiếu: engine không có tay, chân, hay animation nào để đo lỗi tay/chân, nên không thể xác nhận hay bác bỏ claim này trên engine.
- Bằng chứng: study §2.2 (sim không có animation).
- **Verdict: CHƯA ĐO** — không có số đo animation nào trong engine để đối chiếu.

### V3-06 — Giây 148.6–173.6: chân chạm bóng thật, không giả vờ tiếp xúc; trước đây chân chỉ cần tới gần quả bóng rồi game cho bóng một xung lực, không phải bóng đá thật; bóng được di chuyển bởi chính cú chạm của chân vào quả bóng

- Claim (diễn đạt lại): bóng chỉ di chuyển vì chân chạm vào nó, không phải vì code cho xung lực khi chân ở gần.
- Đối chiếu: engine đã nối ball flight (`ball-physics.ts`: trọng trường 9,81, Magnus 0,004, nảy 0,62, ma sát 0,85, spin tối đa 60 rad/s; `stepBall` được gọi mỗi tick trong `advanceFlight`), và chuyền giải quyết lúc đến (cắt bóng, tới kịp, đỡ bước một). Nhưng tiếp xúc không phải hình học chân–bóng: trong lúc bay carrier = null, người nhận chạy tới lead point, bóng bay tới điểm đích đã tính; sút còn pre-roll outcome ở lúc sút rồi bay tới điểm phù hợp. Open-play shots và passes dùng spin 0 ở v1 (comment trong sim ghi rõ curving flight là tính năng set-piece, không claim ở đây).
- Bằng chứng: `engine/src/ball-physics.ts` (stepBall, Magnus, bounce); `engine/src/sim.ts` — flight comment (spin 0 v1, shot pre-roll), `advanceFlight`, `resolvePassFlight`.
- **Verdict: CHƯA ĐÚNG** — đã có đường bay vật lý và giải quyết lúc đến, nhưng không có tiếp xúc chân–bóng theo hình học.

### V3-07 — Giây 173.6–193.4: foot sliding (trượt chân) và warping (dịch chuyển tức thời) quanh sân để chạm bóng đã hoàn toàn biến mất, đây từng là vấn đề lớn của animation cũ

- Claim (diễn đạt lại): không còn trượt chân hay dịch chuyển tức thời để chạm bóng.
- Đối chiếu: engine vẫn có dịch chuyển tức thời ở hai chỗ: (1) `kickoff` reset toàn bộ cầu thủ về anchor; (2) bóng hỏng ra ngoài được clamp vào biên rồi đổi quyền cho người gần nhất. Ngoài ra, sút "saved" bay tới đúng vị trí thủ môn lúc sút dù thủ môn đã di chuyển (study §3.4 ghi rõ đây là xấp xỉ v1, nhìn kỹ sẽ thấy bóng dừng gần chỗ thủ môn từng đứng). Không có số đo trượt chân (slide distance) nào trong engine.
- Bằng chứng: `engine/src/sim.ts` — `kickoff`, `advanceFlight` out-of-play clamp, shot flight endpoint; study §3.4 (saved shot endpoint approximation).
- **Verdict: CHƯA ĐÚNG** — đường bay đã hết teleport ở chuyền/sút open play, nhưng teleport vẫn còn ở kickoff và xử lý bóng ra ngoài, và không có số đo trượt chân.

### V3-08 — Giây 207.8–257.8: số steps theo kỹ năng — movement 2 tỷ/6 tỷ mục tiêu, dribble 1,4 tỷ, control 1,1 tỷ, kicking 0,75 tỷ; movement được train lâu nhất vì là nền tảng, không di chuyển được thì không chạy đón bóng được

- Claim (diễn đạt lại): thứ tự ưu tiên huấn luyện là movement trước, rồi dribble, control, kicking sau.
- Đối chiếu: engine không có steps nào, nhưng thứ tự ưu tiên về mặt chức năng thì ngược một phần: di chuyển trong engine là anchor drift + forward runs + marking, không phải kỹ năng được train; chuyền/sút/dribble là các nhánh decide có sẵn, không cần movement được train trước.
- Bằng chứng: `engine/src/sim.ts` — step (anchor drift, forward runs, marking); study §4.1 mục 12 (không làm ML).
- **Verdict: CHƯA CÓ** — không có hệ steps để so sánh thứ tự.

### V3-09 — Giây 238.9–257.8 (phần kicking trong V3-08): kicking mới khoảng 1/12 tổng training dự kiến nên cầu thủ vẫn ngã khá nhiều, làm sai animation, sút không mạnh

- Claim (diễn đạt lại): kicking yếu vì chưa đủ steps, biểu hiện là ngã, sai animation, sút yếu.
- Đối chiếu: engine không có ngã, không có animation sai, không có sút yếu do thiếu steps. Sút yếu trong engine (nếu có) đến từ xác suất pGoal theo chất lượng cơ hội, finishing, energy, chain, GK factor — là luật viết tay, không phải hiệu ứng thiếu training.
- Bằng chứng: `engine/src/sim.ts` — decide shot (pGoal theo q, finishing, energy, chain, gkFactor); `engine/src/pass.ts` — turnPenalty (proxy xoay người, không phải animation).
- **Verdict: CHƯA CÓ** — không có cơ chế kicking-theo-steps để đối chiếu; analogue gần nhất là turnPenalty, nhưng đó là luật, không phải training.

### V3-10 — Giây 281.0–297.8: chi phí cloud khoảng 1–2 đô la/giờ, cần thêm 300–400 giờ huấn luyện nữa mới xong

- Claim (diễn đạt lại): huấn luyện procedural tốn tiền cloud và thời gian dài.
- Đối chiếu: engine chạy bằng luật, không tốn cloud training, không có ngân sách training nào. Study §4.1 mục 12 ghi rõ không làm ML kiểu video trong đợt này vì cần GPU/cloud và tỉ bước, máy này không có.
- Bằng chứng: study §4.1 mục 12.
- **Verdict: CHƯA CÓ** — không áp dụng được, và cũng không cần áp dụng nếu giữ hướng luật viết tay.

### V3-11 — Giây 332.5–409.4: thủ môn dùng cùng cơ thể như cầu thủ thường nhưng có animation riêng (dives, catches); hiện tại giỏi chặn sút bằng cách chạy vào bóng hơn là bay người, đó là loophole của reward (về mặt kỹ thuật thì đúng); đang train bay người, mới làm khoảng 1 ngày, nhìn cũng ổn, có thể cứu tốt hơn bản animation cũ, nhưng chưa qua style classifier

- Claim (diễn đạt lại): GK hiện tại chặn bằng chạy vào bóng, chưa bay người đúng nghĩa, nhưng đã có tiềm năng.
- Đối chiếu: đây là điểm cần tách làm hai:
  - Module GK: `gk.ts` đã có, pure, không I/O, không RNG — reach theo reflexes/aerial_reach/positioning/one_on_ones (khoảng 1,3–3,9 m; Lammens và Raya đều 3,26 m theo ghi chú trong file), saveProb 0,92 trong reach và trừ 0,18 mỗi mét ngoài reach, catch theo handling (Lammens 0,71, Raya 0,79), distribution theo passing, 1v1 detection (defender >5 m, cách goal <16 m). Các hàm này có test trong `event-contract.test.ts`.
  - GK trong trận: `sim.ts` import `gkSaveProb`, `gkCatchProb`, `gkDistributionProb`, `isOneOnOne` nhưng grep toàn bộ `engine/` cho thấy ngoài import và test, không có chỗ nào trong `sim.ts` gọi chúng trong lúc chơi. Sút open play dùng hệ số GK scalar `gkFactor` (trung bình 4 attributes, 1 − rating/20 × 0,3) và pre-roll outcome, không dùng reach/save/catch, không có bay người, không có chạy vào bóng như loophole của video.
- Bằng chứng: `engine/src/gk.ts` (reach, saveProb, catchProb, distributionProb, isOneOnOne); `engine/src/sim.ts` (import gk.ts, không gọi; `gkFactor`; shot pre-roll); `engine/test/event-contract.test.ts` (test gk.ts, không phải test trận).
- **Verdict: CHƯA ĐÚNG** — module GK đã viết và có test đơn vị, nhưng chưa được nối vào trận; hành vi GK trong trận vẫn là hệ số + pre-roll, không phải dive/catch/running-into-shot.

### V3-12 — Giây 385.6–409.4 (phần GK trong V3-11): GK mới làm khoảng 1 ngày, nhìn ổn, có thể cứu tốt hơn bản cũ, nhưng chưa qua style classifier nên chưa so được với mocap thật

- Claim (diễn đạt lại): GK mới có tiềm năng nhưng chưa được kiểm chứng bằng classifier.
- Đối chiếu: GK của engine cũng chưa được kiểm chứng trong trận — các công thức `gk.ts` chỉ được test đơn vị (saveProb giảm theo khoảng cách, catch tăng theo handling, 1v1 đúng ngưỡng), không có số đo cứu thua/trận, tỉ lệ catch vs parry trong trận, hay vị trí cứu thua.
- Bằng chứng: `engine/test/event-contract.test.ts` (gkSaveProb, gkCatchProb, isOneOnOne); study §4.1 mục 4 (GK là gap lớn nhất về mặt nhìn thấy được trên viewer).
- **Verdict: CHƯA ĐO** — có test đơn vị cho công thức, không có số đo GK trong trận qua `gk.ts`.

### V3-13 — Giây 414.9–452.2: 11v11 xa hơn một chút; test chạy khoảng 35 bộ não ML cùng lúc ở 60fps trên card 3070, hơn nữa thì drop frame; cộng thêm sân, cỏ, code chuyền/góc/cắt bóng thì 22 cầu thủ có thể borderline, cần code hiệu quả hơn

- Claim (diễn đạt lại): 22 cầu thủ ML real-time là bài toán hiệu năng, chưa chắc chạy mượt khi cộng render.
- Đối chiếu: engine logic chạy offline nhanh — study §2.2 ghi 90 phút chạy khoảng 3–4 giây trên máy này, không có ràng buộc 60fps + render. Không có số đo fps nào khi cộng viewer/render, và không có số đo 35 hay 22 "bộ não" nào vì engine không dùng ML.
- Bằng chứng: study §2.2 (90 phút ~3–4 s offline, không đo 60fps + render).
- **Verdict: CHƯA ĐO** — hiệu năng logic thì nhanh, hiệu năng render real-time thì chưa đo.

### V3-14 — Giây 452.2–470.2: một số kỹ năng như tricks/skills gần như không thể train bằng ML; procedural không phải đáp án cho mọi thứ; cầu thủ vẫn ngã, một số kỹ năng trông lạ

- Claim (diễn đạt lại): procedural có giới hạn, không giải quyết được mọi kỹ năng.
- Đối chiếu: engine không có procedural, cũng không có hệ tricks/skills nào — không có kỹ năng đặc biệt, không có ngã do animation. Đây là giới hạn của cả hai hướng, nhưng theo cách khác nhau: video thừa nhận giới hạn của ML, engine thì đơn giản là không có tính năng đó.
- Bằng chứng: không có tricks/skills trong `engine/src/sim.ts` hay `engine/src/pass.ts`.
- **Verdict: CHƯA CÓ**

---

## Bảng tổng kết

Đếm bằng grep trên chính file này, mỗi dòng claim có một verdict (dòng V2-07 là dòng gộp, đã tách thành V2-08 đến V2-11 nên không tính vào tổng):

| Video | ĐÚNG | CHƯA ĐÚNG | CHƯA CÓ | CHƯA ĐO | Tổng |
|---|---|---|---|---|---|
| Video 2 — TcI (set pieces / defending / trận đầy đủ) | 6 | 6 | 4 | 1 | 17 |
| Video 3 — VZx (procedural / vật lý / GK) | 0 | 3 | 8 | 3 | 14 |
| **Tổng** | **6** | **9** | **12** | **4** | **31** |

Chi tiết Video 2: ĐÚNG = V2-02, V2-10, V2-11, V2-14, V2-17, V2-18. CHƯA ĐÚNG = V2-01, V2-04, V2-06, V2-12, V2-15, V2-16. CHƯA CÓ = V2-05, V2-08, V2-09, V2-13. CHƯA ĐO = V2-03.
Chi tiết Video 3: CHƯA ĐÚNG = V3-06, V3-07, V3-11. CHƯA CÓ = V3-01, V3-02, V3-03, V3-04, V3-08, V3-09, V3-10, V3-14. CHƯA ĐO = V3-05, V3-12, V3-13. ĐÚNG = không có dòng nào.

## 3 gap lớn nhất còn lại

1. **Tiếp xúc chân–bóng và animation procedural (Video 3, V3-06/V3-07/V3-02):** engine đã có đường bay vật lý và giải quyết lúc đến, nhưng không có hình học chân–bóng, không có animation sinh lúc chạy, và vẫn còn teleport ở kickoff và xử lý bóng ra ngoài. Đây là gap làm cho trận "nhìn" kém thật nhất, dù số liệu chuyền/sút đã gần mục tiêu hơn video.
2. **Defending đủ bộ + set pieces thành chế độ riêng (Video 2, V2-05/V2-08/V2-09/V2-13/V2-15):** jockeying và blocking hoàn toàn chưa có (counter có sẵn nhưng không bao giờ tăng, trạng thái không bao giờ được gán), đá phạt trực tiếp không sút, ném biên/phát bóng không có event, kickoff là reset dịch chuyển thay vì tranh chấp, corner/penalty vẫn giải quyết tức thời thay vì tranh chấp.
3. **GK chưa được nối vào trận (Video 3, V3-11/V3-12; cũng là study §4.1 mục 4):** `gk.ts` đã viết công thức reach/save/catch/distribution/1v1 và có test đơn vị, nhưng `sim.ts` chỉ import mà không gọi chúng trong lúc chơi; sút vẫn dùng hệ số GK scalar và pre-roll outcome, bóng saved bay tới vị trí thủ môn lúc sút. Đây là gap dễ kiểm chứng nhất bằng code (grep là thấy) và cũng là gap nhìn thấy rõ nhất trên viewer khi có sút.
