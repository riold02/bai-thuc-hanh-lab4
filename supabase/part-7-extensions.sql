-- Part 7 extensions: profile page, likes, storage, and search
-- Run after part-2-schema.sql and part-3-rls.sql

-- 7.2 Likes table
create table if not exists public.likes (
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (post_id, user_id)
);

create index if not exists likes_post_id_idx on public.likes (post_id);
create index if not exists likes_user_id_idx on public.likes (user_id);
comment on table public.likes is 'Likes on blog posts';

alter table public.likes enable row level security;

drop policy if exists "Likes are viewable by everyone" on public.likes;
create policy "Likes are viewable by everyone"
on public.likes
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated users can like posts" on public.likes;
create policy "Authenticated users can like posts"
on public.likes
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can unlike their own likes" on public.likes;
create policy "Users can unlike their own likes"
on public.likes
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- 7.3 Storage bucket for post images
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do nothing;

drop policy if exists "Post images are publicly readable" on storage.objects;
create policy "Post images are publicly readable"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'post-images');

drop policy if exists "Authenticated users can upload post images" on storage.objects;
create policy "Authenticated users can upload post images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users can update their post images" on storage.objects;
create policy "Users can update their post images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'post-images'
  and owner = (select auth.uid())
)
with check (
  bucket_id = 'post-images'
  and owner = (select auth.uid())
);

drop policy if exists "Users can delete their post images" on storage.objects;
create policy "Users can delete their post images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'post-images'
  and owner = (select auth.uid())
);

-- 7.4 Full-text search
create extension if not exists unaccent;

alter table public.posts
  add column if not exists search_vector tsvector;

create or replace function public.update_post_search_vector()
returns trigger
language plpgsql
as $$
begin
  new.search_vector :=
    setweight(to_tsvector('simple', unaccent(coalesce(new.title, ''))), 'A') ||
    setweight(to_tsvector('simple', unaccent(coalesce(new.excerpt, ''))), 'B') ||
    setweight(to_tsvector('simple', unaccent(coalesce(new.content, ''))), 'C');
  return new;
end;
$$;

drop trigger if exists posts_search_vector_update on public.posts;
create trigger posts_search_vector_update
before insert or update of title, excerpt, content on public.posts
for each row execute procedure public.update_post_search_vector();

update public.posts
set search_vector =
  setweight(to_tsvector('simple', unaccent(coalesce(title, ''))), 'A') ||
  setweight(to_tsvector('simple', unaccent(coalesce(excerpt, ''))), 'B') ||
  setweight(to_tsvector('simple', unaccent(coalesce(content, ''))), 'C')
where search_vector is null;

create index if not exists posts_search_vector_idx on public.posts using gin (search_vector);

create or replace function public.search_posts(search_query text)
returns table (
  id uuid,
  author_id uuid,
  title text,
  slug text,
  content text,
  excerpt text,
  status post_status,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  published_at timestamp with time zone,
  rank real,
  display_name text,
  avatar_url text
)
language sql
stable
as $$
  select
    p.id,
    p.author_id,
    p.title,
    p.slug,
    p.content,
    p.excerpt,
    p.status,
    p.created_at,
    p.updated_at,
    p.published_at,
    ts_rank(p.search_vector, websearch_to_tsquery('simple', unaccent(search_query))) as rank,
    pr.display_name,
    pr.avatar_url
  from public.posts p
  left join public.profiles pr on pr.id = p.author_id
  where p.status = 'published'
    and p.search_vector @@ websearch_to_tsquery('simple', unaccent(search_query))
  order by rank desc, p.published_at desc nulls last;
$$;
