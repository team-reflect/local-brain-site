import type { APIRoute } from 'astro';
import { findInstaller } from '../lib/installer';
import { latest } from '../lib/product';

export const prerender = false;

/** Cache the redirect at the edge so the download stays current between site builds. */
export const GET: APIRoute = async () => {
  const location = await findInstaller();
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      'Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control':
        location === latest
          ? 'public, max-age=30'
          : 'public, max-age=300, stale-while-revalidate=3600',
    },
  });
};

export const HEAD = GET;
