import { notFound, redirect } from "next/navigation";
import { PostForm } from "@/components/dashboard/post-form";
import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";

type EditPostPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: post, error } = await supabase.from("posts").select("*").eq("id", id).eq("author_id", user.id).single();
  if (error || !post) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">Chỉnh sửa bài viết</h1>
      <PostForm post={post as Post} />
    </main>
  );
}
