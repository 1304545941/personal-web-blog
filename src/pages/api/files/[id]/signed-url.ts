import type { APIRoute } from "astro";
import { json } from "@/lib/auth";
import { isConfigured, publicClient, serviceClient } from "@/lib/supabase";

export const POST: APIRoute = async (context) => {
  if (!isConfigured) return json({ error: "演示模式没有真实文件，请先配置 Supabase。" }, 503);
  const db = serviceClient();
  const { data: file, error } = await db.from("files").select("id,storage_path,visible").eq("id", context.params.id).maybeSingle();
  if (error || !file) return json({ error: "文件不存在。" }, 404);

  let isAdmin = false;
  const token = context.request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (token) {
    const { data } = await publicClient().auth.getUser(token);
    const admins = (import.meta.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    isAdmin = Boolean(data.user?.email && admins.includes(data.user.email.toLowerCase()));
  }
  if (!file.visible && !isAdmin) return json({ error: "文件不可访问。" }, 404);

  const ttl = Math.max(60, Math.min(Number(import.meta.env.SIGNED_URL_TTL_SECONDS ?? "600") || 600, 3600));
  const signed = await db.storage.from("site-files").createSignedUrl(file.storage_path, ttl);
  return signed.error ? json({ error: signed.error.message }, 500) : json({ url: signed.data.signedUrl, expiresIn: ttl });
};
