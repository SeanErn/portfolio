/**
 * /sitemap.xml for search engines, written once at build time. It lists every indexed page, so a new
 * page goes in `pages` too. robots.txt points here.
 */
import { siteOrigin } from '../../lib/k/site';

export const prerender = true;

const pages = ['/', '/simple', '/projects/calccharger', '/projects/questnav', '/projects/frc-5152'];

export function GET() {
	const urls = pages.map((p) => `\t<url><loc>${new URL(p, siteOrigin).href}</loc></url>`).join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
