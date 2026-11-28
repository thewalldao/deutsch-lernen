/* Cấu hình đăng nhập (Supabase). Để trống thì app chạy ở chế độ khách như cũ, ẩn phần đăng nhập.
 * Lấy 2 giá trị ở Supabase: Project Settings → API (hoặc nút "Connect").
 * Khóa "anon"/"publishable" được phép công khai: dữ liệu được bảo vệ bằng Row Level Security
 * trong supabase/schema.sql. TUYỆT ĐỐI không dán khóa "service_role"/"secret" vào đây. */
window.HD_CONFIG = {
  supabaseUrl: "",      // ví dụ "https://abcdxyz.supabase.co"
  supabaseAnonKey: "",  // ví dụ "eyJhbGciOi..." hoặc "sb_publishable_..."
  google: false,        // đổi thành true sau khi bật Google trong Supabase (xem docs/dang-nhap.md)
};
