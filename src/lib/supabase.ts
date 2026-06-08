import { createClient } from "@supabase/supabase-js";
import { demoBlogs, demoFiles, demoSettings } from "./demo";
import type { Blog, PublicSiteFile, SiteSettings } from "./types";

const url = import.meta.env.PUBLIC_SUPABASE_URL;
const anon = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
const service = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;

export const isConfigured = Boolean(url && anon && service);
export const browserConfig = { url: url ?? "", anonKey: anon ?? "" };

export function publicClient() {
  if (!url || !anon) throw new Error("Supabase public environment variables are missing.");
  return createClient(url, anon, { auth: { persistSession: false } });
}

export function serviceClient() {
  if (!url || !service) throw new Error("Supabase server environment variables are missing.");
  return createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getPublicBlogs(): Promise<Blog[]> {
  if (!isConfigured) return demoBlogs;
  const { data, error } = await publicClient().from("blogs").select("*").eq("visible", true).order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getPublicBlog(slug: string): Promise<Blog | null> {
  if (!isConfigured) return demoBlogs.find((post) => post.slug === slug) ?? null;
  const { data, error } = await publicClient().from("blogs").select("*").eq("slug", slug).eq("visible", true).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getPublicFiles(): Promise<PublicSiteFile[]> {
  if (!isConfigured) return demoFiles.map(({ storage_path: _privatePath, ...file }) => file);
  const { data, error } = await publicClient().from("files").select("id,name,description,category,mime_type,size_bytes,visible,created_at").eq("visible", true).order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSettings(): Promise<SiteSettings> {
  if (!isConfigured) return demoSettings;
  const { data, error } = await publicClient().from("settings").select("*").eq("key", "site").maybeSingle();
  if (error) throw error;
  return data ?? demoSettings;
}
