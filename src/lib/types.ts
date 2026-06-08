export interface Blog {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  tags: string[];
  cover_image: string | null;
  visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteFile {
  id: string;
  name: string;
  description: string | null;
  storage_path: string;
  category: string;
  mime_type?: string | null;
  size_bytes?: number | null;
  visible: boolean;
  created_at: string;
}

export type PublicSiteFile = Omit<SiteFile, "storage_path">;

export interface SiteSettings {
  key: string;
  site_title: string;
  bio: string;
  social_links: Record<string, string>;
  theme: Record<string, string>;
}
