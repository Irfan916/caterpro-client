"use client";

/** Upload to imgbb when a key is configured; callers keep a URL fallback. */
export async function uploadToImgbb(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("Image upload is not configured — paste an image URL instead.");
  const body = new FormData();
  body.append("image", file);
  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`,
    { method: "POST", body },
  );
  const data = (await response.json().catch(() => null)) as
    | { data?: { url?: string; display_url?: string }; error?: { message?: string } }
    | null;
  const url = data?.data?.url || data?.data?.display_url;
  if (!response.ok || !url) {
    throw new Error(data?.error?.message || "Upload failed — paste an image URL instead.");
  }
  return url;
}

export const imgbbConfigured = Boolean(process.env.NEXT_PUBLIC_IMGBB_API_KEY);
