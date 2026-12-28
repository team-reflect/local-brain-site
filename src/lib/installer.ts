import { z } from 'zod';
import { latest, releases } from './product';

const endpoint = 'https://api.github.com/repos/team-reflect/local-brain/releases/latest';
const release = z.object({
  tag_name: z.string().regex(/^v\d+\.\d+\.\d+$/),
  assets: z.array(z.object({ name: z.string() })),
});

/** Only redirect to a published Apple silicon installer in the official repository. */
export async function findInstaller(request: typeof fetch = fetch): Promise<string> {
  try {
    const response = await request(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Local-Brain-Website',
      },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return latest;
    const parsed = release.safeParse(await response.json());
    if (parsed.success) {
      const { tag_name: tag, assets } = parsed.data;
      const dmg = `Local.Brain_${tag.slice(1)}_aarch64.dmg`;
      if (assets.some(({ name }) => name === dmg)) return `${releases}/download/${tag}/${dmg}`;
    }
  } catch {
    // A timeout or a malformed response should never strand a visitor.
  }
  return latest;
}
