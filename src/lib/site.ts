export const SITE_NAME = "Webjoy";
export const SITE_TAGLINE = "Think better. Earn more. Enjoy life.";
export const SITE_DESCRIPTION =
  "Free letters about personal growth, clear thinking and building a life you enjoy, plus the Design Mastery Course.";

/** Absolute URL for a path on this site (needed for share links, previews, email and RSS). */
export const absoluteUrl = (path: string, site: URL | string | undefined) => new URL(path, site ?? "https://example.com").href;
