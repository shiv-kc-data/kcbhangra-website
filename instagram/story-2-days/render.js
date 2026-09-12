const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  const filePath = path.join(__dirname, 'story-2-days.html');
  await page.goto('file://' + filePath);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(__dirname, 'story-2-days.jpg'), quality: 95, type: 'jpeg' });
  console.log('Rendered story-2-days.jpg');
  await browser.close();
})();
