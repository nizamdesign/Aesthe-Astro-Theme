# Components

## Global (`src/components/global/`)

| Component | Props | Notes |
| --- | --- | --- |
| `Navbar` | – | Full-screen menu. Links from `menu.json`. `/projects/:first`, `/blogs/:first` and `/service/:first` resolve to the first entry of each collection. Links to the current page get `w--current`. |
| `Footer` | – | Brand name, contact details and credits from `config.json`, social links from `social.json`, bottom links from `menu.json`. |
| `SeoMeta` | `title`, `description`, `image`, `type`, `noindex` | Rendered by `BaseLayout`; pass these props to `BaseLayout`. |

## Layout

`BaseLayout` props: `pageId` (required), `interactionStyles?`, plus all `SeoMeta` props. Slots: default, `head`, `scripts`. Pages put `<Navbar />`, `<main class="main">…</main>` and `<Footer />` inside it (404 and 401 have no navbar or footer).

## Sections (`src/components/sections/<page>/`)

One file per section of each page, e.g. `home/HeroSection.astro`, `about/OurGoalsSection.astro`. `shared/TestimonialSection` and `shared/CtaSection` are used on the home and about pages. The markup is the original template's: keep its classes, `id="w-node-…"` attributes (grid placement) and `data-w-id`s (animations).

## CMS sections and components

| File | Data |
| --- | --- |
| `sections/home/ProjectsSection.astro` | First three projects, one per slide (`cms/ProjectSlideItem.astro`) |
| `sections/home/BlogSection.astro` | Three newest posts |
| `sections/projects/ProjectListSection.astro` | All projects |
| `sections/services/ServiceListSection.astro` | All services |
| `sections/blog/BlogListSection.astro` | Category filter + cards; props `blogs`, `variant` (`blog` or `category`) |
| `sections/*-details/*DetailsSection.astro` | Detail pages; props `project`, `service` or `blog` |
| `cms/BlogCard.astro` | One card; props `blog`, `variant` (`home`, `blog`, `category`). The three variants are the original's three card versions |

```astro
---
import BlogCard from '@/components/cms/BlogCard.astro';
import { getBlogs } from '@/lib/cms';
const blogs = (await getBlogs()).slice(0, 3);
---
<div role="list" class="blog-cards-block w-dyn-items">
  {blogs.map((blog) => <BlogCard blog={blog} variant="home" />)}
</div>
```

Empty lists render the template's "No items found." block.

## Images from Strapi

Media objects are `{ url, alt, width?, height?, srcset? }` (see `toMedia()` in `src/lib/strapi.ts`):

```astro
<img src={blog.image?.url} srcset={blog.image?.srcset} sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 940px" alt={blog.image?.alt} class="blog-card-image" loading="lazy">
```

Project images and detail-page heroes are CSS backgrounds: `style={`background-image:url("${project.image.url}")`}`.
