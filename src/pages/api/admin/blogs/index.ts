import type { APIRoute } from "astro";
import { requireAdmin, json } from "@/lib/auth";
import { blogSchema } from "@/lib/validation";

export const GET: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const { data, error } = await auth.db.from("blogs").select("*").order("created_at", { ascending: false });
  return error ? json({ error: error.message }, 500) : json(data);
};

export const POST: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const parsed = blogSchema.safeParse(await context.request.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "文章数据无效。" }, 400);
  const { data, error } = await auth.db.from("blogs").insert(parsed.data).select().single();
  return error ? json({ error: error.message }, 500) : json(data, 201);
};
