# LHU IT Journey (2026–2030)

Website cá nhân dành cho sinh viên ngành Công nghệ Thông tin — ĐH Lạc Hồng, kết hợp **Bản đồ lộ trình 4 năm**, **Bảng CTĐT 68 môn & Tự tính GPA**, **Dashboard KPI**, **Kệ trưng bày Dự án**, **Form tự đánh giá học kỳ** và **Nhật ký Kỷ niệm (Ảnh, Video, Cảm xúc)** với 2 chế độ **Công khai (Portfolio)** & **Riêng tư (Chủ nhân)**.

## Công nghệ sử dụng
- **Frontend & API:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Database, Auth & Storage:** Supabase (PostgreSQL + Row Level Security + Supabase Storage)
- **Local Mode tự động:** Khi chưa điền biến môi trường Supabase, ứng dụng tự chạy với `data/local-db.json` và thư mục `public/uploads/` để bạn dùng ngay trên máy cá nhân.

## Chạy ngay trên máy (Local Mode)
```bash
npm install
npm run dev
```
Mở `http://localhost:3000`.
- Đăng nhập **Chế độ Chủ nhân** bằng mã PIN mặc định: `lhu2026` (có thể đổi bằng biến `LOCAL_OWNER_PIN` trong `.env.local`).

## Kết nối Supabase & Deploy lên Vercel (Miễn phí)
1. Tạo project miễn phí trên [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, dán và chạy toàn bộ nội dung file `supabase/schema.sql` (tạo bảng, bật RLS phân quyền Công khai/Riêng tư và tạo Storage Bucket `memories`).
3. Vào **Authentication → Users**, tạo 1 tài khoản Email + Password cho chính bạn.
4. Copy `.env.example` thành `.env.local` và điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Đẩy mã nguồn lên GitHub và import vào [vercel.com](https://vercel.com), thêm 2 biến môi trường trên là xong!
