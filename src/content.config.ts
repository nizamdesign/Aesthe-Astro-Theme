import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { fetchCollection, strapiUrl, toMedia } from '@/lib/strapi';

/*
 * CMS collections, loaded from Strapi at build time (and on dev server start).
 *
 *   projects        ← api::project.project
 *   services        ← api::service.service
 *   blogs           ← api::blog.blog            (category → blog-categories)
 *   blogCategories  ← api::blog-category.blog-category
 *
 * Set STRAPI_URL (and STRAPI_TOKEN) in .env. Without STRAPI_URL the bundled
 * demo content is used (src/data/demo-content.json, see `npm run export:demo`).
 * Each loader keeps the API order (see src/lib/strapi-queries.mjs) in `position`.
 */

const media = z
  .object({
    url: z.string(),
    alt: z.string(),
    width: z.number().optional(),
    height: z.number().optional(),
    srcset: z.string().optional(),
  })
  .nullable();

let warned = false;
function warnIfUnconfigured() {
  if (!strapiUrl() && !warned) {
    warned = true;
    console.info('[strapi] STRAPI_URL is not set: using the bundled demo content. Copy .env.example to .env to connect Strapi.');
  }
}

type Row = Record<string, any>;

const projects = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Row>('projects');
    return rows.map((p, position) => ({
      id: p.slug,
      position,
      slug: p.slug,
      title: p.title,
      summary: p.summary ?? '',
      image: toMedia(p.image),
      date: p.date ?? null,
      details: p.details ?? '',
    }));
  },
  schema: z.object({
    position: z.number(),
    slug: z.string(),
    title: z.string(),
    summary: z.string(),
    image: media,
    date: z.coerce.date().nullable(),
    details: z.string(),
  }),
});

const services = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Row>('services');
    return rows.map((s, position) => ({
      id: s.slug,
      position,
      slug: s.slug,
      title: s.title,
      summary: s.summary ?? '',
      image: toMedia(s.image),
      details: s.details ?? '',
    }));
  },
  schema: z.object({
    position: z.number(),
    slug: z.string(),
    title: z.string(),
    summary: z.string(),
    image: media,
    details: z.string(),
  }),
});

const blogCategories = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Row>('blog-categories');
    return rows.map((c, position) => ({ id: c.slug, position, slug: c.slug, name: c.name }));
  },
  schema: z.object({
    position: z.number(),
    slug: z.string(),
    name: z.string(),
  }),
});

const blogs = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Row>('blogs');
    return rows.map((b, position) => ({
      id: b.slug,
      position,
      slug: b.slug,
      title: b.title,
      category: b.category ? { slug: b.category.slug, name: b.category.name } : null,
      image: toMedia(b.image),
      detailsImage: toMedia(b.detailsImage),
      readingTime: b.readingTime ?? '',
      date: b.date ?? null,
      content: b.content ?? '',
    }));
  },
  schema: z.object({
    position: z.number(),
    slug: z.string(),
    title: z.string(),
    category: z.object({ slug: z.string(), name: z.string() }).nullable(),
    image: media,
    detailsImage: media,
    readingTime: z.string(),
    date: z.coerce.date().nullable(),
    content: z.string(),
  }),
});

export const collections = { projects, services, blogs, blogCategories };
