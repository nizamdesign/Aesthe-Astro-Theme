# Content management (Strapi)

All CMS content lives in Strapi (`strapi/`). There is no Markdown content in the theme.

| Strapi type | Theme collection | Pages |
| --- | --- | --- |
| Project | `projects` | Home slider (first three), `/project` (all), `/projects/[slug]` |
| Service | `services` | `/services` (all, newest first), `/service/[slug]` |
| Blog | `blogs` | Home (three newest), `/blog` (all), `/blog-categories/[slug]`, `/blogs/[slug]` |
| Blog Category | `blogCategories` | Category filter on `/blog` and the category pages, card chips |

Everything else (home hero, about, gallery, testimonials, the home "Our services" titles, contact details) is static markup in the section components, as in the original template.

## Editing

1. Strapi admin → Content Manager → pick the type → edit → **Publish**. Drafts never reach the site.
2. Rebuild the site (locally restart `npm run dev` or run `npm run build`; in production a Strapi webhook triggers the host build).

Field guide:

- **Project:** `title`, `slug`, `summary` (slider and card headline), `image`, `date` (project page), `order` (ascending), `details` (rich text).
- **Service:** `title`, `slug`, `summary`, `image` (card and hero), `details` (rich text). Newest first.
- **Blog:** `title`, `slug`, `category` (relation), `image` (card), `detailsImage` (post hero), `readingTime` ("07 MIN"), `date`, `content` (rich text). Newest first by `date`.
- **Blog Category:** `name`, `slug`. Newest first.

Rich text is Markdown; HTML is allowed (the demo content is HTML). Headings, paragraphs and full-width images are styled by the theme.

## Adding a field

1. Edit `strapi/src/api/<type>/content-types/<type>/schema.json` (or use the Content-Type Builder in development) and restart Strapi.
2. Populate it in `src/lib/strapi-queries.mjs` if it is media or a relation, map it in the loader in `src/content.config.ts` and add it to the collection `schema`.
3. Render it in the relevant component.

## Demo content and MCP

`cd strapi && npm run seed` restores the demo content through the Strapi MCP server. AI clients can manage entries through the same server (`/mcp`, Admin token). `npm run export:demo` (theme folder) copies the published content into the bundled demo data. See `strapi/README.md`.
