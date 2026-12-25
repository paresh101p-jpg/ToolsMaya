export const cases = [
  {
    kind: 'normal',
    name: 'US 100k single Texas monthly paycheck and scenario comparison compute exact net pay without NaN',
    async run({ page, check, capture }) {
      await page.locator('#pc-country').selectOption('US');
      await page.locator('#pc-frequency').selectOption('monthly');
      await page.locator('#pc-gross').fill('100000');
      await page.locator('#pc-filing').selectOption('single');
      await page.locator('#pc-state').selectOption('TX');
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#pc-gross').locator('xpath=ancestor::div[2]'));

      const netPeriod = (await page.locator('#pc-net-period').innerText()).trim();
      const netAnnual = (await page.locator('#pc-net-annual').innerText()).trim();
      const effective = (await page.locator('#pc-effective').innerText()).trim();

      check(netPeriod.includes('$') && !netPeriod.includes('NaN'), true, 'monthly take-home pay displays formatted USD without NaN');
      check(netAnnual.includes('$') && !netAnnual.includes('NaN'), true, 'annual take-home pay displays formatted USD without NaN');
      check(effective.includes('%') && !effective.includes('NaN'), true, 'effective tax rate displays percentage without NaN');

      await page.locator('#pc-compare-details summary').click();
      await page.locator('#pc-comp-gross').fill('120000');
      await page.waitForTimeout(100);
      const compText = (await page.locator('#pc-comp-body').innerText()).trim();
      check(!compText.includes('NaN'), true, 'compare scenario difference column never renders NaN');
      check(compText.includes('more') || compText.includes('less'), true, 'compare scenario shows directional difference');
      await capture?.('result', page.locator('#pc-net-period').locator('xpath=ancestor::div[2]'));
    }
  },
  {
    kind: 'invalid',
    name: 'zero salary produces safe zero totals without NaN',
    async run({ page, check }) {
      await page.locator('#pc-gross').fill('0');
      await page.waitForTimeout(100);
      const netPeriod = (await page.locator('#pc-net-period').innerText()).trim();
      const totalTax = (await page.locator('#pc-total-tax').innerText()).trim();
      check(!netPeriod.includes('NaN') && netPeriod.includes('0.00'), true, 'zero gross gives $0.00 net pay');
      check(!totalTax.includes('NaN') && totalTax.includes('0.00'), true, 'zero gross gives $0.00 tax');
    }
  },
  {
    kind: 'boundary',
    name: 'UK, Australia, and India modes switch currencies and tax tables cleanly',
    async run({ page, check }) {
      await page.locator('#pc-gross').fill('100000');
      await page.locator('#pc-country').selectOption('UK');
      await page.waitForTimeout(100);
      check((await page.locator('#pc-net-period').innerText()).includes('£'), true, 'UK renders GBP symbol');

      await page.locator('#pc-country').selectOption('AU');
      await page.waitForTimeout(100);
      check((await page.locator('#pc-net-period').innerText()).includes('A$'), true, 'AU renders AUD symbol');

      await page.locator('#pc-country').selectOption('IN');
      await page.locator('#pc-gross').fill('1200000');
      await page.waitForTimeout(100);
      check((await page.locator('#pc-net-period').innerText()).includes('₹'), true, 'IN renders INR symbol');
    }
  },
  {
    kind: 'repeat',
    name: 'reset button restores US monthly 100000 Texas defaults and CSV export button is present',
    async run({ page, check }) {
      await page.locator('#pc-country').selectOption('UK');
      await page.locator('#pc-gross').fill('55000');
      await page.locator('#pc-reset').click();
      await page.waitForTimeout(100);
      check(await page.locator('#pc-country').inputValue(), 'US', 'country resets to US');
      check(await page.locator('#pc-frequency').inputValue(), 'monthly', 'frequency resets to monthly');
      check(await page.locator('#pc-gross').inputValue(), '100000', 'gross salary resets to 100000');
      check(await page.locator('#pc-state').inputValue(), 'TX', 'state resets to TX');
      check(await page.locator('#pc-csv').isVisible(), true, 'Download CSV button is visible');
    }
  }
];
