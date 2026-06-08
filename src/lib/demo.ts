import type { Blog, SiteFile, SiteSettings } from "./types";

export const demoBlogs: Blog[] = [
  {
    id: "demo-1", title: "为缓慢而清晰的思考留出空间", slug: "space-for-clear-thinking",
    summary: "关于构建个人知识系统、减少噪音，以及让想法真正沉淀下来。",
    content: "## 从少量开始\n\n一个可靠的知识系统不需要复杂。它只需要让你愿意持续回来。\n\n- 记录真正重要的内容\n- 定期整理，而不是无限收集\n- 用输出检验理解\n\n这也是这个网站存在的原因：让想法有一个安静、可检索、可以分享的家。",
    tags: ["思考", "知识管理"], cover_image: null, visible: true,
    created_at: "2026-06-01T08:00:00Z", updated_at: "2026-06-01T08:00:00Z",
  },
  {
    id: "demo-2", title: "把个人网站做成长期作品", slug: "website-as-a-living-work",
    summary: "不追逐流量，把个人网站当成持续成长的数字花园。",
    content: "## 一个长期项目\n\n个人网站的价值不只在于展示结果，它也记录选择、变化和过程。",
    tags: ["网站", "创作"], cover_image: null, visible: true,
    created_at: "2026-05-18T08:00:00Z", updated_at: "2026-05-18T08:00:00Z",
  },
];

export const demoFiles: SiteFile[] = [
  { id: "demo-file-1", name: "个人知识库模板.pdf", description: "用于启动个人知识管理系统的轻量模板。", storage_path: "", category: "模板", visible: true, created_at: "2026-05-20T08:00:00Z" },
];

export const demoSettings: SiteSettings = {
  key: "site", site_title: "Northstar Notes",
  bio: "记录技术、设计与清晰思考。这里是我的长期数字工作台。",
  social_links: {}, theme: {},
};
