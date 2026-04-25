-- Part 3: Row Level Security (RLS)
-- Run after part-2-schema.sql

-- 3.2 Enable RLS
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;

-- 3.3 Policies for profiles
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
on public.profiles
for select
to anon, authenticated
using (true);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- 3.4 Policies for posts
drop policy if exists "Published posts are viewable by everyone" on public.posts;
create policy "Published posts are viewable by everyone"
on public.posts
for select
to anon, authenticated
using (status = 'published');

drop policy if exists "Authors can view all their own posts" on public.posts;
create policy "Authors can view all their own posts"
on public.posts
for select
to authenticated
using ((select auth.uid()) = author_id);

drop policy if exists "Authenticated users can create posts" on public.posts;
create policy "Authenticated users can create posts"
on public.posts
for insert
to authenticated
with check ((select auth.uid()) = author_id);

drop policy if exists "Authors can update their own posts" on public.posts;
create policy "Authors can update their own posts"
on public.posts
for update
to authenticated
using ((select auth.uid()) = author_id)
with check ((select auth.uid()) = author_id);

drop policy if exists "Authors can delete their own posts" on public.posts;
create policy "Authors can delete their own posts"
on public.posts
for delete
to authenticated
using ((select auth.uid()) = author_id);

-- 3.5 Policies for comments
drop policy if exists "Comments on published posts are viewable" on public.comments;
create policy "Comments on published posts are viewable"
on public.comments
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.posts
    where posts.id = comments.post_id
      and posts.status = 'published'
  )
);

drop policy if exists "Authenticated users can create comments" on public.comments;
create policy "Authenticated users can create comments"
on public.comments
for insert
to authenticated
with check ((select auth.uid()) = author_id);

drop policy if exists "Users can delete their own comments" on public.comments;
create policy "Users can delete their own comments"
on public.comments
for delete
to authenticated
using ((select auth.uid()) = author_id);

-- 3.6 Optional quick checks (run manually in SQL Editor if needed)
-- set role anon;
-- select id, title, status from public.posts;
-- reset role;

-- 3.1 Exercise:
-- Allow post authors to view all comments on their own posts (including draft posts)
drop policy if exists "Post authors can view comments on their own posts" on public.comments;
create policy "Post authors can view comments on their own posts"
on public.comments
for select
to authenticated
using (
  exists (
    select 1
    from public.posts
    where posts.id = comments.post_id
      and posts.author_id = (select auth.uid())
  )
);

-- Exercise test SQL (manual):
-- 1) As author account: should see comments on your draft + published posts
-- select c.id, c.post_id, c.content
-- from public.comments c
-- join public.posts p on p.id = c.post_id
-- where p.author_id = (select auth.uid());
--
-- 2) As another authenticated user: should NOT see comments on someone else's draft posts
-- select c.id, c.post_id, c.content
-- from public.comments c
-- join public.posts p on p.id = c.post_id
-- where p.status = 'draft';
