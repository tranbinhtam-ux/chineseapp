# Hán Tự Sinh Động · 汉字乐园

Ứng dụng Windows học 469 chữ Hán từ bộ sách *Fun With Chinese Characters* (tập 1–3): hoạt hình nét viết,
tranh tượng hình màu, tranh minh hoạ gốc, giải thích Hoa – Việt – Anh, âm Hán Việt, từ ghép, ví dụ và phát âm.

| Thư mục | Nội dung |
|---|---|
| `app/` | Mã nguồn ứng dụng Electron + toàn bộ dữ liệu, âm thanh, tranh (xem [app/README.md](app/README.md)) |
| `extracted/` | Bản chép tay nội dung 3 tập sách (469 chữ) dạng Markdown |
| `books/`, `books.rar` | Bản scan 3 tập sách gốc (PDF) |

```powershell
cd app
npm install
npm start        # chạy thử
npm run dist     # tạo bộ cài + bản portable trong app/dist
```

Nội dung và tranh gốc thuộc bản quyền bộ sách *Fun With Chinese Characters* (Tan Huay Peng, Federal Publications).
