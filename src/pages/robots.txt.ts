import { SITE } from '../lib/site.ts';

export const GET = () => {
  const body = SITE.indexable
    ? `User-agent: *\nAllow: /\nDisallow: /speedtest-payload.bin\n\nSitemap: ${SITE.url}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
