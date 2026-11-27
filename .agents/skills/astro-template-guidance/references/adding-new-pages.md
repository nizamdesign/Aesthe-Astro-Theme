# Adding pages and sections

## New static page

1. Create `src/pages/<name>.astro`:

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import Navbar from '@/components/global/Navbar.astro';
import Footer from '@/components/global/Footer.astro';
import CtaSection from '@/components/sections/shared/CtaSection.astro';
import config from '@/config/config.json';
import { pageTitle } from '@/lib/utils';
---

<BaseLayout pageId="67da7f2cee632f19e812c86b" title={pageTitle('My page', config.site.title)} description="Page description">
  <Navbar />
  <main class="main">
    <CtaSection />
  </main>
  <Footer />
</BaseLayout>
```

2. `pageId`: reuse the id of the existing page whose sections (and animations) you copied. Animations are tied to the page id plus each element's `data-w-id`. With an unknown id the page renders, but its scroll and load animations won't run, and elements with an inline `opacity:0` start state stay hidden: reuse a matching page id or remove those inline start styles. Navbar and footer animations work on every page.
3. Add the link to `src/config/menu.json` if it belongs in the menu.

Page ids: home `67d9a626f1c53d3cf51396af`, about `67da7f2cee632f19e812c86b`, services `67de6f31c01feb0fa8801e89`, service details `67de6587686d118721f3e9f6`, project `67da7f4912b65ffecb250a4c`, project details `67da8cc1380461721a6bb23f`, blog `67da7f541e0179c994a3a3b9`, blog details `67da62225862a2ff97241209`, blog category `67da622b27d1fcaa998ce712`, contact `67da7f7eb16ae58b168aeb60`, style guide `67d9094b6bc2218dc183421b`, licenses `67da7f63f8557f2a65182cfb`, changelog `67da7f6e606a9f01bf7315b3`, 404 `67db0403131ca0b295170e05`, 401 `67db03f1706632a9c11c9a02`.

## New section

Create `src/components/sections/<page>/<Name>.astro` and paste the section markup. Reuse classes from `src/styles/aesthe.css` so it matches the design system. Use `/images/...` and `/videos/...` paths for assets in `public/`. Write `{` and `}` in text as `&#123;` / `&#125;` (Astro reads braces as expressions).

## New CMS-driven page type

1. Add a content type in Strapi (`strapi/src/api/<name>/...`), see `content-management.md`.
2. Add its query to `COLLECTION_QUERIES` in `src/lib/strapi-queries.mjs` (and the id to `strapi-queries.d.mts`), and a collection in `src/content.config.ts` with a loader calling `fetchCollection('<plural-api-id>')` that maps media with `toMedia()`.
3. Add an accessor in `src/lib/cms.ts`.
4. Create `src/pages/<route>/[slug].astro` with `getStaticPaths()` returning one path per entry (see `src/pages/projects/[slug].astro`).
5. Run `npm run export:demo` so the bundled demo content includes it.
