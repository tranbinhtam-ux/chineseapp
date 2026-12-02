# Hán Tự Sinh Động · 汉字乐园 · Living Hanzi

Ứng dụng Windows (Electron) học 469 chữ Hán theo bộ sách *Fun With Chinese Characters* (The Straits Times Collection 1–3):
hoạt hình từng nét viết, giải thích nguồn gốc chữ bằng 3 ngôn ngữ Hoa – Việt – Anh, âm Hán Việt, từ ghép, câu ví dụ và phát âm tiếng Hoa phổ thông.

## Tính năng chính

- **Thư viện 469 chữ**: tìm theo chữ, pinyin, âm Hán Việt, nghĩa; lọc theo tập, chủ đề, yêu thích.
- **Trang chữ**: hoạt hình nét viết, tên từng nét, tranh tượng hình màu + tranh gốc, nguồn gốc chữ, từ ghép, câu ví dụ.
- **Đọc tiếng Hoa**: nút 🔊 cho chữ, từ, câu ví dụ, nghĩa / giải thích / mẹo nhớ tiếng Hoa; nút **Đọc tất cả** đọc lần lượt và tô sáng; nút 🐢 để đọc chậm.
- **Luyện viết có chỉ dẫn thứ tự nét**: nét cần viết tiếp được tô màu, có mũi tên chỉ hướng và số thứ tự ở điểm đặt bút; **Xem viết mẫu** viết lần lượt từng nét.
- **Bộ thủ (214 bộ Khang Hy)**: danh sách theo số nét, lọc *Thường gặp* (60 bộ hay gặp nhất) / *Có trong sách*, tìm theo chữ, tên Hán Việt, pinyin, nghĩa. Mỗi bộ có: hoạt hình nét viết cho từng dạng (人 → 亻, 言 → 讠…), tên Hán Việt và tên tiếng Hoa, nghĩa 3 thứ tiếng, giải thích nguồn gốc, tối đa 6 chữ ví dụ (bộ thủ tô đỏ trong chữ, có phát âm), 3 từ + 1 câu ví dụ có âm thanh, và danh sách chữ trong sách thuộc bộ đó. Trang mỗi chữ có nhãn **Bộ …** dẫn sang bộ thủ của chữ.
- **Phát âm – bảng Pinyin**: 4 thanh điệu; bảng **thanh mẫu** (23 âm, gắn nhãn bật hơi / không bật hơi) và **vận mẫu** chia 4 nhóm (nguyên âm đơn, nguyên âm đôi, nguyên âm mũi, âm er). Mỗi dòng gồm 3 cột *Âm – Cách phát âm – Ví dụ*: nghe âm theo cách đọc chuẩn khi dạy pinyin (b → bō, p → pō, m → mō, f → fō, d → dē, t → tē, n → nē, l → lē, c → cī, r → rī – mọi thanh mẫu đều đọc thanh 1; vần: a → ā, e → ē, ün → yūn, er → ér…) bằng **giọng người thật thu âm**, mô tả vị trí môi/lưỡi/luồng hơi (Việt/Anh/Hoa), so sánh gần đúng với tiếng Việt, một từ ví dụ có phát âm + pinyin + nghĩa Việt/Anh. Thêm bảng *Ví dụ tổng hợp* tách mỗi âm tiết thành thanh mẫu + vận mẫu + thanh, quy tắc biến điệu, bảng ghép vần đầy đủ (bấm để nghe 4 thanh), bài luyện nghe thanh điệu. Cấu trúc bảng tham khảo ZIM Academy – *Bảng phiên âm tiếng Trung Pinyin* (zim.vn); lời mô tả được biên soạn lại.
- **Ngôn ngữ**: VI / EN / 中 hoặc **song ngữ 中·VI, 中·EN** (tiếng Hoa ở trên, bản dịch bên dưới).
- **Cỡ chữ**: A− / A+ trên thanh tiêu đề hoặc Ctrl − / Ctrl + / Ctrl 0.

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
- `Han Tu Sinh Dong Setup 1.2.5.exe` – bộ cài (NSIS)
- `HanTuSinhDong-portable-1.2.5.exe` – chạy trực tiếp, không cần cài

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
| `renderer/pinyin_info.js` | Nội dung trang Phát âm: thanh điệu, bảng thanh mẫu / vận mẫu (cách phát âm vi/en/zh, so sánh, từ ví dụ), từ tổng hợp, biến điệu |
| `data/pinyin.json` | Bảng ghép vần: thanh mẫu × vận mẫu, mỗi âm tiết/thanh một chữ thông dụng + khoá âm thanh; `extra` = từ ví dụ lấy từ `pinyin_info.js` (`tools/build_pinyin.py`) |
| `data/radicals_skeleton.json` | 214 bộ Khang Hy: số thứ tự, dạng chính, số nét, các dạng biến thể/giản thể (`tools/radicals_skeleton.py`) |
| `data/radicals/part_1..4.json` | Nội dung từng bộ: tên Hán Việt, pinyin, tên tiếng Hoa, nghĩa & giải thích (vi/en/zh), chữ ví dụ, từ, câu ví dụ |
| `data/radicals.json` | File gộp ứng dụng dùng: 214 bộ + bộ thủ của từng chữ trong sách (`tools/build_radicals.py`) |
| `assets/pictos/<id>.svg` | Tranh tượng hình màu tự vẽ cho từng chữ: hình thật → nét chữ cổ → chữ ngày nay (có hoạt hình), theo `tools/PICTO_SPEC.md` |
| `assets/panels/<id>.webp` | Tranh minh hoạ gốc cắt từ sách (tạo bởi `tools/crop_panels.py`) – chỉ dùng cá nhân |
| `assets/audio/*.mp3` | Âm thanh phát âm (tạo bởi `tools/gen_audio.py`, giọng Microsoft neural zh-CN) |
| `assets/syllables/*.mp3` | 1.187 bản **thu âm giọng người thật** cho từng âm tiết + thanh (`bo1.mp3`, ü viết `uu`: `luue4.mp3`), dùng ở trang Phát âm: chữ cái, thẻ thanh điệu, bảng ghép vần, bài luyện nghe. Nguồn: [davinfifield/mp3-chinese-pinyin-sound](https://github.com/davinfifield/mp3-chinese-pinyin-sound) (The Unlicense – public domain). Ô nào không có bản thu thì dùng giọng máy |

## Tạo lại dữ liệu

```powershell
cd app
git clone --depth 1 https://github.com/davinfifield/mp3-chinese-pinyin-sound.git ..\pinyin-rec
python tools/import_syllable_audio.py ..\pinyin-rec\mp3  # chép bản thu âm âm tiết -> assets/syllables
python tools/build_pinyin.py   # bảng pinyin + từ ví dụ + danh sách bản thu âm -> data/pinyin.json (cần: pip install pypinyin)
python tools/radicals_skeleton.py  # danh sách 214 bộ -> data/radicals_skeleton.json
python tools/build_radicals.py # gộp nội dung bộ thủ, xác định bộ của từng chữ -> data/radicals.json (cần: pip install cnradical pypinyin)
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
Bản thu âm âm tiết trong `assets/syllables` lấy từ [davinfifield/mp3-chinese-pinyin-sound](https://github.com/davinfifield/mp3-chinese-pinyin-sound),
phát hành theo The Unlicense (public domain). Âm thanh trong `assets/audio` do giọng đọc Microsoft neural tạo ra.

## Ghi chú về phân loại bộ thủ

- Bộ thủ của mỗi chữ lấy theo từ điển chữ giản thể hiện đại (thư viện `cnradical`, kiểu Tân Hoa tự điển), rồi quy về số thứ tự 214 bộ Khang Hy qua bảng biến thể (亻→人, 讠→言, 钅→金…).
- `阝` bên trái là bộ Phụ 阜 (170), bên phải là bộ Ấp 邑 (163): xác định bằng vị trí nét bộ thủ (`radStrokes` trong hanzi-writer-data).
- Một số chữ ví dụ được liệt kê theo Khang Hy hoặc vì có chứa bộ phận đó, nhưng từ điển giản thể xếp vào bộ khác (ví dụ 个, 美, 脸…). Ứng dụng đánh dấu những chữ này bằng nhãn xanh "chứa bộ này · từ điển giản thể xếp vào bộ khác" và không tô đỏ.
- Nội dung bộ thủ (tên, nghĩa, ví dụ) được biên soạn tự động rồi kiểm tra chéo: pinyin của 987 chữ ví dụ khớp với `pypinyin`; một vài âm Hán Việt hiếm vẫn có thể cần rà lại.

