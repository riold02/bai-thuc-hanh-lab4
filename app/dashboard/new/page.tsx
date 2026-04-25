import { PostForm } from "@/components/dashboard/post-form";

export default function NewPostPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">Viết bài mới</h1>
      <PostForm />
    </main>
  );
}
