import { apiGateway } from './apiGateway';

export type WidgetNewsType = 'feature' | 'update' | 'maintenance';
export type PublicNewsCategory = 'update' | 'maintenance' | 'event' | 'announcement' | 'hotfix' | 'community' | 'devlog';
export type PublicNewsPriority = 'normal' | 'important' | 'critical';

export interface WidgetNewsItem {
  id: string;
  title: string;
  content: string;
  type: WidgetNewsType;
  date: string;
  isNew: boolean;
  author: string;
  views?: number;
}

export interface PublicNewsArticle {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: PublicNewsCategory;
  priority: PublicNewsPriority;
  author: string;
  publishedAt: string;
  isPinned: boolean;
  views: number;
  tags: string[];
}

const fallbackPublicNews: PublicNewsArticle[] = [
  {
    id: 'fallback-public-1',
    title: 'Flight Manager: PRO v0.1 Alpha - Early Access Launch',
    content: 'We are excited to announce the launch of Flight Manager: PRO v0.1 Alpha with new aircraft, route tools and quality-of-life improvements.',
    excerpt: 'Major update with new aircraft, route tools and enhanced systems.',
    category: 'update',
    priority: 'important',
    author: 'Admin',
    publishedAt: '2026-02-28T14:00:00Z',
    isPinned: true,
    views: 3847,
    tags: ['v0.1-alpha', 'aircraft', 'routes'],
  },
  {
    id: 'fallback-public-2',
    title: 'Scheduled Maintenance Complete',
    content: 'Scheduled maintenance has been completed successfully and all systems are operational.',
    excerpt: 'Maintenance completed. All systems operational.',
    category: 'maintenance',
    priority: 'normal',
    author: 'Admin',
    publishedAt: '2026-02-18T06:00:00Z',
    isPinned: false,
    views: 1890,
    tags: ['maintenance'],
  },
];

function mapCategoryToWidgetType(category: string): WidgetNewsType {
  const normalized = category.toLowerCase();
  if (normalized === 'maintenance' || normalized === 'hotfix') return 'maintenance';
  if (normalized === 'update' || normalized === 'devlog') return 'update';
  return 'feature';
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function isRecentlyPublished(dateStr: string): boolean {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return false;
  return (Date.now() - date.getTime()) <= 1000 * 60 * 60 * 24 * 3;
}

function normalizeWidgetNewsItem(raw: unknown): (WidgetNewsItem & { sortTs: number; isPinned: boolean }) | null {
  if (!raw || typeof raw !== 'object') return null;
  const article = raw as Record<string, unknown>;

  const status = String(article.status ?? 'published').toLowerCase();
  const publishToWebsite = article.publishToWebsite === undefined ? true : Boolean(article.publishToWebsite);
  if (status !== 'published' || !publishToWebsite) return null;

  const title = String(article.title ?? '').trim();
  const content = String(article.content ?? '').trim();
  if (!title || !content) return null;

  const publishedAt = String(article.publishedAt ?? article.updatedAt ?? article.createdAt ?? new Date().toISOString());
  const date = formatDate(publishedAt);
  const sortTs = Number.isNaN(new Date(publishedAt).getTime()) ? 0 : new Date(publishedAt).getTime();

  return {
    id: String(article.id ?? `news-${sortTs}`),
    title,
    content,
    type: mapCategoryToWidgetType(String(article.category ?? 'announcement')),
    date,
    isNew: isRecentlyPublished(publishedAt),
    author: String(article.author ?? 'Admin'),
    views: Number.isFinite(Number(article.views)) ? Number(article.views) : 0,
    sortTs,
    isPinned: Boolean(article.isPinned),
  };
}

function normalizePublicNewsArticle(raw: unknown): (PublicNewsArticle & { sortTs: number }) | null {
  if (!raw || typeof raw !== 'object') return null;
  const article = raw as Record<string, unknown>;

  const status = String(article.status ?? 'published').toLowerCase();
  const publishToWebsite = article.publishToWebsite === undefined ? true : Boolean(article.publishToWebsite);
  if (status !== 'published' || !publishToWebsite) return null;

  const title = String(article.title ?? '').trim();
  const content = String(article.content ?? '').trim();
  if (!title || !content) return null;

  const categoryCandidate = String(article.category ?? 'announcement') as PublicNewsCategory;
  const category: PublicNewsCategory = [
    'update',
    'maintenance',
    'event',
    'announcement',
    'hotfix',
    'community',
    'devlog',
  ].includes(categoryCandidate)
    ? categoryCandidate
    : 'announcement';

  const priorityCandidate = String(article.priority ?? 'normal') as PublicNewsPriority;
  const priority: PublicNewsPriority = ['normal', 'important', 'critical'].includes(priorityCandidate)
    ? priorityCandidate
    : 'normal';

  const publishedAt = String(article.publishedAt ?? article.updatedAt ?? article.createdAt ?? new Date().toISOString());
  const sortTs = Number.isNaN(new Date(publishedAt).getTime()) ? 0 : new Date(publishedAt).getTime();
  const tags = Array.isArray(article.tags)
    ? article.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : [];

  const excerpt = String(article.excerpt ?? '').trim() || `${content.slice(0, 120)}...`;

  return {
    id: String(article.id ?? `public-news-${sortTs}`),
    title,
    content,
    excerpt,
    category,
    priority,
    author: String(article.author ?? 'Admin'),
    publishedAt,
    isPinned: Boolean(article.isPinned),
    views: Number.isFinite(Number(article.views)) ? Number(article.views) : 0,
    tags,
    sortTs,
  };
}

export async function fetchWidgetNews(): Promise<WidgetNewsItem[]> {
  try {
    const response = await apiGateway<{ ok?: boolean; articles?: unknown[] }>('news.content.get');
    if (!Array.isArray(response?.articles)) return [];

    const normalized = response.articles
      .map((item) => normalizeWidgetNewsItem(item))
      .filter((item): item is WidgetNewsItem & { sortTs: number; isPinned: boolean } => item !== null)
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.sortTs - a.sortTs;
      })
      .map(({ sortTs, isPinned, ...item }) => item);

    return normalized;
  } catch {
    return [];
  }
}

export async function fetchPublicNews(): Promise<PublicNewsArticle[]> {
  try {
    const response = await apiGateway<{ ok?: boolean; articles?: unknown[] }>('news.content.get');
    if (!Array.isArray(response?.articles)) return fallbackPublicNews;

    const normalized = response.articles
      .map((item) => normalizePublicNewsArticle(item))
      .filter((item): item is PublicNewsArticle & { sortTs: number } => item !== null)
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.sortTs - a.sortTs;
      })
      .map(({ sortTs, ...item }) => item);

    return normalized.length > 0 ? normalized : fallbackPublicNews;
  } catch {
    return fallbackPublicNews;
  }
}
