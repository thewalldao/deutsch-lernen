# Bật đăng nhập và đồng bộ tiến độ (Supabase, miễn phí)

App vẫn chạy bình thường khi chưa làm các bước dưới đây: người học dùng chế độ khách, tiến độ nằm trong trình duyệt. Làm xong thì có thêm nút 👤 để đăng nhập, tiến độ tự đồng bộ giữa các máy.

Mất khoảng 10 phút (thêm 10 phút nếu bật Google).

## Vì sao chọn Supabase

- Gói miễn phí: 50.000 người dùng hoạt động mỗi tháng, cơ sở dữ liệu 500 MB, **không giới hạn số lần đọc/ghi**. Mỗi người học chỉ chiếm một dòng vài KB.
- Chạy được với trang tĩnh trên GitHub Pages, không cần server riêng.
- Dữ liệu ở Postgres chuẩn, sau này muốn chuyển đi chỗ khác vẫn mang theo được.

Lưu ý gói miễn phí: dự án bị tạm dừng nếu **7 ngày liền không có ai dùng** (khi đó vào trang Supabase bấm Restore là chạy lại). Khi đã có người học hằng ngày thì không bị.

## 1. Tạo dự án

1. Vào https://supabase.com → **Start your project** → đăng nhập bằng GitHub.
2. **New project**: tên `hallo-deutsch`, đặt mật khẩu database (lưu lại, app không cần dùng), Region: **Southeast Asia (Singapore)** → **Create new project**. Đợi 1–2 phút.

## 2. Tạo bảng lưu tiến độ

1. Menu trái → **SQL Editor** → **New query**.
2. Dán toàn bộ nội dung file [`supabase/schema.sql`](../supabase/schema.sql) → **Run**. Thấy "Success. No rows returned" là xong.

## 3. Cài đặt đăng nhập bằng email

1. Menu trái → **Authentication** → **Sign In / Providers** → mục **Email**.
2. **Tắt** "Confirm email" → **Save**.
   Lý do: dịch vụ gửi thư có sẵn của Supabase chỉ gửi được vài thư mỗi giờ, người học sẽ không nhận được thư xác nhận. Sau này muốn bật lại xác nhận email và "quên mật khẩu" thì cần cài SMTP riêng (ví dụ Resend, miễn phí 3.000 thư/tháng).

## 4. Khai báo địa chỉ trang web

**Authentication** → **URL Configuration**:

- **Site URL**: `https://thewalldao.github.io/deutsch-lernen/learn.html`
- **Redirect URLs** → Add URL, thêm 2 dòng:
  - `https://thewalldao.github.io/deutsch-lernen/**`
  - `http://localhost:8000/**` (để chạy thử trên máy)

## 5. Lấy khóa và dán vào app

1. **Project Settings** (bánh răng) → **API Keys** (hoặc nút **Connect** ở đầu trang).
2. Copy **Project URL** (dạng `https://xxxx.supabase.co`) và khóa **publishable** (hoặc **anon public**).
3. Mở `app/config.js` trên GitHub (bấm biểu tượng bút chì), điền 2 giá trị vào `supabaseUrl` và `supabaseAnonKey`, Commit.
   Hoặc gửi 2 giá trị này cho Claude để Claude mở PR.

Hai giá trị này được phép công khai: dữ liệu mỗi người được khóa bằng Row Level Security, ai chỉ đọc/ghi được tiến độ của chính mình. **Không bao giờ** dán khóa `service_role` / `secret` vào app.

## 6. (Tùy chọn) Đăng nhập bằng Google

1. Vào https://console.cloud.google.com → tạo project mới (tên tùy ý).
2. **APIs & Services** → **OAuth consent screen** (hoặc **Google Auth Platform**) → Get started: tên app `Hallo Deutsch`, email hỗ trợ là email của bạn, Audience: **External** → Create.
3. **Clients** (hoặc **Credentials** → **Create credentials** → **OAuth client ID**) → Application type: **Web application**.
   - **Authorized JavaScript origins**: `https://thewalldao.github.io`
   - **Authorized redirect URIs**: `https://<mã-dự-án>.supabase.co/auth/v1/callback` (copy đúng dòng "Callback URL" hiện trong Supabase ở bước 4 dưới đây).
   → Create, copy **Client ID** và **Client secret**.
4. Supabase → **Authentication** → **Sign In / Providers** → **Google** → bật, dán Client ID và Client secret → Save.
5. Trong `app/config.js` đổi `google: false` thành `google: true`.
6. Google Cloud → **OAuth consent screen** → **Publish app** để ai cũng đăng nhập được (nếu không, chỉ các email bạn thêm vào "Test users" mới đăng nhập được).

## Cách đồng bộ hoạt động

- Đăng nhập lần đầu: tiến độ đang có trên máy được **gộp** với tiến độ trên tài khoản (bước nào đã xong ở một bên thì tính là xong, thẻ từ lấy bản được ôn gần nhất, điểm mỗi ngày lấy số lớn hơn, cài đặt lấy bản sửa gần nhất). Không mất dữ liệu bên nào.
- Đang học: thay đổi được lưu ngay trên máy và gửi lên tài khoản sau khoảng 4 giây, hoặc ngay khi đóng/chuyển tab.
- Quay lại tab hay mở app ở máy khác: tự lấy tiến độ mới nhất về.
- Mất mạng: vẫn học bình thường, có mạng lại thì tự đồng bộ.
- Đăng xuất: xóa tiến độ khỏi trình duyệt đó (vẫn còn trên tài khoản), tiện cho máy dùng chung.
- Người học tự xóa được tài khoản và toàn bộ dữ liệu trong trang 👤.
