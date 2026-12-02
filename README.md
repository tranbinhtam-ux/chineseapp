# Hán Tự Sinh Động · 汉字乐园

Ứng dụng Windows học 469 chữ Hán từ bộ sách *Fun With Chinese Characters* (tập 1–3): hoạt hình nét viết,
tranh tượng hình màu, tranh minh hoạ gốc, giải thích Hoa – Việt – Anh, âm Hán Việt, từ ghép, ví dụ và phát âm.

**Tính năng chính (v1.2.5)**

- **Thư viện 469 chữ**: hoạt hình nét viết, tranh tượng hình, giải nghĩa 3 ngôn ngữ, từ ghép, câu ví dụ có đọc.
- **Luyện viết**: mô phỏng thứ tự nét (nét kế tiếp, hướng viết, số thứ tự), chấm điểm từng nét.
- **Bộ thủ**: đủ 214 bộ thủ Khang Hy, mỗi bộ có các dạng viết, nghĩa, nguồn gốc, chữ ví dụ (tô đỏ phần bộ thủ),
  từ ghép, câu mẫu và các chữ trong sách thuộc bộ đó.
- **Phát âm**: bảng thanh mẫu và vận mẫu (đơn, đôi, mũi, er) theo 3 cột Âm – Cách phát âm – Ví dụ, nghe từng âm bằng giọng người thật thu âm (bộ public domain davinfifield/mp3-chinese-pinyin-sound) và từ ví dụ; bảng pinyin đầy đủ 397 âm tiết × 4 thanh, biến điệu, trắc nghiệm thanh điệu.
- **Đọc tiếng Hoa** cho mọi câu, nút “Đọc tất cả”, chế độ đọc chậm 🐢.
- **Ngôn ngữ giao diện**: Việt, Anh, Hoa và song ngữ Hoa–Việt, Hoa–Anh; nút tăng/giảm cỡ chữ (Ctrl + = / − / 0).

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
