# MediaFire — 3 file đã tải về (2026-10-29 18:33)

Nguồn: folder Filters & Views, chia sẻ bởi David Nicholls.
Cách tải: trình duyệt bấm nút DOWNLOAD thông thường, không đăng nhập,
không trả phí, không chạy gì. 2 file CLF không tải.
MediaFire không hiển thị checksum MD5/SHA trên trang file, nên con tự
tính SHA-256 local để đối chiếu sau này.

## File đã tải (lưu ở SoccerAnalystAI/mediafire/)

1. All Outfield Attributes.fmf
   - Tải về: 1,285 bytes (MediaFire ghi 1.25 KB, 1,256 lượt tải, tải lên
     2026-06-06).
   - SHA-256: 6f38c678f3a0a6ef8c155d9a9c90fdf87756701f81d1f14ce1475abf10a3f5e5
   - Kiểm tra local: binary, header bắt đầu `02 01 61 66 65 2e` ("afe."),
     giống hệt 10 file .fmf FM26 trước đó. Không có chuỗi tên cầu thủ
     hay thuộc tính đọc được. Kết luận: đây là file view/filter, không
     phải dữ liệu, và cũng không đọc được trực tiếp như các file .fmf
     trước.

2. All Data Search v2.2.1.fmf
   - Tải về: 7,673,868 bytes (MediaFire ghi 7.32 MB, 443 lượt tải, tải
     lên 2026-08-31).
   - SHA-256: 2159b6bd2950e2a2d7cf2c5df3163d18550ff8e7d80fb18d3c5aadfb1ebf095d
   - Kiểm tra local: binary, header "afe." giống các file .fmf trước,
     không có chuỗi đọc được có ý nghĩa. Kết luận: file view/filter
     tìm kiếm dữ liệu, không phải dữ liệu cầu thủ.

3. FM26PlayerExport v5.1.rar
   - Tải về: 29,541,251 bytes (MediaFire ghi 28.17 MB, 910 lượt tải, tải
     lên 2026-05-19; MediaFire ghi quét VirusTotal 0/28 engine phát hiện
     — con số này là của MediaFire, con chưa kiểm chứng độc lập).
   - SHA-256: cda04ba7698b448cc0621bd4298b170c35fbb9463af1951299b5566912033fcd
   - Kiểm tra local: đúng định dạng RAR v5. Chưa liệt kê được nội dung
     bên trong vì máy con không có tool unrar/7z, và con chưa chạy gì
     trong archive. Bước tiếp theo: cài tool đọc RAR chỉ để liệt kê
     (không chạy file bên trong), hoặc mở trên máy Windows của ba để
     liệt kê, rồi mới quyết có chạy công cụ export hay không.
