import Link from "next/link";
import { redirect } from "next/navigation";
import { PostList } from "@/components/dashboard/post-list";
import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: posts, error } = await supabase
    .from("posts")
    .select("*")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bài viết của tôi</h1>
          <p className="mt-2 text-slate-600">Quản lý toàn bộ bài viết của bạn, bao gồm cả bản nháp.</p>
        </div>
        <Link href="/dashboard/new" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          + Viết bài mới
        </Link>
      </div>

      {posts && posts.length > 0 ? (
        <PostList posts={posts as Post[]} />
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="mb-3 text-slate-600">Bạn chưa có bài viết nào.</p>
          <Link href="/dashboard/new" className="font-medium text-slate-900 hover:text-slate-700">
            Viết bài đầu tiên →
          </Link>
        </div>
      )}
    </main>
  );
}
