import type { MetadataRoute } from 'next';
import { locales, siteUrl } from '@/lib/i18n';
import { getStrapiBaseUrl, getStrapiRequestHeaders } from '@/lib/strapi';
export const revalidate = 3600;
const staticPaths = ['', '/about', '/services', '/experts', '/insights', '/insights/articles', '/insights/news', '/insights/podcasts', '/company-profile', '/contact', '/request-info', '/assessments', '/maturity'];
async function fetchSlugs(endpoint: string, locale: string): Promise<{ slug: string; updatedAt?: string }[]> {
  try {
    const params = new URLSearchParams({ locale, 'fields[0]': 'slug', 'fields[1]': 'updatedAt', 'pagination[pageSize]': '200' });
    const res = await fetch(`${getStrapiBaseUrl()}${endpoint}?${params.toString()}`, { headers: getStrapiRequestHeaders(), next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return (json?.data ?? []).filter((item: any) => item?.slug).map((item: any) => ({ slug: item.slug, updatedAt: item.updatedAt }));
  } catch { return []; }
}
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({ url: `${siteUrl}/${locale}${path}`, lastModified: now, changeFrequency: path === '' ? 'weekly' : 'monthly', priority: path === '' ? 1 : path === '/services' || path === '/about' ? 0.9 : 0.7 });
    }
    const [pages, services, articles, news, podcasts] = await Promise.all([
      fetchSlugs('/api/pages', locale), fetchSlugs('/api/services', locale), fetchSlugs('/api/articles', locale), fetchSlugs('/api/news-items', locale), fetchSlugs('/api/podcasts', locale),
    ]);
    for (const p of pages) if (!staticPaths.includes(`/${p.slug}`)) entries.push({ url: `${siteUrl}/${locale}/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : now, changeFrequency: 'monthly', priority: 0.7 });
    for (const s of services) entries.push({ url: `${siteUrl}/${locale}/services/${s.slug}`, lastModified: s.updatedAt ? new Date(s.updatedAt) : now, changeFrequency: 'monthly', priority: 0.9 });
    for (const a of articles) entries.push({ url: `${siteUrl}/${locale}/insights/articles/${a.slug}`, lastModified: a.updatedAt ? new Date(a.updatedAt) : now, changeFrequency: 'monthly', priority: 0.8 });
    for (const n of news) entries.push({ url: `${siteUrl}/${locale}/insights/news/${n.slug}`, lastModified: n.updatedAt ? new Date(n.updatedAt) : now, changeFrequency: 'monthly', priority: 0.6 });
    for (const p of podcasts) entries.push({ url: `${siteUrl}/${locale}/insights/podcasts/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : now, changeFrequency: 'monthly', priority: 0.6 });
  }
  return entries;
}
