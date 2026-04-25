"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ImageUploadProps = {
  onUploaded: (markdown: string) => void;
};

export function ImageUpload({ onUploaded }: ImageUploadProps) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Bạn cần đăng nhập để upload ảnh.");
      setLoading(false);
      return;
    }

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const filePath = `${user.id}/${Date.now()}-${safeFileName}`;
    const { error: uploadError } = await supabase.storage.from("post-images").upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (uploadError) {
      setError(uploadError.message);
      setLoading(false);
      return;
    }

    const { data } = supabase.storage.from("post-images").getPublicUrl(filePath);
    onUploaded(`![${file.name}](${data.publicUrl})`);
    setLoading(false);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">Ảnh minh họa</label>
      <input
        type="file"
        accept="image/*"
        onChange={handleUpload}
        disabled={loading}
        className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
      />
      <p className="text-xs text-slate-500">Upload ảnh để lấy markdown và chèn vào nội dung bài viết.</p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
