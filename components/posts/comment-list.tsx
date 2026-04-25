import type { Comment } from "@/types/database";

type CommentListProps = {
  comments: Comment[];
};

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return <p className="rounded-lg bg-slate-50 py-8 text-center text-slate-500">Chưa có bình luận nào. Hãy là người đầu tiên!</p>;
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm">
            <span className="font-medium text-slate-800">{comment.profiles?.display_name ?? "Ẩn danh"}</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500">{new Date(comment.created_at).toLocaleDateString("vi-VN")}</span>
          </div>
          <p className="whitespace-pre-wrap text-slate-700">{comment.content}</p>
        </div>
      ))}
    </div>
  );
}
