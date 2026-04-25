import Link from "next/link";
import { DeletePostButton } from "@/components/dashboard/delete-post-button";
import type { Post } from "@/types/database";

type PostListProps = {
  posts: Post[];
};

export function PostList({ posts }: PostListProps) {
  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <article key={post.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <h2 className="text-xl font-semibold text-slate-900">{post.title}</h2>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                    post.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {post.status === "published" ? "Đã xuất bản" : "Bản nháp"}
                </span>
              </div>
              {post.excerpt ? <p className="mb-2 text-sm text-slate-600">{post.excerpt}</p> : null}
              <p className="text-xs text-slate-500">Tạo ngày: {new Date(post.created_at).toLocaleDateString("vi-VN")}</p>
            </div>

            <div className="flex items-center gap-1">
              <Link
                href={`/posts/${post.slug}`}
                className="rounded-md px-3 py-1 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Xem
              </Link>
              <Link
                href={`/dashboard/edit/${post.id}`}
                className="rounded-md px-3 py-1 text-sm text-blue-600 transition hover:bg-blue-50 hover:text-blue-700"
              >
                Sửa
              </Link>
              <DeletePostButton postId={post.id} postTitle={post.title} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
