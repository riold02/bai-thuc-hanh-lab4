import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";

type HomePageProps = {
  searchParams: Promise<{ page?: string }>;
};

const POSTS_PER_PAGE = 5;

export default async function Home({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const rawPage = Number(resolvedSearchParams.page ?? "1");
  const currentPage = Number.isNaN(rawPage) || rawPage < 1 ? 1 : Math.floor(rawPage);
  const from = (currentPage - 1) * POSTS_PER_PAGE;
  const to = from + POSTS_PER_PAGE - 1;

  const supabase = await createClient();
  const { data: posts, error, count } = await supabase
    .from("posts")
    .select(
      `
      *,
      profiles!posts_author_id_fkey (
        display_name,
        avatar_url
      )
    `,
      { count: "exact" },
    )
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  const totalPosts = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));
  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bài viết mới nhất</h1>
        <p className="text-sm text-slate-500">
          Trang {Math.min(currentPage, totalPages)} / {totalPages}
        </p>
      </div>

      {posts && posts.length > 0 ? (
        <>
          <div className="space-y-6">
            {(posts as Post[]).map((post) => (
              <article key={post.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <Link href={`/posts/${post.slug}`}>
                  <h2 className="text-2xl font-semibold text-slate-900 transition-colors hover:text-blue-600">{post.title}</h2>
                </Link>

                {post.excerpt ? <p className="mt-2 text-slate-600">{post.excerpt}</p> : null}

                <div className="mt-4 flex items-center gap-3 text-sm text-slate-500">
                  <span>Bởi {post.profiles?.display_name ?? "Ẩn danh"}</span>
                  <span>•</span>
                  <span>{post.published_at ? new Date(post.published_at).toLocaleDateString("vi-VN") : "Chưa xuất bản"}</span>
                </div>

                <Link href={`/posts/${post.slug}`} className="mt-4 inline-block text-sm font-medium text-blue-600 hover:text-blue-700">
                  Đọc tiếp →
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between">
            {canGoPrev ? (
              <Link
                href={`/?page=${currentPage - 1}`}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                ← Trang trước
              </Link>
            ) : (
              <span />
            )}

            {canGoNext ? (
              <Link
                href={`/?page=${currentPage + 1}`}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Trang sau →
              </Link>
            ) : null}
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-600">Chưa có bài viết nào.</p>
        </div>
      )}
    </main>
  );
}
