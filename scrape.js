// scrape.js - Playwright script to scrape tables from seed pages and sum all numbers
const { chromium } = require('playwright');

const BASE_URL = 'https://exam.sanand0.workers.dev/tds2025-01-ga4';
const SEEDS = [50, 51, 52, 53, 54, 55, 56, 57, 58, 59];

async function scrapePageSum(page, seed) {
  const url = `${BASE_URL}?seed=${seed}`;
  console.log(`Visiting: ${url}`);
  
  await page.goto(url, { waitUntil: 'networkidle' });

  // Extract all numbers from all table cells
  const numbers = await page.$$eval('table td, table th', cells =>
    cells
      .map(cell => cell.innerText.trim())
      .filter(text => /^-?\d+(\.\d+)?$/.test(text))
      .map(Number)
  );

  const pageSum = numbers.reduce((acc, n) => acc + n, 0);
  console.log(`  Seed ${seed}: found ${numbers.length} numbers, sum = ${pageSum}`);
  return pageSum;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  let totalSum = 0;

  for (const seed of SEEDS) {
    const s = await scrapePageSum(page, seed);
    totalSum += s;
  }

  await browser.close();

  console.log('');
  console.log('==========================================');
  console.log(`TOTAL SUM ACROSS ALL PAGES: ${totalSum}`);
  console.log('==========================================');
})();
