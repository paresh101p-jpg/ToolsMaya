export const cases = [
  {
    kind: 'normal',
    name: 'USD loan calculates exact monthly EMI and accelerated bi-weekly savings',
    async run({ page, check, capture }) {
      await page.locator('#emi-currency').selectOption('usd');
      await page.locator('#emi-principal').fill('250000');
      await page.locator('#emi-rate').fill('6');
      await page.locator('#emi-years').fill('30');
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#emi-principal').locator('xpath=ancestor::section[1]'));

      const emiText = (await page.locator('#res-emi').innerText()).trim();
      const bwPayText = (await page.locator('#res-biweekly-payment').innerText()).trim();
      const bwSavedText = (await page.locator('#res-biweekly-saved').innerText()).trim();
      const bwMonthsSaved = Number((await page.locator('#res-biweekly-months-saved').innerText()).trim());

      check(emiText.includes('1,498.88'), true, 'monthly EMI for $250k at 6% over 30 years is $1,498.88');
      check(bwPayText.includes('749.44'), true, 'bi-weekly payment is half of monthly EMI ($749.44)');
      check(bwSavedText.includes('$') && bwSavedText !== '$ 0.00', true, 'bi-weekly schedule saves interest');
      check(bwMonthsSaved > 0, true, 'bi-weekly schedule cuts payoff months');
      await capture?.('result', page.locator('#res-biweekly-payment').locator('xpath=ancestor::section[1]'));
    }
  },
  {
    kind: 'invalid',
    name: 'zero loan amount shows validation message and placeholders',
    async run({ page, check }) {
      await page.locator('#emi-principal').fill('0');
      await page.waitForTimeout(100);
      const statusText = (await page.locator('#emi-status').innerText()).trim();
      const bwText = (await page.locator('#res-biweekly-payment').innerText()).trim();
      check(statusText.toLowerCase().includes('greater than 0'), true, 'validation error explains loan amount must be > 0');
      check(bwText.includes('--'), true, 'bi-weekly output shows placeholder on invalid input');
    }
  },
  {
    kind: 'boundary',
    name: 'zero percent interest rate and global currencies compute cleanly',
    async run({ page, check }) {
      await page.locator('#emi-currency').selectOption('eur');
      await page.locator('#emi-principal').fill('12000');
      await page.locator('#emi-rate').fill('0');
      await page.locator('#emi-years').fill('2');
      await page.waitForTimeout(100);
      const emiEur = (await page.locator('#res-emi').innerText()).trim();
      const intEur = (await page.locator('#res-interest').innerText()).trim();
      check(emiEur.includes('€') && emiEur.includes('500'), true, 'EUR 0% loan monthly EMI is €500');
      check(intEur.includes('0'), true, '0% loan total interest is 0');

      await page.locator('#emi-currency').selectOption('gbp');
      await page.waitForTimeout(50);
      check((await page.locator('#res-emi').innerText()).includes('£'), true, 'GBP currency renders pound symbol');

      await page.locator('#emi-currency').selectOption('cad');
      await page.waitForTimeout(50);
      check((await page.locator('#res-emi').innerText()).includes('CA$'), true, 'CAD currency renders CA$ symbol');

      await page.locator('#emi-currency').selectOption('aud');
      await page.waitForTimeout(50);
      check((await page.locator('#res-emi').innerText()).includes('A$'), true, 'AUD currency renders A$ symbol');
    }
  },
  {
    kind: 'repeat',
    name: 'clear button restores default INR 500000 8.5 percent 5 year inputs',
    async run({ page, check }) {
      await page.locator('#emi-currency').selectOption('usd');
      await page.locator('#emi-principal').fill('100000');
      await page.locator('#btn-reset').click();
      await page.waitForTimeout(100);
      check(await page.locator('#emi-currency').inputValue(), 'inr', 'currency resets to INR');
      check(await page.locator('#emi-principal').inputValue(), '500000', 'principal resets to 500000');
      check(await page.locator('#emi-rate').inputValue(), '8.5', 'rate resets to 8.5');
      check(await page.locator('#emi-years').inputValue(), '5', 'tenure resets to 5');
    }
  }
];
