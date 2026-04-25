# Simple Blog

Project Next.js + Supabase cho bài thực hành.

## Run app

```bash
npm run dev
```

## Phần 2 - Database Design & Schema

Đã tạo script SQL cho Phần 2 tại:

- `supabase/part-2-schema.sql`

### Cách chạy

1. Vào Supabase Dashboard -> **SQL Editor**
2. Tạo query mới
3. Copy toàn bộ nội dung từ `supabase/part-2-schema.sql` và chạy

Script bao gồm:

- Bảng `profiles`, `posts`, `comments`
- Enum `post_status`
- Trigger tự động tạo profile khi user đăng ký
- Function + trigger tự động tạo slug cho bài viết
- Trigger cập nhật `updated_at` cho `profiles` và `posts`
- Các indexes cần thiết cho truy vấn

## Bài tập 2.1 - Dữ liệu mẫu

Đã tạo script seed tại:

- `supabase/part-2-seed.sql`

### Cách chạy seed

1. Đảm bảo đã chạy `supabase/part-2-schema.sql`
2. Đảm bảo có ít nhất 1 user trong `auth.users` (đăng ký tài khoản trước)
3. Chạy `supabase/part-2-seed.sql` trong SQL Editor

Script sẽ:

- Tạo/cập nhật tối đa 2 profile từ user hiện có
- Tạo 3 bài viết mẫu với `status = 'published'`
- Tránh tạo trùng khi chạy lại

## Phần 3 - Row Level Security (RLS)

Đã tạo script RLS tại:

- `supabase/part-3-rls.sql`

### Cách chạy

1. Đảm bảo đã chạy `supabase/part-2-schema.sql`
2. Chạy `supabase/part-3-rls.sql` trong SQL Editor

Script này:

- Bật RLS cho `profiles`, `posts`, `comments`
- Tạo đầy đủ policies mục 3.3, 3.4, 3.5 trong tài liệu
- Dùng `drop policy if exists` để có thể chạy lại an toàn

## Bài tập 3.1

Đã thêm policy vào `supabase/part-3-rls.sql`:

- `"Post authors can view comments on their own posts"`

Policy này cho phép **author của post** xem toàn bộ comments trên post của họ, kể cả khi post ở trạng thái `draft`.

Trong file cũng có sẵn block SQL test để kiểm tra nhanh bằng account tác giả và account khác.

## Phần 4 - Authentication

Đã implement theo mục 4.3 -> 4.9:

- Trang đăng ký: `app/register/page.tsx`
- Trang đăng nhập: `app/login/page.tsx`
- OAuth callback route: `app/auth/callback/route.ts`
- Dashboard (protected): `app/dashboard/page.tsx`
- Server Action logout: `app/actions/auth.ts`
- Header theo trạng thái login: `components/layout/header.tsx`
- Route protection + redirect logic: `lib/supabase/proxy.ts`

### Lưu ý cấu hình OAuth GitHub

`Authorization callback URL` trong GitHub OAuth App:

- `https://<your-project-id>.supabase.co/auth/v1/callback`

Sau đó đăng nhập GitHub từ trang `/login` sẽ quay về `/auth/callback` của app.

### Bài tập 4.1 - Quên mật khẩu

Đã thêm tính năng reset password bằng `supabase.auth.resetPasswordForEmail()`:

- Trang gửi email reset: `app/forgot-password/page.tsx`
- Form gửi email: `components/auth/forgot-password-form.tsx`
- Trang đặt mật khẩu mới: `app/reset-password/page.tsx`
- Form cập nhật mật khẩu mới: `components/auth/reset-password-form.tsx`

Flow:

1. Từ `/login`, bấm **Quên mật khẩu?**
2. Nhập email ở `/forgot-password` để nhận link
3. Mở link trong email (redirect về `/reset-password`)
4. Nhập mật khẩu mới và cập nhật

## Phần 5 - CRUD Operations (Posts)

Đã implement đầy đủ mục 5.1 -> 5.8:

- Types: `types/database.ts`
- Dashboard list bài viết của user: `app/dashboard/page.tsx`
- Components dashboard:
  - `components/dashboard/post-list.tsx`
  - `components/dashboard/post-form.tsx`
  - `components/dashboard/delete-post-button.tsx`
- Tạo bài mới: `app/dashboard/new/page.tsx`
- Chỉnh sửa bài viết: `app/dashboard/edit/[id]/page.tsx`
- Danh sách bài viết public: `app/page.tsx`
- Trang chi tiết bài viết: `app/posts/[slug]/page.tsx`

CRUD hiện có:

1. CREATE: `/dashboard/new`
2. READ: `/` và `/posts/[slug]`
3. UPDATE: `/dashboard/edit/[id]`
4. DELETE: nút Xóa trong dashboard

### Bài tập 5.1 - Pagination trang chủ

Đã thêm phân trang cho danh sách bài viết ở `/`:

- Query Supabase theo `range(from, to)` với `count: "exact"`
- Mặc định 5 bài / trang
- Dùng query param `?page=1`, `?page=2`, ...
- Có nút `Trang trước` / `Trang sau`

## Phần 6 - Comments & Realtime (Bonus)

Đã implement các mục 6.1 -> 6.4:

- Form bình luận: `components/posts/comment-form.tsx`
- Danh sách bình luận: `components/posts/comment-list.tsx`
- Realtime comments: `components/posts/realtime-comments.tsx`
- Tích hợp vào trang chi tiết bài viết: `app/posts/[slug]/page.tsx`

Lưu ý để realtime hoạt động:

1. Vào Supabase Dashboard -> Database -> Replication
2. Bật replication cho bảng `comments`

## Phần 7 - Bài tập tự làm (7.1 -> 7.4)

Đã implement đầy đủ:

- **7.1 Profile page**
  - `app/profile/page.tsx`
  - `components/profile/profile-form.tsx`
  - Xem + cập nhật `display_name`, `avatar_url`

- **7.2 Likes**
  - SQL schema + RLS cho likes: `supabase/part-7-extensions.sql`
  - Nút like/unlike + số lượng likes: `components/posts/like-button.tsx`
  - Tích hợp vào bài viết: `app/posts/[slug]/page.tsx`

- **7.3 Upload ảnh với Supabase Storage**
  - Bucket + storage policies: `supabase/part-7-extensions.sql`
  - UI upload ảnh và chèn markdown vào nội dung: `components/dashboard/image-upload.tsx`
  - Tích hợp vào form bài viết: `components/dashboard/post-form.tsx`

- **7.4 Tìm kiếm full-text**
  - Cột `search_vector`, index GIN, hàm `search_posts`: `supabase/part-7-extensions.sql`
  - Trang tìm kiếm: `app/search/page.tsx`
  - Hỗ trợ highlight từ khóa trong title/excerpt

### Cần chạy thêm SQL

Để dùng likes/storage/search, chạy file:

- `supabase/part-7-extensions.sql`
