import type { APIRoute } from "astro";
import { requireAdmin, json } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";

export const GET: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const { data, error } = await auth.db.from("settings").select("*").eq("key", "site").single();
  return error ? json({ error: error.message }, 500) : json(data);
};

export const PATCH: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const parsed = settingsSchema.safeParse(await context.request.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "设置数据无效。" }, 400);
  const { data, error } = await auth.db.from("settings").upsert({ key: "site", ...parsed.data }).select().single();
  return error ? json({ error: error.message }, 500) : json(data);
};
