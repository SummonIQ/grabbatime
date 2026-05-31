export function buildBookingPath(slug: string, username?: string | null) {
  return username ? `/${username}/${slug}` : `/book/${slug}`;
}

export function buildBookingUrl(origin: string, slug: string, username?: string | null) {
  return `${origin}${buildBookingPath(slug, username)}`;
}
