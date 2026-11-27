import { getCollection, type CollectionEntry } from 'astro:content';
import { marked } from 'marked';
import { absoluteMediaUrl } from '@/lib/strapi';

export type ProjectEntry = CollectionEntry<'projects'>['data'] & { dateLabel: string; detailsHtml: string };
export type ServiceEntry = CollectionEntry<'services'>['data'] & { detailsHtml: string };
export type BlogEntry = CollectionEntry<'blogs'>['data'] & { dateLabel: string; monthLabel: string; contentHtml: string };
export type BlogCategoryEntry = CollectionEntry<'blogCategories'>['data'];

// "May 28, 2025" (cards, project page) and "May 2025" (blog post page), as in the original.
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const format = (f: Intl.DateTimeFormat, date: Date | null) => (date ? f.format(date) : '');

/** Rich text is Markdown (raw HTML is passed through, the demo content is HTML). Media paths point at Strapi. */
function renderRichText(source: string): string {
  const html = marked.parse(source, { async: false, gfm: true }) as string;
  return html.replace(/(src|href)="(\/uploads\/[^"]+)"/g, (_, attr, url) => `${attr}="${absoluteMediaUrl(url)}"`);
}

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;

/** Projects, by their "order" field. */
export async function getProjects(): Promise<ProjectEntry[]> {
  const entries = await getCollection('projects');
  return entries
    .map((e) => ({ ...e.data, dateLabel: format(dayFormat, e.data.date), detailsHtml: renderRichText(e.data.details) }))
    .sort(byPosition);
}

/** Services, newest first. */
export async function getServices(): Promise<ServiceEntry[]> {
  const entries = await getCollection('services');
  return entries.map((e) => ({ ...e.data, detailsHtml: renderRichText(e.data.details) })).sort(byPosition);
}

/** Blog posts, newest first (by date, then creation). */
export async function getBlogs(): Promise<BlogEntry[]> {
  const entries = await getCollection('blogs');
  return entries
    .map((e) => ({
      ...e.data,
      dateLabel: format(dayFormat, e.data.date),
      monthLabel: format(monthFormat, e.data.date),
      contentHtml: renderRichText(e.data.content),
    }))
    .sort(byPosition);
}

/** Blog categories, newest first (the order of the category filter). */
export async function getBlogCategories(): Promise<BlogCategoryEntry[]> {
  const entries = await getCollection('blogCategories');
  return entries.map((e) => e.data).sort(byPosition);
}

/** Resolve the menu placeholders "/projects/:first", "/blogs/:first" and "/service/:first" to the first entry. */
export async function resolveMenuUrl(url: string): Promise<string> {
  const m = url.match(/^\/(projects|blogs|service)\/:first$/);
  if (!m) return url;
  const list = m[1] === 'projects' ? await getProjects() : m[1] === 'blogs' ? await getBlogs() : await getServices();
  return list[0] ? `/${m[1]}/${list[0].slug}` : `/${m[1] === 'projects' ? 'project' : m[1] === 'blogs' ? 'blog' : 'services'}`;
}

/** Plain-text summary of rich text (first paragraph with text), for meta descriptions. */
export function excerpt(html: string, max = 160): string | undefined {
  const text = (html.match(/<p[^>]*>(.*?)<\/p>/gs) ?? [])
    .map((p) => p.replace(/<[^>]+>/g, '').replace(/[​-‍﻿]/g, '').replace(/\s+/g, ' ').trim())
    .find(Boolean);
  if (!text) return undefined;
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text;
}
