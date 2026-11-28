# Hallo Deutsch 🇩🇪

Web app học tiếng Đức **miễn phí hoàn toàn** dành cho người Việt: học từ con số 0, theo lộ trình A1 → B2, hướng tới thi chứng chỉ Goethe, telc, ÖSD. Học nhẹ nhàng, không nhồi nhét.

Giai đoạn hiện tại: **bản học thử A1** (5 bài đầu) + landing page.

## Định hướng kỹ thuật

- Quy mô dự kiến: 10.000–100.000 người dùng, miễn phí nên chi phí vận hành phải thấp.
- Ưu tiên frontend tĩnh (GitHub Pages / Cloudflare Pages), dữ liệu bài học dạng file tĩnh, tiến độ học lưu ở trình duyệt; chỉ thêm backend nhỏ (serverless) khi cần đồng bộ tài khoản.

## Cấu trúc

- `index.html`: nội dung trang
- `styles.css`: giao diện (responsive, hỗ trợ dark mode)
- `script.js`: flashcard demo và form đăng ký (chưa nối backend)
- `learn.html`: ứng dụng học (lộ trình, bài học, bài tập, ôn tập, tiến độ)
- `app/a1.js`: **nội dung bài học A1** (từ vựng, ngữ pháp, bài tập). Thêm bài mới = thêm một phần tử vào `units`.
- `app/app.js`: logic app (định tuyến bằng hash, lặp lại ngắt quãng SM-2 rút gọn, lưu tiến độ trong localStorage)
- `app/app.css`: giao diện app
- `app/config.js`: khóa Supabase cho đăng nhập (để trống = chỉ chế độ khách)
- `app/cloud.js`: đăng nhập (email, Google) và đồng bộ tiến độ giữa các máy, gộp tiến độ khi đăng nhập
- `supabase/schema.sql`: bảng lưu tiến độ + phân quyền, chạy một lần trong Supabase
- `docs/dang-nhap.md`: **hướng dẫn bật đăng nhập** (tạo dự án Supabase miễn phí)

## Cách học trong app

Mỗi bài có 4 bước: Học từ mới (flashcard có phát âm) → Ngữ pháp (giải thích tiếng Việt) → Luyện tập (sai được làm lại) → Kiểm tra (đạt ≥ 80% mới mở bài sau). Từ đã học tự vào lịch ôn: đúng thì giãn dần 1 → 3 → 7 → 20 ngày…, sai thì quay lại sớm. Phát âm dùng file MP3 có sẵn trong `audio/de/` (giọng Piper “thorsten”, tạo offline), nên nghe được trên mọi máy kể cả máy không cài giọng tiếng Đức. Thiếu file thì app mới dùng giọng đọc của trình duyệt.

## Thêm bài mới thì tạo âm thanh

```bash
pip install piper-tts   # cần thêm ffmpeg
curl -LO https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-de-thorsten-low.tar.gz && tar xzf voice-de-thorsten-low.tar.gz
node tools/audio-texts.js > texts.tsv
python3 tools/make-audio.py texts.tsv de-thorsten-low.onnx audio/de   # chỉ tạo file còn thiếu
```

## Chạy thử

Không cần cài đặt gì. Mở `index.html` trong trình duyệt, hoặc:

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```

## Triển khai

Bật GitHub Pages: Settings → Pages → Source: `Deploy from a branch` → `main` / `(root)`.

## Kế hoạch tiếp theo

- [ ] Nối form đăng ký với dịch vụ lưu email
- [x] Flashcard thật với lặp lại ngắt quãng
- [x] 5 bài A1 đầu tiên
- [ ] Các bài A1 còn lại (giờ giấc, mua sắm, nhà ở, Akkusativ, động từ tách…)
- [ ] Luyện nghe/đọc theo dạng đề Goethe A1, thi thử
- [x] Đăng nhập (email, Google) và đồng bộ tiến độ giữa các máy, hồ sơ học tập (tên, trình độ muốn đạt, ngày thi)
- [ ] Gửi email riêng (SMTP) để có “quên mật khẩu” và xác nhận email
