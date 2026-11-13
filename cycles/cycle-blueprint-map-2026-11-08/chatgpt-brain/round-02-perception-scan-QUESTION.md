# Vòng 2 — Perception/scan: cầu thủ quét sân bao lâu một lần, thấy được gì, nhớ được gì

Dán NGUYÊN VĂN tin nhắn dưới đây vào đoạn chat (tiếp tục mạch vòng 1). Trả lời bằng tiếng Việt, chi tiết, gắn với số đo tao đưa, đừng chung chung.

---

Vòng 2: perception / scan. Engine tao hiện tại có 3 đặc điểm đo được, và tao nghi chúng là một phần nguyên nhân cầu thủ đứng yên:

- Decide chỉ chạy mỗi 90 tick = 3s; giữa 2 lần decide, cầu thủ không có run sống thì drift về điểm neo hoặc đứng yên. Run hết cap 10m là mất run. Đứng yên dài trung bình 18,2s; có lúc 21/22 cầu thủ đứng yên cùng lúc; ngay ở phase tấn công có tổ chức (organised_attack) vẫn 50,2% cầu thủ đứng yên.
- Receiver static 20,7% (tức 1/5 lần nhận bóng, người nhận đứng yên tại chỗ khi bóng tới — thật là 17,1%, nhưng engine còn tệ ở chỗ receiver displacement median ~5,2m trong khi thật ~2,3m: người nhận chạy quá xa so với thật).
- Không có model quét sân (scan): cầu thủ không có khái niệm "vừa nhìn thấy gì, nhớ được bao lâu". Hàng thủ + thủ môn thậm chí không có run model (đứng yên 57,5% / 71,1%).

CÂU HỎI:
1. Trong bóng đá thật, cầu thủ quét sân (scan) bao lâu một lần, tầm nhìn bao nhiêu độ, và "trí nhớ" về vị trí đồng đội/đối thủ/bóng kéo dài bao lâu sau một lần quét? Có khác nhau giữa vị trí (trung vệ vs tiền vệ vs tiền đạo) và giữa lúc có bóng/không bóng không?
2. Với số đo trên, mày thiết kế perception như thế nào cho engine 30Hz của tao: scan là event rời rạc (mỗi N tick quét 1 lần) hay continuous với FOV + occlusion? Memory decay ra sao — thông tin cũ bao lâu thì thành BLANK và cầu thủ phải quét lại?
3. Cơ chế nào nối perception với việc đứng yên: cầu thủ "không biết phải chạy đi đâu" thì đứng — vậy quyết định chạy chỗ nên dựa trên thông tin quét được gần nhất, hay dựa trên "bản đồ mental" đã lưu? Và làm sao để cầu thủ KHÔNG đứng chôn chân 18s chỉ vì chưa tới lượt decide — có cần decide bất đồng bộ theo từng cầu thủ (mỗi người có clock riêng) thay vì decide đồng loạt mỗi 3s không?
4. Receiver static: người nhận nên bắt đầu di chuyển TRƯỚC khi bóng rời chân (dựa trên dự đoán đường chuyền) hay CHỈ sau khi thấy bóng bay? Trong dữ liệu thật, receiver displacement median chỉ 2,3m — điều đó nói lên điều gì về thời điểm bắt đầu chạy của người nhận?
