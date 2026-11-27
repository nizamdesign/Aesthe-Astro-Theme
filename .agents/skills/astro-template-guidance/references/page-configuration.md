# Page configuration

## `src/config/config.json`

- `site.title` — default `<title>` and social title (home page); other pages use "Page | Site title"
- `site.base_url` — production URL; used for canonical URLs, Open Graph image URLs and the sitemap. **Set this (or `SITE_URL`) before deploying.**
- `site.lang`, `site.favicon`, `site.apple_touch_icon`, `site.brand_name` (large footer wordmark)
- `metadata.description`, `metadata.og_image` (path in `public/`), `metadata.twitter_card`
- `contact.phone`, `contact.phone_href`, `contact.email` — footer contact links
- `footer.credits[]` (`label`, `name`, `url`) — the "Design by … - Powered by …" line

## `src/config/menu.json`

- `main[]` — the first three menu links (`name`, `url`); the logo always links to `/`
- `dropdown.name` and `dropdown.groups[]` (`title`, `links[]`) — the "pages" dropdown columns. `/projects/:first`, `/blogs/:first`, `/service/:first` link to the first entry of each collection.
- `after_dropdown[]` — links after the dropdown
- `footer[]` — footer bottom links

The current page's links get `w--current` and `aria-current="page"` automatically.

## `src/config/social.json`

`footer[]` (`name`, `url`): four social links. The first two sit left of the footer image, the next two right of it.

## Per-page SEO

Pass `title`, `description`, `image`, `type`, `noindex` to `BaseLayout`. Detail pages use the entry title, its summary (or the post's first paragraph) as description and its image. `/401` and `/404` are `noindex` and excluded from the sitemap.
