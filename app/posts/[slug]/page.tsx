import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CommentForm } from "@/components/posts/comment-form";
import { LikeButton } from "@/components/posts/like-button";
import { RealtimeComments } from "@/components/posts/realtime-comments";
import { createClient } from "@/lib/supabase/server";
import type { Comment, Post } from "@/types/database";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase.from("posts").select("title, excerpt").eq("slug", slug).eq("status", "published").single();

  return {
    title: post?.title ?? "Bài viết",
    description: post?.excerpt ?? "",
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from("posts")
    .select(
      `
      *,
      profiles!posts_author_id_fkey (
        display_name,
        avatar_url
      )
    `,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error || !post) {
    notFound();
  }

  const typedPost = post as Post;
  const { data: commentsData } = await supabase
    .from("comments")
    .select(
      `
      *,
      profiles!comments_author_id_fkey (
        display_name,
        avatar_url
      )
    `,
    )
    .eq("post_id", typedPost.id)
    .order("created_at", { ascending: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { count: likesCount } = await supabase.from("likes").select("*", { count: "exact", head: true }).eq("post_id", typedPost.id);
  const likedByCurrentUser = user
    ? Boolean((await supabase.from("likes").select("post_id").eq("post_id", typedPost.id).eq("user_id", user.id).maybeSingle()).data)
    : false;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <header className="mb-8">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-900">{typedPost.title}</h1>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span>Bởi {typedPost.profiles?.display_name ?? "Ẩn danh"}</span>
            <span>•</span>
            <time>
              {typedPost.published_at
                ? new Date(typedPost.published_at).toLocaleDateString("vi-VN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : ""}
            </time>
            <span>•</span>
            <LikeButton postId={typedPost.id} likedByCurrentUser={likedByCurrentUser} initialLikesCount={likesCount ?? 0} />
          </div>
        </header>

        <div className="prose prose-slate max-w-none">
          {typedPost.content?.split("\n").map((paragraph, index) => <p key={`${typedPost.id}-${index}`}>{paragraph}</p>)}
        </div>
      </article>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-2xl font-bold text-slate-900">Bình luận ({commentsData?.length ?? 0})</h2>

        {user ? (
          <div className="mb-8">
            <CommentForm postId={typedPost.id} />
          </div>
        ) : (
          <p className="mb-8 text-slate-500">
            <Link href="/login" className="font-medium text-blue-600 hover:text-blue-700">
              Đăng nhập
            </Link>{" "}
            để bình luận.
          </p>
        )}

        <RealtimeComments postId={typedPost.id} initialComments={(commentsData ?? []) as Comment[]} />
      </section>
    </main>
  );
}
