-- Part 2.1: Seed sample data for profiles and posts
-- Prerequisite: at least 1 user exists in auth.users

-- 1) Create/update up to 2 profiles from existing auth users
with picked_users as (
  select
    id,
    row_number() over (order by created_at asc) as rn
  from auth.users
  order by created_at asc
  limit 2
)
insert into public.profiles (id, display_name, avatar_url)
select
  id,
  case rn
    when 1 then 'Nguyen Van A'
    else 'Tran Thi B'
  end as display_name,
  case rn
    when 1 then 'https://i.pravatar.cc/150?img=11'
    else 'https://i.pravatar.cc/150?img=22'
  end as avatar_url
from picked_users
on conflict (id) do update
set
  display_name = excluded.display_name,
  avatar_url = excluded.avatar_url,
  updated_at = timezone('utc'::text, now());

-- 2) Create 2-3 published posts for those profiles (idempotent by title)
with author_pool as (
  select
    id,
    row_number() over (order by created_at asc) as rn
  from public.profiles
  order by created_at asc
  limit 2
),
authors as (
  select
    (array_agg(id order by rn) filter (where rn = 1))[1] as author1,
    (array_agg(id order by rn) filter (where rn = 2))[1] as author2
  from author_pool
)
insert into public.posts (author_id, title, slug, content, excerpt, status, published_at)
select
  coalesce(a.author1, a.author2) as author_id,
  'Supabase + Next.js: Bắt đầu nhanh' as title,
  '' as slug,
  'Bài viết mẫu 1: Giới thiệu cách kết nối Next.js App Router với Supabase.' as content,
  'Giới thiệu kết nối Supabase trong Next.js.' as excerpt,
  'published'::post_status as status,
  timezone('utc'::text, now()) - interval '2 days'
from authors a
where coalesce(a.author1, a.author2) is not null
  and not exists (
    select 1 from public.posts p where p.title = 'Supabase + Next.js: Bắt đầu nhanh'
  )
union all
select
  coalesce(a.author2, a.author1) as author_id,
  'Thiết kế schema blog chuẩn Supabase' as title,
  '' as slug,
  'Bài viết mẫu 2: Profiles, Posts, Comments và các index quan trọng.' as content,
  'Tổng quan schema cho ứng dụng blog.' as excerpt,
  'published'::post_status as status,
  timezone('utc'::text, now()) - interval '1 day'
from authors a
where coalesce(a.author2, a.author1) is not null
  and not exists (
    select 1 from public.posts p where p.title = 'Thiết kế schema blog chuẩn Supabase'
  )
union all
select
  coalesce(a.author1, a.author2) as author_id,
  'Kinh nghiệm triển khai RLS thực tế' as title,
  '' as slug,
  'Bài viết mẫu 3: Các policy phổ biến và lỗi thường gặp khi bật RLS.' as content,
  'Checklist an toàn khi dùng RLS.' as excerpt,
  'published'::post_status as status,
  timezone('utc'::text, now())
from authors a
where coalesce(a.author1, a.author2) is not null
  and not exists (
    select 1 from public.posts p where p.title = 'Kinh nghiệm triển khai RLS thực tế'
  );

-- 3) Quick check
select count(*) as profiles_count from public.profiles;
select count(*) as published_posts_count from public.posts where status = 'published';
