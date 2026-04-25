"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type LikeButtonProps = {
  postId: string;
  likedByCurrentUser: boolean;
  initialLikesCount: number;
};

export function LikeButton({ postId, likedByCurrentUser, initialLikesCount }: LikeButtonProps) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [liked, setLiked] = useState(likedByCurrentUser);
  const [likesCount, setLikesCount] = useState(initialLikesCount);

  const handleToggleLike = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      window.alert("Bạn cần đăng nhập để thích bài viết.");
      return;
    }

    if (liked) {
      const { error } = await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", user.id);
      if (!error) {
        setLiked(false);
        setLikesCount((prev) => Math.max(0, prev - 1));
      }
    } else {
      const { error } = await supabase.from("likes").insert({ post_id: postId, user_id: user.id });
      if (!error) {
        setLiked(true);
        setLikesCount((prev) => prev + 1);
      }
    }

    setLoading(false);
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleToggleLike}
      disabled={loading}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
        liked ? "bg-pink-100 text-pink-700 hover:bg-pink-200" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {liked ? "Đã thích" : "Thích"} ({likesCount})
    </button>
  );
}
