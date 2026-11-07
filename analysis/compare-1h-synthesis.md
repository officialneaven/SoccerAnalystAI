# Tổng hợp so sánh liên tục 1 tiếng — 3 video Geografifa vs engine

Thời gian khung: 3600 giây = 2,4 vòng lặp 3 video (481 + 523 + 495 = 1499 giây/vòng).
Đây là tổng hợp vòng 1, làm từ file video1 + video2/3, chưa phải tổng hợp cuối giờ sau khi sửa engine — vì sửa engine rồi chạy lại số đo mới đổi được verdict, xem lại video không đổi verdict.

## Nguồn
- Video 1: compare-video1-per-second.md, 12 khoảng giây.
- Video 2+3: compare-video2-video3-per-second.md, 31 claim (Video 2: 17, Video 3: 14).
- Số đo engine mới nhất: study §3.4, sau hiệu chỉnh 1 vòng, 5 seed 90 phút.

## Đã đúng logic thật
- Không lấy trung bình animation thành một clip (lỗi gốc video 1).
- Bóng không dịch chuyển tức thời nữa: ball flight, lead point, giải quyết lúc đến, có cắt bóng lúc đến.
- Trận đầy đủ chạy được, không glitch, bóng ra ngoài đổi quyền, không restart.
- Xoạc chống spam, foul có ý đồ, thẻ roll từng lỗi.
- Bàn 3,00/trận (mục tiêu 2,5-3,0) và vàng 4,00/trận (mục tiêu 3-4) đã đạt.

## Còn lệch logic thật, theo số đo
- Chuyền 74,5% (mục tiêu 80-85%) — thấp hơn số cũ 84,1% nhưng thật hơn, vì số cũ là teleport.
- Sút 32/trận (mục tiêu 22-28) — còn cao.
- Việt vị 6,6/trận (mục tiêu 2-3) — còn cao.
- Pressing hiệu quả thấp ở đợt đo cũ (MU 13%, Arsenal 18,5%) — cần đo lại sau ball flight, chưa có số mới.

## Chưa có, là gap lớn nhất
1. Tiếp xúc chân-bóng + animation procedural: không có hình học chân-bóng, không sinh animation lúc chạy, teleport còn ở kickoff và bóng ra ngoài.
2. Defending đủ bộ: jockeying và blocking chưa có (field/counter tồn tại nhưng không bao giờ tăng/gán).
3. Set pieces thành chế độ riêng: đá phạt trực tiếp không sút, ném biên/phát bóng không có event, góc/penalty giải quyết tức thời, kickoff reset dịch chuyển.
4. GK subsystem: gk.ts đã có công thức nhưng sim.ts không gọi trong lúc chơi, sút vẫn dùng hệ số scalar + pre-roll.
5. Tách 6 module: move/dribble/control/kick/GK chưa tách interface, sim vẫn là một file lớn.

## Không áp dụng / không kết luận được
- Huấn luyện ML hàng tỉ bước, cloud 1-2 USD/giờ, 300-400 giờ nữa: phương pháp của tác giả, không áp dụng cho engine xác suất + vật lý của mình. Chỉ so đầu ra.
- Video 3 là sân tập procedural, không phải trận đầy đủ, nên không đo được bàn/sút/việt vị từ video đó.
- Transcript ASR máy có thể nghe nhầm vài từ, claim nào chỉ dựa vào một từ ASR thì không dùng làm bằng chứng cứng.

## Việc tiếp theo, theo thứ tự dễ kiểm chứng nhất
1. Nối gk.ts vào sim (grep là thấy ngay, sửa xong là đo được save/catch).
2. Hiệu chỉnh chuyền → 80-85% và việt vị → 2-3, sút → 22-28, mỗi vòng chỉ đổi một lever, không overfit 5 seed.
3. Jockeying + blocking + đá phạt trực tiếp sút thật, rồi mới tới set pieces chế độ riêng.
4. Cuối cùng mới là tiếp xúc chân-bóng / animation procedural, vì đó là việc lớn nhất và không đổi được số đo trận đấu ngay.
