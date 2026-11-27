# Project architecture

Aesthe is a static Astro site. The interaction runtime (`public/js/interactions.js` + jQuery) drives the animations, the full-screen menu and its dropdown, the project and testimonial sliders, the sticky gallery, the background video and form states.

## Data flow

```
Strapi (REST /api/*)  or  src/data/demo-content.json (when STRAPI_URL is unset)
  └─ src/lib/strapi.ts          fetchCollection(), toMedia(): queries from strapi-queries.mjs, pagination, auth, media URLs
      └─ src/content.config.ts  collections: projects, services, blogs, blogCategories (loaded at build / dev start)
          └─ src/lib/cms.ts      getProjects(), getServices(), getBlogs(), getBlogCategories(): order, date labels, rich text → HTML
              └─ section components and [slug] pages
```

- Build output is fully static. Content changes need a rebuild (Strapi webhook → host build hook).
- `STRAPI_URL` unset → bundled demo content (`npm run export:demo` refreshes it). Set but unreachable or unauthorised → the build fails on purpose.
- Order comes from Strapi (`sort` in `strapi-queries.mjs`) and is kept in each entry's `position`.

## Folders

| Path | Purpose |
| --- | --- |
| `src/pages/` | Routes. `projects/[slug]`, `service/[slug]`, `blogs/[slug]`, `blog-categories/[slug]` use `getStaticPaths()`; `utility/*` are the style guide, licenses and changelog; `robots.txt.ts` |
| `src/layouts/BaseLayout.astro` | `<html data-page-id>`, head, SEO, CSS, runtime scripts, demo form handler |
| `src/components/global/` | Navbar, Footer, SeoMeta |
| `src/components/sections/<page>/` | One component per original page section |
| `src/components/cms/` | BlogCard, ProjectSlideItem |
| `src/config/*.json` | Site settings, menus, social links |
| `src/data/` | `demo-content.json`, `interaction-styles.json` (home page animation start states) |
| `src/styles/` | `normalize.css`, `framework.css`, `aesthe.css` |
| `public/images`, `public/videos`, `public/fonts`, `public/uploads`, `public/js` | Theme assets, demo content media, runtime scripts |
| `strapi/` | Strapi 5 backend |

## Interaction runtime contract

- `BaseLayout` sets `data-page-id` per page. `interactions.js` looks up each page's animations by this id.
- Elements with `data-w-id` are interaction targets. Inline `style="opacity:0; transform…"` on them are the animation start states.
- The home page passes `interactionStyles` (breakpoint-specific start states) to `BaseLayout`.
- `id="w-node-…"` attributes place elements in CSS grids (`aesthe.css`); keep them.
- `w--current` / `aria-current` are computed with `isCurrentPath()` in `src/lib/utils.ts`.
- `compressHTML` is off in `astro.config.mjs`: inline elements depend on the original whitespace.
