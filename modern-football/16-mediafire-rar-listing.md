# MediaFire — Nội dung file FM26PlayerExport v5.1.rar (chỉ liệt kê, không giải nén, không chạy)

Ngày kiểm tra: 2026-10-29 (tối, giờ VN). File nguồn: `SoccerAnalystAI/mediafire/browser-download-20261029T113306.678991818Z-2-FM26PlayerExport_v5.1.rar` (29,541,251 bytes, SHA-256 trong file 15).
Cách liệt kê: máy con không có unrar/7z, nên con đọc trực tiếp header RAR5 (không giải nén dữ liệu, không chạy file nào). Parser đi hết archive tới block END, khớp kích thước file (sai lệch 1 byte cuối, không ảnh hưởng danh sách).
Danh sách đầy đủ 241 mục: `SoccerAnalystAI/mediafire/FM26PlayerExport_v5.1_file-list.txt`.

## Kết quả đếm
- 241 mục: 233 file + 8 thư mục.
- Tổng giải nén: 75,702,621 bytes (~75.7 MB); tổng nén trong rar: 29,496,765 bytes.
- 218 file .dll, 4 .xml, 3 .txt, 2 .cfg, 2 .json, còn lại là .ini/.version/.config và file không đuôi.
- Không có file .exe nào trong archive.

## Cấu trúc — đây là bộ cài BepInEx, không phải dữ liệu cầu thủ
- `FM26PlayerExport v5.1/BepInEx/plugins/FM26PlayerExport/FM26PlayerExport.dll` — 41,472 bytes: đây mới là plugin export thật, rất nhỏ so với cả gói.
- `BepInEx/core/` — runtime BepInEx (0Harmony, Mono.Cecil, Cpp2IL, Il2CppInterop...).
- `dotnet/` — 188 mục, runtime .NET (coreclr.dll 5,123,200 bytes là file lớn nhất trong gói).
- `winhttp.dll`, `doorstop_config.ini`, `.doorstop_version` ("4.5.0", 5 bytes) — bộ nạp doorstop của BepInEx.
- Văn bản đọc được (chưa giải nén, chỉ biết tên + kích thước): `0 - READMENOW.txt` (15,773 bytes), `1 - README.txt` (7,681 bytes), `changelog.txt` (3,838 bytes), `BepInEx/config/BepInEx.cfg` (6,027 bytes), `BepInEx/config/com.koda.fm26.playerexport.cfg` (395 bytes).

## Kết luận cho Sakura (không đổi so với file 15, nay có bằng chứng liệt kê)
1. FM26PlayerExport v5.1 là công cụ export, không chứa sẵn bảng cầu thủ nào. Muốn có dữ liệu thật vẫn phải chạy nó cùng FM26 (trên Windows, qua BepInEx + plugin, nhấn F9 theo hướng dẫn của Scout Reporter) hoặc dùng đường ngắn hơn là fmsave với file save .fm.
2. Chưa giải nén, chưa chạy bất kỳ .dll nào. Theo luật nhà "soi kỹ trước, chưa cài": trước khi cài lên máy có FM26, cần đọc 2 file README + config plugin (giải nén riêng 3 file văn bản đó ra thư mục tạm, không chạy) để biết plugin export cột nào, định dạng CSV ra sao, rồi mới quyết.
3. 2 file CLF (91 MB + 100 MB) vẫn chưa tải, không cần cho mục đích thông tin cầu thủ này.
