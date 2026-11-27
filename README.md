# Aesthe — Astro interior design theme

Aesthe is an interior design studio theme for Astro: elegant full-screen layouts, a project slider, a sticky horizontal gallery and smooth animations. Projects, services, blog posts and blog categories are managed in Strapi.

- 15 page types: home, about, services, projects, blog, contact, service, project and blog post pages, blog category pages, 404, password-protected, style guide, licenses, changelog
- Scroll, hover and load animations, full-screen menu, project and testimonial sliders, background hero video
- Strapi 5 CMS for projects, services, blog posts and blog categories, with demo content and an MCP-based seed
- Static output, sitemap, robots.txt, canonical URLs, Open Graph and Twitter tags
- Responsive: desktop, large screens (≥ 1280, 1440, 1920px), tablet (≤ 991px), mobile landscape (≤ 767px) and mobile portrait (≤ 479px)

## Requirements

- Node.js 22.23.4 or later (the Strapi backend supports Node.js 22–26)

## Quick start (demo content, no CMS)

```bash
npm install
npm run dev        # http://localhost:4325
```

Without `STRAPI_URL` the theme uses the bundled demo content (`src/data/demo-content.json` and `public/uploads/`), so it runs and builds without Strapi.

## With Strapi

```bash
# 1. CMS
cd strapi
npm install
cp .env.example .env          # set the secrets
npm run develop               # http://localhost:1365/admin, create the admin user
npm run seed                  # optional: load the demo content (see strapi/README.md)

# 2. Theme
cd ..
cp .env.example .env          # set STRAPI_URL and STRAPI_TOKEN (a read-only API token)
npm run dev
```

The theme reads Strapi when the dev server starts and at build time. Restart `npm run dev` to see CMS changes. In production, trigger a rebuild from a Strapi webhook.

If `STRAPI_URL` is set but Strapi can't be reached, or the token is wrong, the build fails on purpose instead of publishing empty pages.

## Scripts

| Script                | Purpose                                                    |
| --------------------- | ---------------------------------------------------------- |
| `npm run dev`         | Dev server                                                 |
| `npm run build`       | Static build to `dist/`                                    |
| `npm run preview`     | Serve `dist/`                                              |
| `npm run check`       | Type check (`astro check`)                                 |
| `npm run export:demo` | Refresh the bundled demo content from the Strapi in `.env` |

## Configuration

| File                     | What it sets                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `.env`                   | `STRAPI_URL`, `STRAPI_TOKEN`, optional `SITE_URL`                      |
| `src/config/config.json` | Site title, production URL, favicon, SEO defaults, contact details, footer credits |
| `src/config/menu.json`   | Full-screen menu links, the "pages" dropdown, footer links            |
| `src/config/social.json` | Footer social links                                                   |

Set `site.base_url` (or `SITE_URL`) to your production URL before deploying. Canonical URLs, Open Graph image URLs and the sitemap use it.

## Project structure

```
src/
  components/global/      Navbar, Footer, SeoMeta
  components/sections/    One component per page section, grouped by page
  components/cms/         BlogCard, ProjectSlideItem
  config/                 config.json, menu.json, social.json
  content.config.ts       CMS collections loaded from Strapi
  data/                   Bundled demo content and animation start styles
  layouts/BaseLayout.astro
  lib/                    Strapi client, CMS accessors, helpers
  pages/                  Routes, including projects/[slug], service/[slug], blogs/[slug], blog-categories/[slug]
  styles/                 normalize.css, framework.css, aesthe.css
public/
  images/ videos/ fonts/  Theme assets
  js/                     Interaction runtime and jQuery
  uploads/                Demo content media
strapi/                   Strapi 5 backend
.agents/skills/           Theme handbook for AI coding agents
```

## Forms

The contact form has no backend. Without an `action` it shows the template's success message on submit. To receive messages, give the form an `action` (Formspree, Netlify Forms, your own endpoint) in `src/components/sections/contact/ContactSection.astro`.

The password-protected page is a design page. A static site can't check passwords, so the form always shows the "Incorrect password" message.

## Deploying

`npm run build` produces a static site in `dist/` for any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, …). Set `STRAPI_URL`, `STRAPI_TOKEN` and `SITE_URL` as build environment variables, or leave `STRAPI_URL` unset to publish the demo content.

## Credits

Design by [Glimix Studio](https://glimix.studio). Images, fonts and icons: see `/utility/license`.
