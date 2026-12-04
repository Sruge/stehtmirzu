const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve('carousel.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const s = await p.$$('section.s');
  for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `carousel_${i + 1}.png` });
  await b.close();
  // Übersicht
})();
