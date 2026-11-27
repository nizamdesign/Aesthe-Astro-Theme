/** Normalise a path for comparison: no trailing slash, no .html, "/" for the root. */
export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0].replace(/\.html$/, '').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

/**
 * Every link that points at the current page gets `w--current`
 * and aria-current="page", computed at build time.
 */
export function isCurrentPath(pathname: string, href: string): boolean {
  if (!href.startsWith('/')) return false;
  return normalizePath(pathname) === normalizePath(href);
}

/** `class` value plus `w--current` when the link points at the current page. */
export function linkProps(pathname: string, href: string, className: string) {
  const current = isCurrentPath(pathname, href);
  return {
    href,
    class: current ? `${className} w--current` : className,
    'aria-current': current ? ('page' as const) : undefined,
  };
}

/** Build a page <title>: "Page | Site title" (the site title alone on the home page). */
export function pageTitle(page: string | undefined, siteTitle: string): string {
  return page ? `${page} | ${siteTitle}` : siteTitle;
}
