/** Render public/og-*.png from the built site. Run `npm run build && npx astro preview` first; needs Playwright. */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  for (const [lang, path] of [['zh', '/NOEMA/'], ['en', '/NOEMA/en/']]) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce', colorScheme: 'light' });
    await page.goto(`http://localhost:4321${path}`);
    await page.addStyleTag({ content: '.top nav,.tool,.hero .row,.hero .small,.hero-name{display:none!important}.top,.hero .wrap{width:1060px}.hero{height:560px}.hero .wrap{min-height:530px;padding-block:0 50px}.hero-print{width:39rem;right:0}.try{visibility:hidden}' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => dispatchEvent(new Event('resize')));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `public/og-${lang}.png` });
  }
  await browser.close();
})();
