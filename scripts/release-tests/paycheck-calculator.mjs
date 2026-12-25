import fs from 'node:fs/promises';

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

      // Independent 2026 single-filer tax schedule: $13,170 federal + $7,650 FICA; Texas wage tax $0.
      check(netPeriod, '$6,598.33', 'monthly take-home after federal and FICA');
      check(netAnnual, '$79,180.00', 'annual take-home after federal and FICA');
      check(effective, '20.8%', 'effective employee tax rate');

      await page.locator('#pc-compare-details summary').click();
      await page.locator('#pc-comp-gross').fill('120000');
      await page.locator('#pc-comp-freq').selectOption('monthly');
      await page.locator('#pc-comp-state').selectOption('TX');
      await page.locator('#pc-comp-filing').selectOption('single');
      await page.waitForTimeout(100);
      const compText = (await page.locator('#pc-comp-body').innerText()).trim();
      check(!compText.includes('NaN'), true, 'compare scenario difference column never renders NaN');
      check((await page.locator('#pc-comp-body tr').nth(1).locator('td').nth(2).innerText()).trim(), '$93,250.00', 'Scenario B annual take-home');
      check((await page.locator('#pc-comp-body tr').nth(1).locator('td').nth(3).innerText()).trim(), '$14,070.00 more', 'annual take-home difference');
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
    name: 'reset restores US monthly defaults and CSV download contains exact pay results',
    async run({ page, check }) {
      await page.locator('#pc-country').selectOption('UK');
      await page.locator('#pc-gross').fill('55000');
      await page.locator('#pc-reset').click();
      await page.waitForTimeout(100);
      check(await page.locator('#pc-country').inputValue(), 'US', 'country resets to US');
      check(await page.locator('#pc-frequency').inputValue(), 'monthly', 'frequency resets to monthly');
      check(await page.locator('#pc-gross').inputValue(), '100000', 'gross salary resets to 100000');
      check(await page.locator('#pc-state').inputValue(), 'TX', 'state resets to TX');
      const downloadPromise = page.waitForEvent('download', {timeout:10000});
      await page.locator('#pc-csv').click();
      const download = await downloadPromise;
      check(download.suggestedFilename(), 'paycheck-summary-us-monthly.csv', 'CSV filename');
      const csv = await fs.readFile(await download.path(), 'utf8');
      check(csv.split('\n')[0], '"Line","Per year","Per month","% of gross"', 'CSV headings');
      check(csv.includes('"Take-home pay","79180.00","6598.33","79.2%"'), true, 'CSV exact net amounts');
      check(csv.includes('"Total tax","20820.00","1735.00","20.8%"'), true, 'CSV exact tax amounts');
      check(!/NaN|undefined/.test(csv), true, 'CSV contains no invalid values');
    }
  }
];
