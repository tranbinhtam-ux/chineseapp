# Hán Tự Sinh Động · 汉字乐园 · Living Hanzi

**Phần mềm học chữ Hán sinh động cho Windows**, xây dựng từ bộ sách *Fun With Chinese Characters* (tập 1–3, 469 chữ).
Mỗi chữ có hoạt hình từng nét viết, tranh tượng hình màu, giải thích nguồn gốc bằng **tiếng Hoa – Việt – Anh**,
âm Hán Việt, từ ghép, câu ví dụ có đọc, cùng phần luyện viết, thẻ ghi nhớ, **214 bộ thủ** và **bảng phát âm Pinyin**
với giọng người thật thu âm. Chạy hoàn toàn offline sau khi cài.

> Phiên bản hiện tại: **1.2.5** · Hệ điều hành: **Windows 10 / 11 (64-bit)** · Giao diện: Việt, Anh, Hoa, song ngữ Hoa–Việt / Hoa–Anh

![Thư viện 469 chữ](docs/screenshots/1-thu-vien.png)

---

## Mục lục

1. [Tải về và cài đặt](#1-tải-về-và-cài-đặt)
2. [Tính năng](#2-tính-năng)
3. [Hình ảnh](#3-hình-ảnh)
4. [Hướng dẫn sử dụng nhanh](#4-hướng-dẫn-sử-dụng-nhanh)
5. [Chạy từ mã nguồn / tự đóng gói](#5-chạy-từ-mã-nguồn--tự-đóng-gói)
6. [Cấu trúc kho mã](#6-cấu-trúc-kho-mã)
7. [Lịch sử phiên bản](#7-lịch-sử-phiên-bản)
8. [Nguồn dữ liệu và bản quyền](#8-nguồn-dữ-liệu-và-bản-quyền)

---

## 1. Tải về và cài đặt

### Cách 1 – Tải file cài đặt (khuyên dùng)

Vào trang **[Releases](https://github.com/tranbinhtam-ux/chineseapp/releases/latest)** của kho mã và tải **một** trong hai file:

| File | Dung lượng | Dùng khi |
|---|---|---|
| `Han Tu Sinh Dong Setup 1.2.5.exe` | ~345 MB | **Bộ cài đặt**: cài vào máy, tạo biểu tượng trên Desktop và Start Menu, gỡ được trong *Settings → Apps* |
| `HanTuSinhDong-portable-1.2.5.exe` | ~330 MB | **Bản chạy ngay** (portable): không cần cài, chép vào USB mang đi được; lần mở đầu hơi chậm vì phải giải nén |

Cài đặt:

1. Nhấp đúp file vừa tải.
2. Nếu Windows hiện **“Windows protected your PC”** (SmartScreen – do phần mềm chưa có chữ ký số):
   bấm **More info → Run anyway**.
3. Bộ cài: chọn thư mục cài (hoặc để mặc định) → **Install** → mở **Hán Tự Sinh Động** từ Desktop / Start Menu.

> Nếu trang Releases chưa có file, dùng Cách 2 hoặc Cách 3 bên dưới.

### Cách 2 – Tải toàn bộ mã nguồn

- Trên trang kho mã bấm **Code → Download ZIP**, giải nén; hoặc dùng Git:

  ```powershell
  git clone https://github.com/tranbinhtam-ux/chineseapp.git
  ```

- Kho mã khá lớn (~300 MB) vì chứa sẵn toàn bộ dữ liệu, âm thanh và tranh.
- Sau đó chạy hoặc đóng gói theo [mục 5](#5-chạy-từ-mã-nguồn--tự-đóng-gói).

### Cách 3 – Tự tạo file cài đặt

Cần Node.js 18 trở lên ([nodejs.org](https://nodejs.org)):

```powershell
cd chineseapp\app
npm install
npm run dist
```

File cài đặt và bản portable được tạo trong `app\dist\`.

### Gỡ cài đặt

*Settings → Apps → Installed apps → Hán Tự Sinh Động → Uninstall* (bản portable: chỉ cần xoá file).

---

## 2. Tính năng

### 📚 Thư viện 469 chữ
- Toàn bộ chữ của 3 tập sách, mỗi thẻ có chữ, pinyin, âm Hán Việt và nghĩa.
- Tìm theo chữ, pinyin, âm Hán Việt, nghĩa tiếng Việt / Anh.
- Lọc theo tập (1, 2, 3), theo chủ đề (con người, cơ thể, thiên nhiên, động vật, thực vật, đồ vật, hành động, số đếm, xã hội…) và chữ yêu thích.

### 🔍 Trang chi tiết từng chữ
- **Hoạt hình nét viết** có số thứ tự nét, tên từng nét (ngang 横, sổ 竖, phẩy 撇…), nút nét trước / nét sau, chỉnh tốc độ.
- **Tranh tượng hình màu**: hình thật → nét chữ cổ → chữ ngày nay (có hoạt hình) và **tranh minh hoạ gốc** trong sách.
- Âm Hán Việt, pinyin, số nét, **bộ thủ** của chữ (bấm để mở trang bộ thủ), nghĩa 3 ngôn ngữ.
- Nguồn gốc chữ, mẹo nhớ, từ ghép và câu ví dụ; mọi phần tiếng Hoa đều có nút 🔊 và nút **Đọc tất cả**.

### ✍️ Luyện viết theo thứ tự nét
- Viết bằng chuột / bút cảm ứng trực tiếp trên khung, chấm từng nét đúng / sai.
- **Chỉ dẫn thứ tự nét**: nét cần viết tiếp được tô màu, có mũi tên chỉ hướng và số thứ tự ở điểm đặt bút.
- **Xem viết mẫu**, gợi ý sau 3 lần sai, chữ ngẫu nhiên, luyện theo tập hoặc theo chữ yêu thích.

### 🃏 Thẻ ghi nhớ
- Lật thẻ để xem âm và nghĩa, đánh dấu **Đã nhớ / Chưa nhớ** – thẻ chưa thuộc sẽ quay lại sớm hơn.
- Chọn bộ thẻ: tất cả, yêu thích, từng tập; xáo trộn.

### 🧩 Bộ thủ (214 bộ Khang Hy)
- Danh sách theo số nét; lọc *Thường gặp* (60 bộ hay gặp nhất) / *Có trong sách*; tìm theo chữ, tên Hán Việt, pinyin, nghĩa.
- Mỗi bộ: hoạt hình nét viết cho từng dạng (人 → 亻, 水 → 氵, 言 → 讠…), tên Hán Việt và tên tiếng Hoa,
  nghĩa và nguồn gốc 3 ngôn ngữ, chữ ví dụ với **phần bộ thủ tô đỏ**, từ ghép, câu mẫu có âm thanh,
  và các chữ trong sách thuộc bộ đó.

### 🔤 Phát âm – bảng Pinyin
- **4 thanh điệu** với đường cao độ minh hoạ.
- **Bảng thanh mẫu** (23 âm) và **bảng vận mẫu** (nguyên âm đơn, nguyên âm đôi, nguyên âm mũi, âm er), mỗi dòng 3 cột
  *Âm – Cách phát âm – Ví dụ*:
  - nghe âm theo cách đọc chuẩn bảng chữ cái pinyin (bō pō mō fō, dē tē nē lē, gē kē hē, jī qī xī, zhī chī shī rī, zī cī sī)
    bằng **giọng người thật thu âm**;
  - nhãn **bật hơi / không bật hơi** cho 6 cặp b–p, d–t, g–k, j–q, z–c, zh–ch;
  - mô tả vị trí môi, lưỡi, luồng hơi (Việt / Anh / Hoa) và so sánh gần đúng với tiếng Việt;
  - từ ví dụ có phát âm, pinyin, nghĩa Việt và Anh.
- **Ví dụ tổng hợp**: tách mỗi âm tiết thành thanh mẫu + vận mẫu + thanh.
- **Biến điệu** thường gặp (hai thanh 3, 不, 一, thanh nhẹ).
- **Bảng ghép vần đầy đủ** 397 âm tiết – bấm một ô để nghe đủ 4 thanh.
- **Luyện nghe thanh điệu**: nghe rồi chọn thanh đúng, có tính điểm.

### ⚙️ Tiện ích chung
- Ngôn ngữ giao diện: **VI / EN / 中** và **song ngữ 中·VI, 中·EN** (tiếng Hoa ở trên, bản dịch bên dưới).
- **Cỡ chữ** A− / A+ (hoặc Ctrl − / Ctrl + / Ctrl 0), **đọc chậm** 🐢, **giao diện sáng / tối** ☀.
- Hơn 9.600 file âm thanh có sẵn – dùng được hoàn toàn **không cần Internet**.

---

## 3. Hình ảnh

| | |
|---|---|
| ![Trang chi tiết chữ 好](docs/screenshots/2-trang-chu.png) **Trang chữ**: hoạt hình nét, tranh tượng hình | ![Luyện viết](docs/screenshots/3-luyen-viet.png) **Luyện viết** có chỉ dẫn thứ tự nét |
| ![Thẻ ghi nhớ](docs/screenshots/4-the-ghi-nho.png) **Thẻ ghi nhớ** | ![Danh sách bộ thủ](docs/screenshots/5-bo-thu.png) **214 bộ thủ** |
| ![Bộ Thủy](docs/screenshots/6-bo-thuy.png) **Trang bộ thủ**: ví dụ tô đỏ phần bộ | ![Bảng phát âm](docs/screenshots/7-phat-am.png) **Bảng phát âm** thanh mẫu / vận mẫu |

---

## 4. Hướng dẫn sử dụng nhanh

| Muốn… | Làm thế nào |
|---|---|
| Tìm một chữ | *Thư viện* → gõ chữ, pinyin (`hao`), âm Hán Việt (`hảo`) hoặc nghĩa (`tốt`) vào ô tìm kiếm |
| Xem cách viết | Mở chữ → khung bên trái tự viết; dùng *Nét trước / Nét sau* để xem từng nét |
| Tự viết thử | Trên trang chữ bấm **Luyện viết chữ này**, hoặc mở tab *Luyện viết* |
| Nghe phát âm | Bấm 🔊 cạnh chữ / từ / câu; **Đọc tất cả** đọc lần lượt; 🐢 để đọc chậm |
| Học theo bộ thủ | Tab *Bộ thủ* → chọn bộ → xem dạng viết, ví dụ, các chữ trong sách |
| Luyện phát âm | Tab *Phát âm* → nghe từng âm trong bảng thanh mẫu / vận mẫu → làm bài luyện nghe thanh điệu |
| Đổi ngôn ngữ | Nút **VI / EN / 中 / 中·VI / 中·EN** trên thanh tiêu đề |
| Phóng to chữ | **A+ / A−** hoặc Ctrl + / Ctrl − |

Phím tắt: `←` / `→` chữ trước / sau (trang chữ) hoặc thẻ trước / sau (thẻ ghi nhớ); `Space` phát âm chữ đang xem / lật thẻ.

---

## 5. Chạy từ mã nguồn / tự đóng gói

Yêu cầu: Windows 10/11, [Node.js](https://nodejs.org) 18+.

```powershell
cd app
npm install
npm start        # chạy thử
npm run dist     # tạo bộ cài + bản portable trong app\dist
```

Công cụ tạo lại dữ liệu (Python 3, cần mạng cho phần âm thanh) được mô tả chi tiết trong **[app/README.md](app/README.md)**:
bảng pinyin, bộ thủ, âm thanh giọng đọc, bản thu âm âm tiết, tranh minh hoạ.

### Đưa bản mới lên trang Releases (dành cho người duy trì)

1. `cd app` → `npm run dist`.
2. Trên GitHub: **Releases → Draft a new release** → *Choose a tag*: gõ `v1.2.5` (đúng số phiên bản trong `app/package.json`) → *Create new tag*.
3. Tiêu đề `Hán Tự Sinh Động 1.2.5`, mô tả: chép mục tương ứng trong [Lịch sử phiên bản](#7-lịch-sử-phiên-bản).
4. Kéo thả 2 file `app\dist\Han Tu Sinh Dong Setup 1.2.5.exe` và `app\dist\HanTuSinhDong-portable-1.2.5.exe` vào ô *Attach binaries* → **Publish release**.

---

## 6. Cấu trúc kho mã

| Thư mục | Nội dung |
|---|---|
| `app/` | Mã nguồn ứng dụng Electron + toàn bộ dữ liệu, âm thanh, tranh (chi tiết: [app/README.md](app/README.md)) |
| `app/renderer/` | Giao diện (HTML / CSS / JavaScript thuần) |
| `app/data/` | Dữ liệu chữ, nét viết, pinyin, bộ thủ |
| `app/assets/` | Âm thanh (`audio/`, `syllables/`), tranh tượng hình (`pictos/`), tranh trong sách (`panels/`) |
| `app/tools/` | Script Python tạo / kiểm tra dữ liệu |
| `extracted/` | Bản chép tay nội dung 3 tập sách (469 chữ) dạng Markdown |
| `books/`, `books.rar` | Bản scan 3 tập sách gốc (PDF) |
| `docs/screenshots/` | Ảnh chụp màn hình dùng trong README |

Công nghệ: Electron 45, [Hanzi Writer](https://hanziwriter.org) 3.7 (MIT) + dữ liệu nét Make Me a Hanzi,
giọng đọc Microsoft Edge neural (zh-CN-XiaoxiaoNeural), pypinyin, cnradical, electron-builder (NSIS + portable).

---

## 7. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung chính |
|---|---|---|
| **1.2.5** | 03/12/2026 | Đọc c → cī, r → rī (và e → ē, ei → ēi, ün → yūn) theo thanh 1 như bảng chữ cái pinyin chuẩn |
| **1.2.4** | 03/12/2026 | Giọng **người thật thu âm** cho 1.187 âm tiết (chữ cái, thẻ thanh điệu, bảng ghép vần, luyện nghe); đọc chữ cái theo cách chuẩn (bō pō mō fō, dē tē nē lē…) |
| **1.2.1** | 03/12/2026 | Làm lại tab Phát âm: bảng 3 cột *Âm – Cách phát âm – Ví dụ*, nhãn bật hơi, 4 nhóm vận mẫu, bảng ví dụ tổng hợp |
| **1.2.0** | 02/12/2026 | Thêm **214 bộ thủ** Khang Hy: dạng viết, nghĩa, nguồn gốc, ví dụ tô đỏ phần bộ, từ, câu mẫu, âm thanh |
| **1.1.0** | 02/12/2026 | Bảng pinyin, chỉ dẫn thứ tự nét khi luyện viết, đọc câu tiếng Hoa, chế độ song ngữ, tăng / giảm cỡ chữ |
| **1.0.0** | 02/12/2026 | Bản đầu tiên: 469 chữ, hoạt hình nét, tranh tượng hình, giải thích 3 ngôn ngữ, luyện viết, thẻ ghi nhớ |

Chi tiết từng thay đổi: xem [lịch sử commit](https://github.com/tranbinhtam-ux/chineseapp/commits/main).

---

## 8. Nguồn dữ liệu và bản quyền

- **Nội dung chữ và tranh minh hoạ gốc**: bộ sách *Fun With Chinese Characters* (Tan Huay Peng, Federal Publications).
  Ứng dụng dành cho học tập cá nhân; muốn phát hành / chia sẻ rộng cần xin phép nhà xuất bản.
- **Tranh tượng hình màu** (`app/assets/pictos`): hình vẽ mới, không sao chép tranh trong sách.
- **Dữ liệu nét chữ**: [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) / hanzi-writer-data (Arphic Public License).
- **Bản thu âm âm tiết** (`app/assets/syllables`): [davinfifield/mp3-chinese-pinyin-sound](https://github.com/davinfifield/mp3-chinese-pinyin-sound) – The Unlicense (public domain).
- **Âm thanh từ và câu** (`app/assets/audio`): tạo bằng giọng đọc Microsoft Edge neural.
- **Bảng phát âm**: cấu trúc bảng tham khảo ZIM Academy – *Bảng phiên âm tiếng Trung Pinyin* (zim.vn); lời mô tả được biên soạn lại.
