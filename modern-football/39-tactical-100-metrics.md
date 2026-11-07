# 100 thông số chiến thuật — build-up, tịnh tiến, keypass, thoát pressing, tiền vệ cánh

Ngày: 2026-10-30. Theo yêu cầu ba: thêm 100 thông số chiến thuật để
thấy được build-up tới attack mất bao lâu, lên bóng mất bao lâu,
chuyền tịnh tiến, keypass, thoát pressing, tiền vệ cánh đá ra sao.
Quy tắc: MỖI thông số đều phải có công thức tính ra được — từ engine
(sim đo trực tiếp), từ FM (số liệu mùa 2025), từ proxy có ghi rõ giả
định, hoặc từ event log (đọc lại log trận sim). Không có thông số nào
chỉ là mô tả định tính.

Ký hiệu nguồn: `engine` = sim đo trực tiếp; `fm` = FM84 mùa 2025 giải
quốc nội, theo CLB thực tế; `proxy` = ước lượng từ số FM có sẵn, ghi
rõ công thức, chỉ dùng xếp hạng tương đối; `log` = tính từ event log
của trận sim (không cần đếm thêm trong sim).

## A. Build-up — lên bóng mất bao lâu (T01–T10)

- T01 sequences/90: số chuỗi kiểm soát bóng/trận. engine: đếm sequence
  mới (đổi quyền kiểm soát + kickoff). Mẫu seed 100: MU 117, Arsenal 117.
- T02 avgSequenceSec: thời gian trung bình một sequence (giây).
  engine: (tick kết thúc − tick bắt đầu)/30, trung bình. Mẫu: MU 24s,
  Arsenal 34s — Arsenal giữ bóng lâu hơn mỗi sequence.
- T03 avgBuildUpSec: build-up tới 1/3 cuối sân mất bao lâu (giây).
  engine: (tick lần đầu vào final third − tick bắt đầu sequence)/30.
  Mẫu: MU 9.5s, Arsenal 8.7s.
- T04 buildUpPasses: số đường chuyền trong build-up tới final third.
  engine: seqPasses tới lúc vào final third.
- T05 buildUpSpeed: tốc độ lên bóng (m/giây) = (attackX lúc vào final
  third − attackX lúc bắt đầu sequence) / T03. engine.
- T06 finalThirdEntries/90: số lần vào 1/3 cuối sân/trận. engine: đếm
  lần đầu vào final third mỗi sequence. Mẫu: MU 79, Arsenal 86.
- T07 entryRate: % sequence vào được final third = T06/T01. Mẫu:
  MU 68%, Arsenal 74%.
- T08 ownThirdPassShare: % chuyền ở 1/3 sân nhà = chuyền có attackX
  <36.7 / tổng chuyền. engine.
- T09 gkBuildUpShare: % sequence có GK tham gia chuyền = sequence có
  GK chuyền / T01. engine.
- T10 longBuildUpShare: % build-up dài >20s = build-up có T03>20 / T06.
  engine. Ngược lại, shortBuildUpShare = T03<10 / T06.

FM không có thời gian, nên T02/T03/T05/T10 là engine-only. FM proxy
cho "kiểu build-up": passes/90 cao + progShare thấp = build-up kiên
nhẫn nhiều chuyền ngang; passes/90 thấp + progShare cao = lên bóng
trực diện. Proxy này không ra giây, không được ghi thành giây.

## B. Tịnh tiến — progressive, line break (T11–T20)

- T11 progPass/90: chuyền tịnh tiến/trận. engine: chuyền có tiến
  dọc >=10 m (attackX đích − attackX nguồn). fm: progressive_passes/90
  trực tiếp. Mẫu engine: MU 48, Arsenal 57. FM top (≥900 phút):
  Kadıoğlu 9.52, Bogle 9.36, Nunes 9.20, Gvardiol 9.14, Trippier 9.08.
- T12 progShare: progPass / tổng chuyền. fm trực tiếp. MU: Bruno
  prog 3.54/90, Amad 5.61, Dorgu 5.58.
- T13 progCarry: quãng đường tịnh tiến bằng rê bóng (m) = attackX lúc
  chuyền/sút − attackX lúc nhận bóng, cộng dồn khi >=10 m. engine.
  Mẫu: MU 4,283 m/204 lần, Arsenal 4,699 m/253 lần.
- T14 lineBreakPass: chuyền phá tuyến = chuyền thành công mà có >=2
  đối phương đứng giữa nguồn và đích theo chiều tấn công. engine.
  Mẫu: MU 50, Arsenal 83 — Arsenal phá tuyến bằng chuyền nhiều hơn hẳn.
- T15 lineBreakCarry: rê bóng qua >=2 đối phương (log: vị trí carrier
  vượt qua 2 đối phương trong một lần giữ bóng). log.
- T16 verticality: tổng tiến dọc / tổng quãng đường chuyền (m).
  engine: Σ fwd / Σ passDist.
- T17 entryPasses: chuyền vào final third/trận. engine: đích có
  attackX >73.3. Mẫu: MU 265, Arsenal 223 (MU chuyền vào nhiều hơn
  nhưng vào rồi không tạo keypass — xem T22).
- T18 progPerSequence: T11/T01. Mẫu: MU 0.41, Arsenal 0.49.
- T19 centreProgShare: progPass qua trung lộ (|y−34|<=15) / T11. engine.
- T20 wideProgShare: progPass qua biên (|y−34|>20) / T11 = 1 − T19
  − halfSpaceShare. engine.

## C. Tạo cơ hội — keypass, vào vòng cấm, cutback (T21–T30)

- T21 keyPass: chuyền dẫn tới sút trong 1 chu kỳ quyết định (90 tick
  = 3s). engine: sút mà lastPasser còn trong 90 tick thì lastPasser
  +1. Mẫu: MU 7, Arsenal 9. fm: key_passes/90 trực tiếp. FM top:
  Marmoush 3.94, Wilson 3.87, Szoboszlai 3.14.
- T22 keyPerEntry: T21/T06. Mẫu: MU 0.09, Arsenal 0.10 — vào final
  third 10 lần mới có 1 keypass, cả hai đều thấp.
- T23 intoBoxPass: chuyền vào vòng cấm (đích attackX>88 và |y−34|<=20).
  engine. Mẫu: MU 29, Arsenal 20.
- T24 cutbackPass: căng ngang sệt = chuyền kiểu cross, nguồn ở biên
  final third (|y−34|>20, attackX>73.3), đích trung lộ (|y−34|<=15).
  engine. Mẫu seed 100: cả hai 0 — xem gap ở mục cuối.
- T25 crossCompleted/90: fm crosses_completed/90; engine passCross
  thành công. FM cần ngưỡng >=20 lần tạt mới đọc cross accuracy,
  nếu không hậu vệ tạt 1 trúng 1 sẽ thành 100% giả.
- T26 crossAcc: crosses_completed/crosses_attempted. fm.
- T27 ccc/90: cơ hội rõ rệt/trận. fm trực tiếp.
- T28 xa/90: kiến tạo kỳ vọng/trận. fm trực tiếp.
- T29 shotCreatingPass: keyPass + CCC dẫn tới sút (log: chuyền mà
  2 sự kiện sau là sút trong cùng sequence). log.
- T30 preAssist: chuyền áp chót trước keypass trong cùng sequence
  (log: chuyền ngay trước chuyền được tính keypass). log.

## D. Thoát pressing (T31–T40)

- T31 pressEscapePass: chuyền thành công khi đang bị pressing
  (có đối phương ở trạng thái pressing trong 10 m). engine.
  Mẫu: MU 355, Arsenal 515 — số lượng cao vì bán kính pressing của
  sim rộng, không được đọc thành "thoát hay".
- T32 pressTurnover: mất bóng khi đang bị pressing (đổi quyền kiểm
  soát mà carrier cũ có đối phương pressing trong 10 m). engine.
  Mẫu: MU 111, Arsenal 110.
- T33 escapeRate: T31/(T31+T32). engine. Mẫu: MU 76%, Arsenal 82% —
  Arsenal thoát pressing tốt hơn trong trận mẫu. Đây mới là số
  thoát pressing có nghĩa, không phải T31 thô.
- T34 escapeByThird: T31 chia theo third nơi thoát (sân nhà/giữa/
  cuối). engine: third của carrier lúc chuyền.
- T35 dribbleEscape: thoát pressing bằng rê bóng (carrier bị pressing
  mà giữ bóng qua 1 chu kỳ quyết định, không mất bóng). engine/log.
- T36 longEscape: thoát pressing bằng chuyền tịnh tiến >=20 m. engine:
  T31 mà fwd>=20.
- T37 escapeToEntry: thoát pressing mà sequence đó sau đó vào final
  third. engine: sequence có T31 và có T06.
- T38 foulDrawnUnderPress: bị phạm lỗi khi đang bị pressing (đối
  phương phạm lỗi mà carrier đang bị pressing). engine/log.
- T39 failedEscapeToShot: thoát pressing thất bại mà đối phương sút
  trong 90 tick sau đó. log.
- T40 escapeProxyFM: fm proxy = passes_completed/(passes_completed +
  possession_lost). Chỉ là proxy giữ bóng chung, không phải thoát
  pressing thật; MU: Bruno 0.82, Mount 0.81, Amad 0.75, Dorgu 0.72.
  Top proxy 1.00 toàn cầu thủ ít phút hoặc 0 lần mất bóng — không
  dùng top này để kết luận, chỉ so cùng vị trí và đủ phút.

## E. Tiền vệ cánh đá ra sao (T41–T50)

Áp cho WBL/WBR/ML/MR/AML/AMR. Mẫu seed 100, MU: Dorgu (WBL) cross 13,
prog 16, lineBreak 9, carry 392 m/19 lần, pressEscape 29, key 0;
Mazraoui (WBR) cross 6, prog 6, lineBreak 4, carry 74 m/4 lần, key 0.
Arsenal: Saka (AMR) key 4, lineBreak 15, carry 1,475 m/87 lần,
pressEscape 112; Tzolis (AML) key 2, lineBreak 13, carry 733 m/37 lần.

- T41 widePass: chuyền khi đứng ở biên (|y−34|>20). engine.
- T42 wideCross: tạt từ biên (passCross của cầu thủ biên). engine/fm.
- T43 wideCutback: cutback của cầu thủ biên (định nghĩa T24). engine.
- T44 wideCarry: quãng đường tịnh tiến của cầu thủ biên (T13 lọc
  theo vị trí). engine.
- T45 wideDuelWon: tranh chấp thắng ở biên = tacklesWon + headers
  won khi |y−34|>20. engine/fm (FM: tackles_completed + headers_won,
  không chia biên — FM chỉ có tổng, ghi rõ).
- T46 wideTackle: tackle ở biên. engine.
- T47 wideTrackBack: quãng đường chạy về (di chuyển về phía khung
  thành nhà khi đội mất bóng) của cầu thủ biên. engine: Σ di chuyển
  ngược attackX trong lúc đối phương kiểm soát.
- T48 overlapRun: lần cầu thủ biên chạy vượt qua đồng đội biên
  (vị trí attackX vượt đồng đội cùng biên trong cùng sequence).
  engine/log: cần so attackX của WB và winger cùng biên.
- T49 underlapRun: lần cầu thủ biên bó vào trung lộ vượt qua đồng
  đội (attackX vượt nhưng |y−34| nhỏ hơn đồng đội). engine/log.
- T50 wideOutputFM: fm proxy = (crosses_completed + dribbles)/90.
  FM top: Osorio 6.95, Neto 6.13, James 5.71. MU: Amad 4.96, Mbeumo
  4.21, Cunha 4.10, Dorgu 3.14.

## F. Kiểm soát tuyến giữa (T51–T60)

- T51 passes/90, T52 passAcc: fm trực tiếp; engine từ tổng chuyền.
- T53 tempo: chuyền/phút kiểm soát = tổng chuyền / (tổng thời gian
  sequence của đội/60). engine.
- T54 midPassShare: chuyền ở giữa sân (36.7<attackX<73.3) / tổng chuyền.
  engine.
- T55 thirdManPass: chuyền cho người thứ ba rồi người đó chuyền 1
  chạm ngay (log: pass A→B, B chuyền trong 90 tick và di chuyển <3 m
  — cùng điều kiện one-touch của v0.7). log.
- T56 rotationMin: số phút tiền vệ lệch khỏi vị trí gốc >15 m (đổi
  vị trí với đồng đội). engine: out-of-shape ticks lọc theo MC/DM.
- T57 midPressResistance: escapeRate (T33) lọc cho MC/DM. engine.
- T58 midDuelWin: (tacklesWon + interceptions) ở giữa sân / (tackles
  attempted ở giữa sân + interceptions + bị qua). engine/fm proxy:
  fm (tackles_completed + interceptions)/90.
- T59 midRecovery: possession_won/90 ở giữa sân (engine theo vị trí
  giành bóng; fm: possession_won/90 tổng). engine/fm.
- T60 midFoulDrawn: fouls_against/90 của tiền vệ. fm.

## G. Chuyển đổi trạng thái (T61–T70)

- T61 counterSequences: sequence bắt đầu trong 5s sau khi giành bóng
  (tick − lastPossessionTick <=150 lúc bắt đầu) và vào final third.
  engine.
- T62 counterSpeed: tốc độ phản công 5s đầu (m/giây) = tiến dọc 5s
  đầu / 5. engine.
- T63 counterShots: sút trong counter sequence. engine/log.
- T64 counterGoals: bàn trong counter sequence. engine/log.
- T65 counterpressRecovery: giành lại bóng trong 150 tick sau khi mất
  bóng (pressEffective lọc theo thời gian). engine: recovery mà
  tick − lastPossessionTick <=150.
- T66 transitionPass: chuyền tịnh tiến đầu tiên sau khi giành bóng
  (chuyền đầu tiên của sequence mà fwd>=10). engine.
- T67 restDefenceCount: số cầu thủ đứng sau bóng lúc mất bóng
  (attackX nhỏ hơn attackX của bóng). engine: đếm tại tick mất bóng.
- T68 transitionConceded: bàn thua trong 15s sau khi mất bóng.
  engine/log.
- T69 transitionXG: xG đối phương trong 15s sau khi mất bóng
  (engine: q*0.22 của các sút đó, cộng dồn). engine.
- T70 transitionBalance: T63 − shots đối phương trong 15s sau khi
  đội mất bóng (log). log.

## H. Khối phòng ngự (T71–T80)

- T71 compactness: khoảng cách dọc trung bình giữa tuyến cao nhất và
  thấp nhất khi không bóng (m). engine: từ snapshot mỗi giây, trung
  bình (max attackX − min attackX của đội không bóng).
- T72 teamWidth: khoảng cách ngang trung bình (max y − min y) khi
  không bóng. engine: snapshot.
- T73 lineHeight: attackX trung bình của hàng thủ khi không bóng.
  engine: snapshot, trung bình DC/DL/DR.
- T74 restDefenceAtLoss: T67 trung bình/trận. engine.
- T75 blocks/90, T76 clearances/90, T77 interceptions/90: fm trực tiếp;
  engine từ sự kiện (blocks chưa đếm riêng — gap, dùng tackles +
  interceptions làm proxy trong engine cho tới khi có block event).
- T78 pressByThird: pressures chia theo third (pressDistHigh/Mid/Low
  đã có ở M-metrics). engine.
- T79 ppda: xem M27 (đã có, không lặp lại công thức ở đây).
- T80 defDuelWin: (tacklesWon + headers won)/(tackles attempted +
  aerial attempted) của hậu vệ. fm.

## I. Mẫu tấn công (T81–T90)

- T81 shots/90, T82 shotsOutsideShare: shots_outside_box/shots. fm.
- T83 shotsFromCutback: sút trong 90 tick sau cutback (T24). engine/log.
- T84 shotsFromCross: sút trong 90 tick sau cross thành công. engine/log.
- T85 shotsFromThrough: sút trong 90 tick sau through ball. engine/log.
- T86 setPieceShots: sút từ phạt góc (corner routine) + sút phạt
  trực tiếp (chưa có free-kick shot trong sim — gap). engine: corner
  shots hiện có.
- T87 attackLeftShare/CentreShare/RightShare: % lần vào final third
  theo kênh (y đích <22 / 22–46 / >46). engine.
- T88 entryToShotSec: thời gian từ vào final third tới sút đầu tiên
  trong cùng sequence (giây). engine/log.
- T89 shotAfterEntryRate: % lần vào final third có sút trong cùng
  sequence. engine/log.
- T90 xgPerEntry: tổng xG / T06. engine (xG = Σ q*0.22).

## J. Nhịp độ và hiệu quả tổng (T91–T100)

- T91 possessionShare: tổng thời gian sequence của đội / tổng thời
  gian trận. engine: Σ seqDurations / 5400.
- T92 passesPerMinute: tổng chuyền / 90. engine/fm.
- T93 longPassShare: passLong / tổng chuyền. engine.
- T94 shortPassShare: passShort / tổng chuyền. engine.
- T95 directness: tổng tiến dọc / tổng thời gian sequence (m/giây).
  engine: Σ fwd / Σ seqDurations.
- T96 patience: chuyền/sequence = tổng chuyền / T01. engine.
- T97 h1Tempo vs h2Tempo: T53 tính riêng hiệp 1 / hiệp 2. engine.
- T98 tempoWhenLeading/Trailing: T53 tính riêng khi đang dẫn / đang
  thua (log: chia sequence theo tỉ số lúc bắt đầu). log.
- T99 final15Tempo: T53 tính riêng 15 phút cuối. engine/log.
- T100 tacticalEfficiency: bàn thắng / lần vào final third = goals /
  T06. engine: MU mẫu 1/79 = 0.013, Arsenal 3/86 = 0.035 — Arsenal
  biến lần vào final third thành bàn hiệu quả hơn gần 3 lần trong
  trận mẫu (1 trận, không phải kết luận chung).

## Dữ liệu FM đã tính

`player-database/pl-tactical-100.json`: 497 cầu thủ >=450 phút mùa
2025, các trường FM trực tiếp + proxy (passes, passAcc, prog, progShare,
key, ccc, xa, crosses, dribbles, possWon/Lost, escapeProxy, pressures,
tackles, interceptions, blocks, clearances, shots, wideOutput). Các
thông số thời gian (T02/T03/T05/T10/T53/T88/T91) chỉ engine mới ra được
— FM không có timestamp, không được gán số giây giả cho FM.

## 3 lỗi đo đã sửa khi làm nhóm này (ghi lại, không giấu)

1. Keypass window 150 tick (5s) ghi cả GK: cửa sổ quá dài, chuyền của
   GK rồi 5s sau mới sút vẫn tính keypass. Thu về 90 tick (1 chu kỳ
   quyết định = chuyền dẫn trực tiếp tới sút). Sau sửa, keypass MU
   vẫn 7, Arsenal 9 (GK vẫn còn 2 — do GK phát bóng rồi tấn công nhanh
   trong 3s, là trường hợp thật trong sim nhanh, ghi nhận chứ không
   xóa).
2. Entry rate vượt 100% (Arsenal 106%): sequence chỉ đếm khi kết thúc
   bằng đổi quyền kiểm soát, còn entry đếm cả sequence bắt đầu từ
   kickoff. Sửa: đếm sequence ngay khi bắt đầu (kickoff + đổi quyền).
   Sau sửa: MU 68%, Arsenal 74%.
3. PressEscape thô quá cao (355/515): nearDist<5 fired ở ~75% đường
   chuyền vì sim pressing dày đặc. Đổi thành: chỉ tính khi đối phương
   ở trạng thái pressing trong 10 m, và thêm T32/T33 để có tỉ lệ:
   escapeRate MU 76%, Arsenal 82%. T31 thô vẫn giữ nhưng không được
   đọc thành "thoát hay".

## Gap còn mở (chưa tính được đúng nghĩa, ghi rõ)

- WidePass/WideTackle/Cutback = 0 ở trận mẫu: KHÔNG phải cầu thủ biên
  không đá biên, mà vì sim kéo carrier về giữa khung thành trước khi
  chuyền (carrier target = goal centre), nên lúc chuyền carrier đã ở
  trung lộ, và tackle cũng ở trung lộ. Muốn đo biên đúng thì phải sửa
  carrier movement giữ kênh (chạy dọc biên thay vì chạy thẳng vào
  giữa) rồi mới đo lại. T41/T46/T24 hiện là công thức đúng, số đo
  hiện tại chưa dùng được.
- Blocks trong engine chưa có event riêng (T75 engine dùng proxy).
- Free-kick shots chưa có trong sim (T86 thiếu phần sút phạt).
- T15/T29/T30/T55/T70/T88/T89/T98/T99 tính từ event log sau trận,
  chưa phải counter trực tiếp trong sim — công thức đã có, chỉ cần
  script đọc log là ra, chưa viết script đó.
