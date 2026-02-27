// scrape.js - Playwright script to scrape tables from seed pages and sum all numbers
const { chromium } = require('playwright');

const SEEDS = [50, 51, 52, 53, 54, 55, 56, 57, 58, 59];
const BASE_URL = 'https://sanand0.github.io/tdsdata/js_table/';

async function scrapePageSum(page, seed) {
  const url = `${BASE_URL}?seed=${seed}`;
  console.log(`\nVisiting: ${url}`);

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);
  } catch (e) {
    console.error(`  ERROR navigating to seed ${seed}: ${e.message}`);
    return 0;
  }

  const numbers = await page.evaluate(() => {
    const results = [];
    document.querySelectorAll('td, th').forEach(cell => {
      const text = cell.innerText.trim();
      if (/^-?\d+(\.\d+)?$/.test(text)) {
        results.push(parseFloat(text));
      }
    });
    return results;
  });

  const pageSum = numbers.reduce((acc, n) => acc + n, 0);
  console.log(`  Seed ${seed}: ${numbers.length} numbers, page sum = ${pageSum}`);
  return pageSum;
}

(async () => {
  console.log('Launching Chromium...');
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await (await browser.newContext()).newPage();

  let totalSum = 0;
  for (const seed of SEEDS) {
    totalSum += await scrapePageSum(page, seed);
  }

  await browser.close();

  console.log('\n==========================================');
  console.log(`TOTAL SUM ACROSS ALL PAGES: ${totalSum}`);
  console.log('==========================================');
})();
