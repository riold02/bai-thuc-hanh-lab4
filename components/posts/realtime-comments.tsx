"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CommentList } from "@/components/posts/comment-list";
import type { Comment } from "@/types/database";

type RealtimeCommentsProps = {
  postId: string;
  initialComments: Comment[];
};

export function RealtimeComments({ postId, initialComments }: RealtimeCommentsProps) {
  const supabase = createClient();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [sourcePostId, setSourcePostId] = useState(postId);

  if (sourcePostId !== postId) {
    setSourcePostId(postId);
    setComments(initialComments);
  }

  useEffect(() => {
    const channel = supabase
      .channel(`comments:${postId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `post_id=eq.${postId}`,
        },
        async (payload) => {
          const { data: newComment } = await supabase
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
            .eq("id", payload.new.id)
            .single();

          if (newComment) {
            setComments((prev) => [...prev, newComment as Comment]);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, supabase]);

  return <CommentList comments={comments} />;
}
