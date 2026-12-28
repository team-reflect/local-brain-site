import { expect, test } from '@playwright/test';
import { findInstaller } from '../src/lib/installer';
import { latest, releases } from '../src/lib/product';

const name = 'Local.Brain_1.2.3_aarch64.dmg';

test('selects only the official versioned Apple silicon disk image', async () => {
  const url = await findInstaller(async () =>
    Response.json({
      tag_name: 'v1.2.3',
      assets: [{ name: 'latest.json' }, { name, browser_download_url: 'https://example.com' }],
    }),
  );
  expect(url).toBe(releases + '/download/v1.2.3/' + name);
});

test('offers the release page during an outage, timeout or incomplete release', async () => {
  const cases: Array<typeof fetch> = [
    async () => {
      throw new Error('timed out');
    },
    async () => new Response('Rate limited', { status: 403 }),
    async () => new Response('Not JSON'),
    async () => Response.json({ tag_name: 'v1.2.4', assets: [{ name }] }),
    async () => Response.json({ tag_name: 'v1.2.3/../../other', assets: [{ name }] }),
    async () => Response.json({ tag_name: 'v1.2.3', assets: [] }),
  ];
  for (const request of cases) expect(await findInstaller(request)).toBe(latest);
});
