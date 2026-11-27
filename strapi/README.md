# Aesthe CMS (Strapi 5)

The Strapi backend for the Aesthe Astro theme. It holds the theme's two kinds of CMS content: the portfolio (projects and services) and the blog (posts and their categories).

Strapi 5.64, SQLite by default, Node.js 22–26.

## Quick start

```bash
npm install
cp .env.example .env        # replace every "tobemodified" secret
npm run develop             # admin panel: http://localhost:1365/admin
```

Create your admin user in the browser on first start (or `npx strapi admin:create-user`).

Port 1365 is set in `.env` (`PORT`). If you change it, change the theme's `STRAPI_URL` too.

## Content model

Four collection types. One relation: each blog post has one category. All use Draft & Publish: only published entries reach the site.

### Project (`api::project.project`)

| Field     | Type                       | Used for                                                |
| --------- | -------------------------- | ------------------------------------------------------- |
| `title`   | Text, required             | Project name (slider, cards, page heading)              |
| `slug`    | UID from `title`, required | `/projects/[slug]`                                      |
| `summary` | Text                       | Headline on the home slider and the `/project` cards     |
| `image`   | Media (image)              | Slider and card background, project page hero           |
| `date`    | Date                       | Shown on the project page ("May 28, 2025")              |
| `order`   | Integer                    | Sort order (ascending). The home slider shows the first three |
| `details` | Rich text (Markdown)       | Project page body                                       |

### Service (`api::service.service`)

| Field     | Type                       | Used for                                 |
| --------- | -------------------------- | ---------------------------------------- |
| `title`   | Text, required             | Card title and page heading              |
| `slug`    | UID from `title`, required | `/service/[slug]`                        |
| `summary` | Text                       | Card text on `/services`                 |
| `image`   | Media (image)              | Card image and service page hero         |
| `details` | Rich text (Markdown)       | Service page body                        |

Services are listed newest first (by creation date), as in the original template.

### Blog (`api::blog.blog`)

| Field          | Type                         | Used for                                          |
| -------------- | ---------------------------- | ------------------------------------------------- |
| `title`        | Text, required               | Card title and page heading                       |
| `slug`         | UID from `title`, required   | `/blogs/[slug]`                                   |
| `category`     | Relation, many-to-one → Blog Category | Card category chip and the category pages |
| `image`        | Media (image)                | Card image                                        |
| `detailsImage` | Media (image)                | Post page hero (falls back to `image`)            |
| `readingTime`  | Text                         | "07 MIN" on cards and the post page               |
| `date`         | Date                         | "May 28, 2025" on cards, "May 2025" on the post page |
| `content`      | Rich text (Markdown)         | Post body                                         |

Posts are listed newest first (by `date`, then creation date). The home page shows the three newest, `/blog` shows all of them.

### Blog Category (`api::blog-category.blog-category`)

| Field   | Type                       | Used for                                  |
| ------- | -------------------------- | ----------------------------------------- |
| `name`  | Text, required             | Filter label and card chip                |
| `slug`  | UID from `name`, required  | `/blog-categories/[slug]`                 |
| `blogs` | Relation (inverse of `category`) | Posts in the category                |

Categories are listed newest first (by creation date) in the filter on `/blog`.

Rich text fields accept Markdown, and HTML is passed through, so the demo content is stored as HTML.

Schemas live in `src/api/*/content-types/*/schema.json`.

## Connecting the Astro theme

1. Admin → **Settings → API Tokens → Create new API token**, type **Read-only**, duration **Unlimited**.
2. Put it in the theme's `.env` (one folder up):

   ```
   STRAPI_URL=http://localhost:1365
   STRAPI_TOKEN=<read-only token>
   ```

3. Rebuild the theme. The site is static, so content changes need a rebuild. On a production host, add a webhook (Settings → Webhooks) that calls your host's build hook on entry publish, unpublish and update.

## Strapi MCP server

The [Strapi MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) (Strapi 5.47+, media tools 5.54+) lets AI clients read and edit content through tools generated from the content types: `list_project`, `create_service`, `update_blog`, `publish_blog-category`, `media_list_assets`, and so on. Each Admin token only sees the tools its permissions allow.

It is turned on in `config/server.ts` (`mcp.enabled`) when `MCP_ENABLED=true`, and served at `/mcp` over Streamable HTTP.

1. Admin → **Settings → Administration Panel → Admin Tokens → Create new Admin Token**. Give it only what the client needs. For the demo seed that is Content Manager create, read, update, delete and publish on Project, Service, Blog and Blog Category, plus Media Library read.
2. Connect a client, for example Claude Code:

   ```bash
   claude mcp add strapi-mcp --transport http http://localhost:1365/mcp -H "Authorization: Bearer <admin token>"
   ```

The MCP server cannot create content types or upload files. Content types are defined in code here, and media is uploaded through the Media Library or the upload API.

## Demo content

`npm run seed` loads the original Aesthe demo content from `data/seed/`: 4 blog categories, 3 projects, 5 services, 9 blog posts and their 28 images.

- Images are uploaded to the Media Library. A file already there with the same name is reused.
- Every entry is created or updated by slug, then published, **through the MCP server** tools. Blog posts are linked to their category by the category's `documentId`.

It needs Strapi running with `MCP_ENABLED=true`, plus:

| Variable                                       | Purpose                                         |
| ---------------------------------------------- | ----------------------------------------------- |
| `STRAPI_MCP_TOKEN` (or a `.mcp-token` file)    | Admin token for the MCP server                  |
| `STRAPI_ADMIN_EMAIL`, `STRAPI_ADMIN_PASSWORD` (or a `.admin-credentials` file) | Admin login, used only to upload images |
| `STRAPI_URL`                                   | Optional; defaults to `http://localhost:$PORT`  |

`.mcp-token` and `.admin-credentials` are gitignored. Running the seed again is safe: it updates existing entries and doesn't duplicate them.

## Production

- Use PostgreSQL or MySQL instead of SQLite (`config/database.ts`, `DATABASE_*` variables).
- Use an upload provider (S3, Cloudinary, …) so media survives redeploys. The theme reads absolute media URLs as they are.
- Set `MCP_ENABLED=false` unless you need the MCP server in production.
