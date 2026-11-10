/** The public address of the site, without a trailing slash, for links in calendar files and emails. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://foundercircle.org.in").replace(/\/+$/, "");
}
