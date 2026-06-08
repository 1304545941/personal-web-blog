import type { APIRoute } from "astro";
import { requireAdmin, json } from "@/lib/auth";
import { blogSchema } from "@/lib/validation";

export const PATCH: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const parsed = blogSchema.safeParse(await context.request.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "文章数据无效。" }, 400);
  const { data, error } = await auth.db.from("blogs").update({ ...parsed.data, updated_at: new Date().toISOString() }).eq("id", context.params.id).select().single();
  return error ? json({ error: error.message }, 500) : json(data);
};

export const DELETE: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const { error } = await auth.db.from("blogs").delete().eq("id", context.params.id);
  return error ? json({ error: error.message }, 500) : json({ ok: true });
};
