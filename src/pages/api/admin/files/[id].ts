import type { APIRoute } from "astro";
import { requireAdmin, json } from "@/lib/auth";
import { fileUpdateSchema } from "@/lib/validation";

export const PATCH: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const parsed = fileUpdateSchema.safeParse(await context.request.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "文件数据无效。" }, 400);
  const { data, error } = await auth.db.from("files").update(parsed.data).eq("id", context.params.id).select().single();
  return error ? json({ error: error.message }, 500) : json(data);
};

export const DELETE: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const { data: file, error: findError } = await auth.db.from("files").select("storage_path").eq("id", context.params.id).single();
  if (findError) return json({ error: findError.message }, 404);
  const storage = await auth.db.storage.from("site-files").remove([file.storage_path]);
  if (storage.error) return json({ error: storage.error.message }, 500);
  const { error } = await auth.db.from("files").delete().eq("id", context.params.id);
  return error ? json({ error: error.message }, 500) : json({ ok: true });
};
