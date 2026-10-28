export const RESERVED_SLUGS = new Set([
  '',
  'admin',
  'member',
  'bank-prompt',
  'ai-skills',
  'ai-skill',
  'tutorials',
  'free-apps',
  'other-resources',
  'github-repos',
  'repos',
  'products',
  'portfolio',
  'kelas',
  'courses',
  'lms',
  'subscription',
  'premium',
  'p',
  'api',
  'auth',
  'assets',
  'static',
  'public',
  'login',
  'register',
  'dashboard',
  'logout',
  '404',
  'sitemap',
  'robots',
  'robots.txt',
  'sitemap.xml',
  'favicon.ico',
]);

export function isReservedSlug(slug: string): boolean {
  if (!slug) return true;
  return RESERVED_SLUGS.has(slug.toLowerCase().trim());
}

