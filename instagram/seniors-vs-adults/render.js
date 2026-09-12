const { chromium } = require('playwright');
const path = require('path');

const slides = [
  'slide-1-cover.html',
  'slide-2-adults.html',
  'slide-3-seniors.html',
  'slide-4-compare.html',
  'slide-5-cta.html',
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
  for (const file of slides) {
    const filePath = path.join(__dirname, file);
    await page.goto('file://' + filePath);
    await page.waitForTimeout(300);
    const outName = file.replace('.html', '.jpg');
    await page.screenshot({ path: path.join(__dirname, outName), quality: 95, type: 'jpeg' });
    console.log('Rendered', outName);
  }
  await browser.close();
})();
