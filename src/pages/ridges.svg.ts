import type { APIRoute } from 'astro';
import { ranges } from '../lib/ridges';

export const GET: APIRoute = () =>
  new Response(ranges(), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
