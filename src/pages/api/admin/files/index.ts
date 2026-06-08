import type { APIRoute } from "astro";
import { requireAdmin, json } from "@/lib/auth";

const MAX_FILE_BYTES = 25 * 1024 * 1024;

export const GET: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const { data, error } = await auth.db.from("files").select("*").order("created_at", { ascending: false });
  return error ? json({ error: error.message }, 500) : json(data);
};

export const POST: APIRoute = async (context) => {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const form = await context.request.formData();
  const file = form.get("file");
  const name = String(form.get("name") ?? "").trim();
  const category = String(form.get("category") ?? "").trim();
  const description = String(form.get("description") ?? "").trim() || null;
  const visible = form.get("visible") === "on";
  if (!(file instanceof File) || !name || !category) return json({ error: "请选择文件并填写名称与分类。" }, 400);
  if (file.size > MAX_FILE_BYTES) return json({ error: "文件不能超过 25 MB。" }, 400);

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-160) || "file";
  const storagePath = `files/${crypto.randomUUID()}/${safeName}`;
  const upload = await auth.db.storage.from("site-files").upload(storagePath, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (upload.error) return json({ error: upload.error.message }, 500);

  const { data, error } = await auth.db.from("files").insert({
    name, description, category, visible, storage_path: storagePath, mime_type: file.type || null, size_bytes: file.size,
  }).select().single();
  if (error) {
    await auth.db.storage.from("site-files").remove([storagePath]);
    return json({ error: error.message }, 500);
  }
  return json(data, 201);
};
