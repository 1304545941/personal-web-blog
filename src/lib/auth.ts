import type { APIContext } from "astro";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { publicClient, serviceClient } from "./supabase";

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
}

type AdminAuth =
  | { error: Response; user?: never; db?: never }
  | { error?: never; user: User; db: SupabaseClient };

export async function requireAdmin(context: APIContext): Promise<AdminAuth> {
  const token = context.request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return { error: json({ error: "请先登录。" }, 401) };

  const { data, error } = await publicClient().auth.getUser(token);
  if (error || !data.user?.email) return { error: json({ error: "登录状态无效。" }, 401) };

  const admins = (import.meta.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!admins.includes(data.user.email.toLowerCase())) return { error: json({ error: "没有管理员权限。" }, 403) };
  return { user: data.user, db: serviceClient() };
}
