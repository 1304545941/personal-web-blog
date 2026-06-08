# Northstar Notes

个人博客与私有文件托管网站，使用 Astro、React、Tailwind CSS 和 Supabase 构建。

## 本地启动

1. 安装依赖：`npm install`
2. 复制 `.env.example` 为 `.env` 并填写 Supabase 配置
3. 在 Supabase SQL Editor 执行 `supabase/migrations/202606080001_initial_schema.sql`
4. 在 Supabase Auth 中创建管理员账户，并把邮箱加入 `ADMIN_EMAILS`
5. 启动：`npm run dev`

未配置 Supabase 时，公开页面会展示演示内容；登录、上传和管理 API 需要真实配置。

## 安全设计

- 公开查询只能读取 `visible=true` 的内容。
- 管理 API 同时验证 Supabase 会话和服务端 `ADMIN_EMAILS` 白名单。
- `site-files` 是私有存储桶，不生成永久公开 URL。
- 下载必须通过服务端签名链接，默认有效期 600 秒。
- `SUPABASE_SERVICE_ROLE_KEY` 仅供服务端使用，禁止使用 `PUBLIC_` 前缀。

## 验证

```powershell
npm run check
npm run build
npm run build:pages
```

## 部署

- GitHub Pages：`.github/workflows/deploy-pages.yml` 构建只读公开快照。
- Netlify：`netlify.toml` 使用 `@astrojs/netlify` 部署 SSR、管理后台和 API。
- 动态版需要在 Netlify 配置 `.env.example` 中列出的环境变量；未配置时公开页面展示演示内容。
