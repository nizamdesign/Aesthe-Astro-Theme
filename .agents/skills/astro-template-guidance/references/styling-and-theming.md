# Styling and theming

The theme uses plain CSS, not Tailwind:

- `src/styles/normalize.css`, `src/styles/framework.css` — base and component framework styles (`w-*` classes: sliders, dropdown, forms, background video, rich text); don't edit.
- `src/styles/aesthe.css` — all theme styles. Design tokens are CSS variables at the top (`:root`): `--colors--primary-black` (`#080a0c`), `--colors--primary-white` (`#f8f9f7`), `--colors--secondary-white`, `--colors--off-white`, `--colors--off-black`, `--colors--green`, `--font--body-font` (Bricolage Grotesque), `--font--secondary-font` (Poppins) and the `--sizes--*` spacing scale.

Imported once in `BaseLayout.astro`, bundled by Astro into one stylesheet.

## Changing colours and fonts

- Colours: edit the `--colors--*` variables in `:root` of `aesthe.css`.
- Fonts: Bricolage Grotesque and Poppins are self-hosted in `public/fonts/` (`@font-face` at the top and bottom of `aesthe.css`). Replace the files and the `@font-face` rules, and the `--font--*` variables, together.

## Hero backgrounds

Page heroes use CSS backgrounds in `aesthe.css` (`.hero-section.is-about`, `.is-blog`, `.is-contact`, `.is-service`, …). Detail page heroes get the entry's image inline. The home hero is a background video (`public/videos/`).

## Breakpoints

Desktop (default), plus `min-width: 1280px`, `1440px` and `1920px` for large screens, and `max-width: 991px` (tablet), `767px` (mobile landscape), `479px` (mobile portrait). Add overrides in the matching `@media` blocks of `aesthe.css`.

## Animations

Animations come from the interaction runtime in `public/js/interactions.js`, bound to `data-w-id` attributes and the page id. Keep those attributes when editing markup. Removing an element's inline start style (`opacity:0; transform…`) makes it visible without animating.

## Dark mode

The original design has no dark mode, and the theme doesn't add one.
