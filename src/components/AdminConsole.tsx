import { createClient } from "@supabase/supabase-js";
import { FileUp, LayoutDashboard, LogOut, NotebookPen, Plus, Settings, Trash2 } from "lucide-react";
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from "react";
import { useEffect, useMemo, useState } from "react";
import type { Blog, SiteFile, SiteSettings } from "@/lib/types";

type Tab = "overview" | "blogs" | "files" | "settings";
const blankBlog = { title: "", slug: "", summary: "", content: "", tags: "", cover_image: "", visible: false };

export default function AdminConsole({ url, anonKey }: { url: string; anonKey: string }) {
  const supabase = useMemo(() => createClient(url, anonKey), [url, anonKey]);
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [files, setFiles] = useState<SiteFile[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(blankBlog);
  const [status, setStatus] = useState("正在验证管理员身份…");

  async function api(path: string, init: RequestInit = {}) {
    const response = await fetch(path, { ...init, headers: { authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "请求失败");
    return data;
  }

  async function refresh(activeToken = token) {
    if (!activeToken) return;
    setStatus("正在同步内容…");
    const headers = { authorization: `Bearer ${activeToken}` };
    try {
      const [blogData, fileData, settingData] = await Promise.all([
        fetch("/api/admin/blogs", { headers }).then(read),
        fetch("/api/admin/files", { headers }).then(read),
        fetch("/api/admin/settings", { headers }).then(read),
      ]);
      setBlogs(blogData); setFiles(fileData); setSettings(settingData); setStatus("");
    } catch (error) { setStatus(error instanceof Error ? error.message : "无法加载管理数据"); }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const accessToken = data.session?.access_token;
      if (!accessToken) { window.location.href = "/login"; return; }
      setToken(accessToken); refresh(accessToken);
    });
  }, []);

  function beginEdit(blog?: Blog) {
    if (!blog) { setEditing("new"); setForm(blankBlog); return; }
    setEditing(blog.id);
    setForm({ title: blog.title, slug: blog.slug, summary: blog.summary, content: blog.content, tags: blog.tags.join(", "), cover_image: blog.cover_image ?? "", visible: blog.visible });
  }

  async function saveBlog(event: FormEvent) {
    event.preventDefault();
    const body = { ...form, tags: form.tags.split(",").map((v) => v.trim()).filter(Boolean), cover_image: form.cover_image || null };
    try {
      await api(editing === "new" ? "/api/admin/blogs" : `/api/admin/blogs/${editing}`, { method: editing === "new" ? "POST" : "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      setEditing(null); setStatus("文章已保存。"); await refresh();
    } catch (error) { setStatus(message(error)); }
  }

  async function mutate(path: string, init: RequestInit, success: string) {
    try { await api(path, init); setStatus(success); await refresh(); } catch (error) { setStatus(message(error)); }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try { await api("/api/admin/files", { method: "POST", body: data }); event.currentTarget.reset(); setStatus("文件已上传。"); await refresh(); } catch (error) { setStatus(message(error)); }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await mutate("/api/admin/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ site_title: data.get("site_title"), bio: data.get("bio"), social_links: {}, theme: {} }) }, "设置已保存。");
  }

  async function signOut() { await supabase.auth.signOut(); window.location.href = "/"; }

  return <div className="shell py-6">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow">Admin workspace</p><h1 className="display mt-2 text-4xl">内容管理</h1></div>
      <button className="button" onClick={signOut}><LogOut size={15} /> 退出登录</button>
    </div>
    <div className="grid gap-5 lg:grid-cols-[13rem_1fr]">
      <aside className="glass flex gap-2 overflow-auto rounded-2xl p-2 lg:block lg:h-fit">
        {([
          ["overview", "概览", LayoutDashboard], ["blogs", "博客", NotebookPen], ["files", "文件", FileUp], ["settings", "设置", Settings],
        ] as const).map(([key, label, Icon]) => <button key={key} onClick={() => setTab(key)} className={`flex min-w-fit items-center gap-2 rounded-xl px-3 py-3 text-sm lg:mb-1 lg:w-full ${tab === key ? "bg-[#ff785a] font-bold text-black" : "muted hover:bg-white/5 hover:text-white"}`}><Icon size={16} />{label}</button>)}
      </aside>
      <section>
        <p className="status mb-4" aria-live="polite">{status}</p>
        {tab === "overview" && <div className="grid gap-4 sm:grid-cols-3">
          <Metric value={blogs.length} label="全部文章" /><Metric value={blogs.filter((b) => b.visible).length} label="公开文章" /><Metric value={files.length} label="托管文件" />
          <div className="card p-6 sm:col-span-3"><p className="eyebrow">Quick start</p><h2 className="display mt-3 text-3xl">今天想分享什么？</h2><div className="mt-5 flex flex-wrap gap-2"><button className="button primary" onClick={() => { setTab("blogs"); beginEdit(); }}><Plus size={16} /> 新建文章</button><button className="button" onClick={() => setTab("files")}><FileUp size={16} /> 上传文件</button></div></div>
        </div>}
        {tab === "blogs" && <div>
          <div className="mb-4 flex justify-end"><button className="button primary" onClick={() => beginEdit()}><Plus size={16} /> 新建文章</button></div>
          {editing && <BlogForm form={form} setForm={setForm} save={saveBlog} cancel={() => setEditing(null)} />}
          <div className="grid gap-3">{blogs.map((blog) => <article className="card flex flex-wrap items-center justify-between gap-4 p-5" key={blog.id}><div><div className="flex gap-2"><span className="tag">{blog.visible ? "公开" : "隐藏"}</span>{blog.tags.slice(0,2).map((t) => <span className="tag" key={t}>{t}</span>)}</div><h3 className="mt-3 font-bold">{blog.title}</h3><p className="muted mt-1 text-sm">/{blog.slug}</p></div><div className="flex gap-2"><button className="button" onClick={() => beginEdit(blog)}>编辑</button><button className="button" onClick={() => mutate(`/api/admin/blogs/${blog.id}`, { method:"DELETE" }, "文章已删除。")} aria-label={`删除 ${blog.title}`}><Trash2 size={15}/></button></div></article>)}</div>
        </div>}
        {tab === "files" && <div className="grid gap-5">
          <form className="card grid gap-4 p-5 md:grid-cols-2" onSubmit={upload}><div className="field md:col-span-2"><label>选择文件</label><input className="input" name="file" type="file" required /></div><div className="field"><label>显示名称</label><input className="input" name="name" required /></div><div className="field"><label>分类</label><input className="input" name="category" required /></div><div className="field md:col-span-2"><label>描述</label><input className="input" name="description" /></div><label className="flex items-center gap-2 text-sm"><input name="visible" type="checkbox" /> 上传后公开</label><div className="text-right"><button className="button primary" type="submit">安全上传</button></div></form>
          {files.map((file) => <article className="card flex flex-wrap items-center justify-between gap-4 p-5" key={file.id}><div><span className="tag">{file.visible ? "公开" : "隐藏"}</span><h3 className="mt-3 font-bold">{file.name}</h3><p className="muted mt-1 text-sm">{file.category}</p></div><div className="flex gap-2"><button className="button" onClick={() => mutate(`/api/admin/files/${file.id}`, { method:"PATCH", headers:{"content-type":"application/json"}, body:JSON.stringify({ name:file.name, description:file.description, category:file.category, visible:!file.visible }) }, file.visible ? "文件已隐藏。" : "文件已公开。")}>{file.visible ? "隐藏" : "公开"}</button><button className="button" onClick={() => mutate(`/api/admin/files/${file.id}`, { method:"DELETE" }, "文件已删除。")}><Trash2 size={15}/></button></div></article>)}
        </div>}
        {tab === "settings" && settings && <form className="card grid gap-5 p-6" onSubmit={saveSettings}><div className="field"><label>站点标题</label><input className="input" name="site_title" defaultValue={settings.site_title} required /></div><div className="field"><label>个人简介</label><textarea className="input min-h-36" name="bio" defaultValue={settings.bio} required /></div><div><button className="button primary" type="submit">保存设置</button></div></form>}
      </section>
    </div>
  </div>;
}

function Metric({ value, label }: { value: number; label: string }) {
  return <div className="card p-5"><strong className="display text-5xl text-[#ff785a]">{value}</strong><p className="muted mt-2 text-sm">{label}</p></div>;
}

function BlogForm({ form, setForm, save, cancel }: { form: typeof blankBlog; setForm: Dispatch<SetStateAction<typeof blankBlog>>; save: (e: FormEvent) => void; cancel: () => void }) {
  const field = (key: keyof typeof blankBlog) => ({ value: String(form[key]), onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }) });
  return <form onSubmit={save} className="card mb-5 grid gap-4 p-5 md:grid-cols-2">
    <div className="field"><label>标题</label><input className="input" required {...field("title")} /></div>
    <div className="field"><label>Slug</label><input className="input" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" {...field("slug")} /></div>
    <div className="field md:col-span-2"><label>摘要</label><textarea className="input" required {...field("summary")} /></div>
    <div className="field md:col-span-2"><label>Markdown 正文</label><textarea className="input min-h-72 font-mono text-sm" required {...field("content")} /></div>
    <div className="field"><label>标签（逗号分隔）</label><input className="input" {...field("tags")} /></div>
    <div className="field"><label>封面图 URL（可选）</label><input className="input" {...field("cover_image")} /></div>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible:e.target.checked })} /> 立即公开</label>
    <div className="flex justify-end gap-2"><button className="button" type="button" onClick={cancel}>取消</button><button className="button primary" type="submit">保存文章</button></div>
  </form>;
}

async function read(response: Response) { const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "请求失败"); return data; }
function message(error: unknown) { return error instanceof Error ? error.message : "操作失败"; }
