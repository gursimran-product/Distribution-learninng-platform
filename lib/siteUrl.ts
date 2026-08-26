/**
 * NEXT_PUBLIC_SITE_URL is normally read through lib/env.public.ts, but that
 * module validates the full public schema (including Supabase, which isn't
 * provisioned until Phase 3). Routing metadata that only needs the site URL
 * — sitemap, robots, OG images — shouldn't fail to build because of an
 * unrelated env var, so it reads this one key directly.
 */
export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
}
