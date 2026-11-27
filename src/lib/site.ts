export const SITE_NAME = "Webjoy";
export const SITE_TAGLINE = "Design less. Earn more. Enjoy life.";
export const SITE_DESCRIPTION =
  "Free letters about design, the internet and the future, plus the Design Mastery Course. Join 196,000+ designers.";

/** Absolute URL for a path on this site (needed for share links, previews, email and RSS). */
export const absoluteUrl = (path: string, site: URL | string | undefined) => new URL(path, site ?? "https://example.com").href;
