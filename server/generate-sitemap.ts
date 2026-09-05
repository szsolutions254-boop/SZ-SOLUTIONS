import fs from 'fs';
import path from 'path';

export interface SitemapRoute {
  path: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: number;
  lastmod?: string;
}

export const PUBLIC_ROUTES: SitemapRoute[] = [
  // Primary Public Landing & Main Entry
  { path: '/', changefreq: 'daily', priority: 1.0 },

  // Key Value Proposition Sections
  { path: '/#features', changefreq: 'weekly', priority: 0.9 },
  { path: '/#intelligence', changefreq: 'weekly', priority: 0.9 },
  { path: '/#demo-generator', changefreq: 'weekly', priority: 0.85 },
  { path: '/#roi-calculator', changefreq: 'weekly', priority: 0.85 },
  { path: '/#outreach', changefreq: 'weekly', priority: 0.8 },
  { path: '/#audit-engine', changefreq: 'weekly', priority: 0.8 },
  { path: '/#sales-copilot', changefreq: 'weekly', priority: 0.8 },
  { path: '/#faq', changefreq: 'monthly', priority: 0.7 },

  // Direct Lead Intelligence Hubs & Tooling Pages
  { path: '/app/hunter', changefreq: 'daily', priority: 0.85 },
  { path: '/app/intelligence', changefreq: 'daily', priority: 0.85 },
  { path: '/app/demo-sandbox', changefreq: 'weekly', priority: 0.75 },
  { path: '/app/agency-os', changefreq: 'weekly', priority: 0.75 },
  { path: '/app/audit', changefreq: 'weekly', priority: 0.75 },
  { path: '/app/seo-analyzer', changefreq: 'weekly', priority: 0.75 },
  { path: '/app/voice-agent', changefreq: 'weekly', priority: 0.7 },
  { path: '/app/cold-email', changefreq: 'weekly', priority: 0.7 }
];

/**
 * Generate XML Sitemap string given a base domain URL and routes list.
 */
export function generateSitemapXml(
  baseUrl: string = 'https://leadhunter.pro',
  routes: SitemapRoute[] = PUBLIC_ROUTES
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const today = new Date().toISOString().split('T')[0];

  const xmlEntries = routes.map((route) => {
    const loc = `${cleanBase}${route.path.startsWith('/') ? '' : '/'}${route.path}`;
    const lastmod = route.lastmod || today;
    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority.toFixed(1)}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${xmlEntries}
</urlset>`;
}

/**
 * Utility to escape XML special characters
 */
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

/**
 * CLI runner script function: writes sitemap.xml to disk (public and dist if present)
 */
export function buildSitemapToDisk(outputDir: string = './public', domain: string = 'https://leadhunter.pro'): string {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const sitemapXml = generateSitemapXml(domain, PUBLIC_ROUTES);
  const targetPath = path.join(outputDir, 'sitemap.xml');
  fs.writeFileSync(targetPath, sitemapXml, 'utf-8');
  console.log(`[Sitemap Generator] Generated dynamic sitemap.xml at ${targetPath} (${PUBLIC_ROUTES.length} routes)`);
  return targetPath;
}

// Auto-run if executed directly via node/tsx
if (process.argv[1] && (process.argv[1].endsWith('generate-sitemap.ts') || process.argv[1].endsWith('generate-sitemap.js'))) {
  const customDomain = process.env.APP_URL || process.env.VITE_APP_URL || 'https://leadhunter.pro';
  buildSitemapToDisk('./public', customDomain);
  if (fs.existsSync('./dist')) {
    buildSitemapToDisk('./dist', customDomain);
  }
}
