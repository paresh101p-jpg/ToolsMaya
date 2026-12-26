export const cases = [
  {
    kind: 'normal',
    name: '30-year fixed $400k home with 20% down calculates exact P&I and escrow',
    async run({ page, check, capture }) {
      await page.locator('#mc-currency').selectOption('USD');
      await page.locator('#mc-price').fill('400000');
      await page.locator('#mc-down').fill('80000');
      await page.locator('#mc-rate').fill('6.5');
      await page.locator('#mc-term').selectOption('360');
      await page.locator('#mc-tax').fill('4800');
      await page.locator('#mc-ins').fill('1500');
      await page.locator('#mc-hoa').fill('150');
      await page.locator('#mc-extra-mo').fill('0');
      await page.locator('#mc-extra-yr').fill('0');
      await page.waitForTimeout(150);
      await capture?.('input', page.locator('#mc-price').locator('xpath=ancestor::div[1]'));

      const hero = (await page.locator('#mc-monthly-payment').innerText()).trim();
      const summary = (await page.locator('#mc-summary').innerText()).trim();
      check(hero.includes('2,698'), true, 'total monthly payment rounds to $2,698 ($2,023 P&I + $675 escrow)');
      check(summary.includes('320,000'), true, 'loan amount is $320,000');
      check(summary.includes('Not required'), true, 'PMI is not required with 20% down');
      await capture?.('result', page.locator('#mc-hero'));
    }
  },
  {
    kind: 'invalid',
    name: 'empty home price shows validation error, disables CSV export, and recovers',
    async run({ page, check }) {
      await page.locator('#mc-price').fill('');
      await page.waitForTimeout(120);
      const errText = (await page.locator('#mc-error').innerText()).trim();
      const csvDisabled = await page.locator('#mc-csv').isDisabled();
      check(errText.toLowerCase().includes('home price greater than 0'), true, 'shows clear error for empty home price');
      check(csvDisabled, true, 'CSV export button is disabled while input is invalid');

      await page.locator('#mc-price').fill('400000');
      await page.waitForTimeout(120);
      const recoveredHero = (await page.locator('#mc-monthly-payment').innerText()).trim();
      const csvEnabled = !(await page.locator('#mc-csv').isDisabled());
      check(recoveredHero.includes('$'), true, 'recovers and renders monthly payment after valid price entered');
      check(csvEnabled, true, 'CSV export button re-enables after valid recovery');
    }
  },
  {
    kind: 'invalid',
    name: 'down payment exceeding home price shows alert and clears stale results',
    async run({ page, check }) {
      await page.locator('#mc-price').fill('400000');
      await page.locator('#mc-down').fill('500000');
      await page.waitForTimeout(120);
      const errText = (await page.locator('#mc-error').innerText()).trim();
      const summaryText = (await page.locator('#mc-summary').innerText()).trim();
      check(errText.toLowerCase().includes('cannot exceed'), true, 'explains down payment cannot exceed home price');
      check(summaryText === '', true, 'stale summary cards are cleared on invalid down payment');

      await page.locator('#mc-down').fill('40000');
      await page.waitForTimeout(120);
      const recoveredSummary = (await page.locator('#mc-summary').innerText()).trim();
      check(recoveredSummary.includes('360,000'), true, 'recovers with $360,000 loan after fixing down payment to $40,000');
      check(!recoveredSummary.includes('Not required'), true, 'PMI applies when down payment is 10%');
    }
  },
  {
    kind: 'boundary',
    name: 'zero percent interest rate computes exact principal-only monthly payment',
    async run({ page, check }) {
      await page.locator('#mc-price').fill('300000');
      await page.locator('#mc-down').fill('60000');
      await page.locator('#mc-rate').fill('0');
      await page.locator('#mc-term').selectOption('240');
      await page.locator('#mc-tax').fill('0');
      await page.locator('#mc-ins').fill('0');
      await page.locator('#mc-hoa').fill('0');
      await page.locator('#mc-extra-mo').fill('0');
      await page.waitForTimeout(120);
      const hero = (await page.locator('#mc-monthly-payment').innerText()).trim();
      const summary = (await page.locator('#mc-summary').innerText()).trim();
      check(hero.includes('1,000'), true, '$240,000 at 0% over 20 years is exactly $1,000/mo');
      check(summary.includes('240 payments'), true, 'term has 240 monthly payments');
    }
  },
  {
    kind: 'normal',
    name: 'bi-weekly toggle and extra monthly payment reduce payoff time and save interest',
    async run({ page, check }) {
      await page.locator('#mc-price').fill('400000');
      await page.locator('#mc-down').fill('80000');
      await page.locator('#mc-rate').fill('6.5');
      await page.locator('#mc-term').selectOption('360');
      await page.locator('#mc-biweekly').check();
      await page.locator('#mc-extra-mo').fill('200');
      await page.waitForTimeout(150);
      const status = (await page.locator('#mc-status').innerText()).trim();
      const summary = (await page.locator('#mc-summary').innerText()).trim();
      const match = status.match(/(\d+)\s+payments/);
      const payments = match ? Number(match[1]) : 999;
      check(payments < 300, true, 'bi-weekly plus $200 extra reduces payoff well below 300 months');
      check(summary.includes('earlier'), true, 'summary displays years/months saved');
    }
  },
  {
    kind: 'repeat',
    name: 'schedule toggles cleanly between monthly and yearly views and supports EUR currency',
    async run({ page, check }) {
      await page.locator('#mc-biweekly').uncheck();
      await page.locator('#mc-extra-mo').fill('0');
      await page.locator('#mc-view-yearly').click();
      await page.waitForTimeout(100);
      const yearlyText = (await page.locator('#mc-sched tbody').innerText()).trim();
      check(yearlyText.includes('Year 1'), true, 'yearly summary renders Year 1 row');

      await page.locator('#mc-currency').selectOption('EUR');
      await page.waitForTimeout(120);
      const heroEur = (await page.locator('#mc-monthly-payment').innerText()).trim();
      check(heroEur.includes('€'), true, 'EUR currency formats monthly payment with euro symbol');
    }
  }
];
