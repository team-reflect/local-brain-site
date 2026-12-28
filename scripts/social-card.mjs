import { chromium } from '@playwright/test';

// Use the page’s own font, icon and original landscape for link previews.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
  });
  await page.goto(process.env.SITE_URL || 'http://127.0.0.1:4321/');
  await page.evaluate(async () => {
    const mountains = document.querySelector('.daybreak');
    const icon = document.querySelector('.site-header .brand img');
    const heading = document.createElement('h1');
    heading.textContent = document.querySelector('.site-header .brand').textContent.trim();
    const tagline = document.createElement('p');
    tagline.textContent = document.querySelector('#intro').textContent.replace(/\s+/g, ' ').trim();
    document.body.replaceChildren(mountains, icon, heading, tagline);
    await Promise.all([
      document.fonts.ready,
      icon.decode(),
      mountains.querySelector('img').decode(),
    ]);
  });
  await page.addStyleTag({
    content: `
    body { isolation:isolate; position:relative; text-align:center; height:630px; padding-top:38px; overflow:hidden; }
    body > img { width:225px; height:auto; margin:0 auto; filter:drop-shadow(0 12px 15px #673ab72e); }
    h1 { font-size:110px; letter-spacing:-.034em; margin-top:0; }
    p { font-size:43px; letter-spacing:-.022em; font-weight:530; color:#42297b; margin-top:14px; }
    body .daybreak .sky { top:-55px; height:980px; bottom:auto; }
    body .sky .flock {left:13%; width:118px; top:34.5%;}
    body .sky .sun {left:86%; width:89px; top:44%;}
    body .sky::after {background:none}
  `,
  });
  await page.screenshot({ path: 'public/share.jpg', quality: 96 });
} finally {
  await browser.close();
}
