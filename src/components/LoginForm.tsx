import { createClient } from "@supabase/supabase-js";
import { ArrowRight, LockKeyhole } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";

export default function LoginForm({ url, anonKey }: { url: string; anonKey: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const configured = Boolean(url && anonKey);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!configured) { setStatus("请先在 .env 中配置 Supabase。"); return; }
    setStatus("正在验证身份…");
    const supabase = createClient(url, anonKey);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setStatus(error.message); return; }
    window.location.href = "/admin";
  }

  return <form onSubmit={submit} className="glass w-full max-w-md rounded-[2rem] p-7 md:p-9">
    <div className="mb-8 grid size-12 place-items-center rounded-full bg-[#ff785a] text-black"><LockKeyhole size={20} /></div>
    <p className="eyebrow">Administrator access</p>
    <h1 className="display mt-3 text-5xl">欢迎回来</h1>
    <p className="muted mt-4 text-sm leading-6">使用管理员账户登录，管理文章、文件和站点设置。</p>
    <div className="mt-8 grid gap-4">
      <div className="field"><label htmlFor="email">邮箱</label><input className="input" id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="field"><label htmlFor="password">密码</label><input className="input" id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      <button className="button primary mt-2" type="submit">进入管理后台 <ArrowRight size={16} /></button>
      <p className="status" aria-live="polite">{status}</p>
    </div>
  </form>;
}
