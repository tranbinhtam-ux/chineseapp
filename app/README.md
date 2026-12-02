# Hán Tự Sinh Động · 汉字乐园 · Living Hanzi

Ứng dụng Windows (Electron) học 469 chữ Hán theo bộ sách *Fun With Chinese Characters* (The Straits Times Collection 1–3):
hoạt hình từng nét viết, giải thích nguồn gốc chữ bằng 3 ngôn ngữ Hoa – Việt – Anh, âm Hán Việt, từ ghép, câu ví dụ và phát âm tiếng Hoa phổ thông.

## Chạy thử (dev)

```powershell
cd app
npm install
npm start
```

## Đóng gói thành file cài đặt / bản portable

```powershell
cd app
npm run dist
```

Kết quả nằm trong `app/dist/`:
- `Han Tu Sinh Dong Setup 1.0.0.exe` – bộ cài (NSIS)
- `HanTuSinhDong-portable-1.0.0.exe` – chạy trực tiếp, không cần cài

## Cấu trúc

| Thư mục / file | Nội dung |
|---|---|
| `main.js`, `preload.js` | Tiến trình chính Electron, giao thức `app://` phục vụ file nội bộ |
| `renderer/` | Giao diện (HTML/CSS/JS thuần, không cần bundler) |
| `renderer/vendor/hanzi-writer.min.js` | Thư viện vẽ nét chữ (MIT) |
| `data/base.json` | Dữ liệu gốc chép từ 3 tập sách (469 chữ, 4.429 từ ghép) |
| `data/enrich/part_XX.json` | Phần bổ sung: âm Hán Việt, nghĩa Việt/Hoa, giải thích 3 ngôn ngữ, mẹo nhớ, ví dụ thêm |
| `data/characters.json` | File gộp mà ứng dụng dùng (tạo bởi `tools/build_data.py`) |
| `data/strokes/*.json` | Dữ liệu nét chữ (Make Me a Hanzi, Arphic Public License) cho các chữ cần dùng |
| `assets/pictos/<id>.svg` | Tranh tượng hình màu tự vẽ cho từng chữ: hình thật → nét chữ cổ → chữ ngày nay (có hoạt hình), theo `tools/PICTO_SPEC.md` |
| `assets/panels/<id>.webp` | Tranh minh hoạ gốc cắt từ sách (tạo bởi `tools/crop_panels.py`) – chỉ dùng cá nhân |
| `assets/audio/*.mp3` | Âm thanh phát âm (tạo bởi `tools/gen_audio.py`, giọng Microsoft neural zh-CN) |

## Tạo lại dữ liệu

```powershell
cd app
python tools/gen_audio.py      # tạo mp3 còn thiếu (cần mạng), ghi data/audio_index.json
python tools/build_data.py     # gộp base + enrich + audio_index -> data/characters.json
python tools/crop_panels.py    # cắt tranh minh hoạ từ PDF -> assets/panels
python tools/check_pictos.py   # kiểm tra 469 tranh SVG màu (đủ file, đúng cấu trúc, không có script)
```

Xem nhanh nhiều tranh màu cùng lúc: chạy `python -m http.server 8765` ở thư mục gốc dự án rồi mở
`http://localhost:8765/app/tools/picto_review.html?from=0&n=24` (hoặc `?ids=女,好,家`).

## Phím tắt trong ứng dụng

- `←` / `→`: chữ trước / chữ sau (trang chi tiết); thẻ trước / sau (thẻ ghi nhớ)
- `Space`: phát âm chữ đang xem (trang chi tiết); lật thẻ (thẻ ghi nhớ)

## Bản quyền

Nội dung chữ và tranh minh hoạ gốc thuộc bộ sách *Fun With Chinese Characters* (Tan Huay Peng, Federal Publications).
Bản ứng dụng này chỉ dành cho học tập cá nhân; muốn phát hành/chia sẻ rộng cần xin phép nhà xuất bản.
Tranh màu trong `assets/pictos` là hình vẽ mới, không sao chép tranh trong sách.
