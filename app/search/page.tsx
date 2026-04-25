import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { SearchPostResult } from "@/types/database";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

function highlight(text: string, keyword: string) {
  if (!keyword.trim()) {
    return [text];
  }

  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const keywordLower = keyword.toLowerCase();
  return text.split(regex).map((part, index) =>
    part.toLowerCase() === keywordLower ? (
      <mark key={`${part}-${index}`} className="rounded bg-yellow-200/70 px-0.5">
        {part}
      </mark>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const supabase = await createClient();
  const resolvedSearchParams = await searchParams;
  const q = (resolvedSearchParams.q ?? "").trim();

  let results: SearchPostResult[] = [];
  if (q) {
    const { data, error } = await supabase.rpc("search_posts", { search_query: q });
    if (error) {
      throw new Error(error.message);
    }
    results = (data ?? []) as SearchPostResult[];
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">Tìm kiếm bài viết</h1>

      <form className="mb-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm" action="/search" method="get">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Nhập từ khóa..."
          className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </form>

      {q ? (
        <p className="mb-4 text-sm text-slate-500">
          Từ khóa: <span className="font-medium text-slate-700">{q}</span> — {results.length} kết quả
        </p>
      ) : (
        <p className="mb-4 text-sm text-slate-500">Nhập từ khóa để bắt đầu tìm kiếm.</p>
      )}

      <div className="space-y-4">
        {results.map((post) => (
          <article key={post.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <Link href={`/posts/${post.slug}`} className="text-xl font-semibold text-slate-900 hover:text-blue-600">
              {highlight(post.title, q)}
            </Link>
            {post.excerpt ? <p className="mt-2 text-slate-600">{highlight(post.excerpt, q)}</p> : null}
            <div className="mt-3 text-sm text-slate-500">Bởi {post.display_name ?? "Ẩn danh"}</div>
          </article>
        ))}
      </div>
    </main>
  );
}
