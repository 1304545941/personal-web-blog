import { z } from "zod";

export const blogSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),
  summary: z.string().trim().min(2).max(500),
  content: z.string().min(1).max(100000),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  cover_image: z.string().url().nullable().optional(),
  visible: z.boolean().default(false),
});

export const fileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).nullable().optional(),
  category: z.string().trim().min(1).max(80),
  visible: z.boolean(),
});

export const settingsSchema = z.object({
  site_title: z.string().trim().min(1).max(100),
  bio: z.string().trim().min(1).max(1000),
  social_links: z.record(z.string().url()).default({}),
  theme: z.record(z.string()).default({}),
});
