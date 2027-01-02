export const cases = [
  {
    kind: 'normal',
    name: 'default US snapshot calculates net worth, ratio, and liquid net worth',
    async run({ page, check, capture }) {
      await page.locator('#nw-currency').selectOption('USD');
      await page.locator('#nw-cash').fill('15000');
      await page.locator('#nw-invest').fill('45000');
      await page.locator('#nw-property').fill('0');
      await page.locator('#nw-vehicles').fill('12000');
      await page.locator('#nw-other').fill('0');
      await page.locator('#nw-cc').fill('3000');
      await page.locator('#nw-loan').fill('8000');
      await page.locator('#nw-mortgage').fill('0');
      await page.locator('#nw-student').fill('0');
      await page.locator('#nw-debt').fill('0');

      await capture?.('input', page.locator('#nw-cash').locator('xpath=ancestor::section[1]'));

      await check(await page.locator('#res-assets').innerText(), '$72,000', 'total assets match expected sum');
      await check(await page.locator('#res-liab').innerText(), '$11,000', 'total liabilities match expected sum');
      await check(await page.locator('#res-net').innerText(), '$61,000', 'net worth matches assets minus liabilities');
      await check(await page.locator('#res-ratio').innerText(), '15.3%', 'debt-to-asset ratio matches expected percentage');
      await check(await page.locator('#res-liquid').innerText(), '$49,000', 'liquid net worth matches cash plus investments minus liabilities');
      const status = (await page.locator('#nw-status').innerText()).trim();
      await check(status.includes('Positive net worth: $61,000'), true, 'status explains positive net worth');
      await check(status.includes('Debt-to-asset ratio: 15.3%'), true, 'status includes debt-to-asset ratio');

      await capture?.('result', page.locator('#res-net').locator('xpath=ancestor::section[1]'));
    }
  },
  {
    kind: 'invalid',
    name: 'empty required field shows validation error and clears stale results',
    async run({ page, check }) {
      await page.locator('#nw-cash').fill('15000');
      await page.locator('#nw-invest').fill('45000');
      await page.locator('#nw-property').fill('0');
      await page.locator('#nw-vehicles').fill('12000');
      await page.locator('#nw-other').fill('0');
      await page.locator('#nw-cc').fill('3000');
      await page.locator('#nw-loan').fill('8000');
      await page.locator('#nw-mortgage').fill('0');
      await page.locator('#nw-student').fill('0');
      await page.locator('#nw-debt').fill('0');
      await check(await page.locator('#res-net').innerText(), '$61,000', 'baseline result is visible before invalid edit');

      await page.locator('#nw-cash').fill('');
      const status = (await page.locator('#nw-status').innerText()).trim();
      await check(status.includes('Cash & bank is empty'), true, 'empty field shows a clear validation error');
      await check(await page.locator('#res-assets').innerText(), '—', 'assets output is cleared on invalid input');
      await check(await page.locator('#res-net').innerText(), '—', 'net worth output is cleared on invalid input');
      await check(await page.locator('#res-ratio').innerText(), '—', 'ratio output is cleared on invalid input');
    }
  },
  {
    kind: 'invalid',
    name: 'negative input is rejected and recovery restores correct results',
    async run({ page, check }) {
      await page.locator('#nw-cash').fill('15000');
      await page.locator('#nw-invest').fill('45000');
      await page.locator('#nw-property').fill('0');
      await page.locator('#nw-vehicles').fill('12000');
      await page.locator('#nw-other').fill('0');
      await page.locator('#nw-cc').fill('3000');
      await page.locator('#nw-loan').fill('8000');
      await page.locator('#nw-mortgage').fill('0');
      await page.locator('#nw-student').fill('0');
      await page.locator('#nw-debt').fill('0');

      await page.locator('#nw-loan').fill('-1');
      let status = (await page.locator('#nw-status').innerText()).trim();
      await check(status.includes("can't be negative"), true, 'negative value shows validation error');
      await check(await page.locator('#res-liab').innerText(), '—', 'liabilities output is cleared for negative input');

      await page.locator('#nw-loan').fill('8000');
      status = (await page.locator('#nw-status').innerText()).trim();
      await check(await page.locator('#res-liab').innerText(), '$11,000', 'valid value restores liabilities total');
      await check(await page.locator('#res-net').innerText(), '$61,000', 'valid value restores net worth');
      await check(status.includes('Positive net worth: $61,000'), true, 'status recovers after invalid input');
    }
  },
  {
    kind: 'boundary',
    name: 'all-zero values return zero totals without bogus ratio',
    async run({ page, check }) {
      await page.locator('#nw-cash').fill('0');
      await page.locator('#nw-invest').fill('0');
      await page.locator('#nw-property').fill('0');
      await page.locator('#nw-vehicles').fill('0');
      await page.locator('#nw-other').fill('0');
      await page.locator('#nw-cc').fill('0');
      await page.locator('#nw-loan').fill('0');
      await page.locator('#nw-mortgage').fill('0');
      await page.locator('#nw-student').fill('0');
      await page.locator('#nw-debt').fill('0');

      await check(await page.locator('#res-assets').innerText(), '$0', 'zero assets total is correct');
      await check(await page.locator('#res-liab').innerText(), '$0', 'zero liabilities total is correct');
      await check(await page.locator('#res-net').innerText(), '$0', 'zero net worth is correct');
      await check(await page.locator('#res-ratio').innerText(), '0.0%', 'zero/zero ratio does not produce NaN');
      await check(await page.locator('#res-liquid').innerText(), '$0', 'zero liquid net worth is correct');
    }
  },
  {
    kind: 'normal',
    name: 'debt-heavy case shows negative net worth and over-100 percent ratio',
    async run({ page, check }) {
      await page.locator('#nw-currency').selectOption('USD');
      await page.locator('#nw-cash').fill('5000');
      await page.locator('#nw-invest').fill('5000');
      await page.locator('#nw-property').fill('0');
      await page.locator('#nw-vehicles').fill('0');
      await page.locator('#nw-other').fill('0');
      await page.locator('#nw-cc').fill('10000');
      await page.locator('#nw-loan').fill('15000');
      await page.locator('#nw-mortgage').fill('0');
      await page.locator('#nw-student').fill('0');
      await page.locator('#nw-debt').fill('0');

      await check(await page.locator('#res-assets').innerText(), '$10,000', 'assets total is correct for debt-heavy case');
      await check(await page.locator('#res-liab').innerText(), '$25,000', 'liabilities total is correct for debt-heavy case');
      await check(await page.locator('#res-net').innerText(), '-$15,000', 'negative net worth is formatted correctly');
      await check(await page.locator('#res-ratio').innerText(), '250.0%', 'debt-to-asset ratio is above 100 percent when debt exceeds assets');
      await check(await page.locator('#res-liquid').innerText(), '-$15,000', 'liquid net worth matches the same debt-heavy result');
      const status = (await page.locator('#nw-status').innerText()).trim();
      await check(status.includes('Negative net worth: -$15,000'), true, 'status explains negative net worth');
    }
  },
  {
    kind: 'repeat',
    name: 'reset restores defaults after edits and recalculates cleanly',
    async run({ page, check }) {
      await page.locator('#nw-cash').fill('100');
      await page.locator('#nw-invest').fill('200');
      await page.locator('#nw-property').fill('300');
      await page.locator('#nw-vehicles').fill('400');
      await page.locator('#nw-other').fill('500');
      await page.locator('#nw-cc').fill('10');
      await page.locator('#nw-loan').fill('20');
      await page.locator('#nw-mortgage').fill('30');
      await page.locator('#nw-student').fill('40');
      await page.locator('#nw-debt').fill('50');
      await check(await page.locator('#res-assets').innerText(), '$1,500', 'edited values calculate before reset');

      await page.locator('#btn-reset').click();
      await check(await page.locator('#nw-cash').inputValue(), '15000', 'cash resets to default');
      await check(await page.locator('#nw-cc').inputValue(), '3000', 'credit card resets to default');
      await check(await page.locator('#res-assets').innerText(), '$72,000', 'assets return to default total after reset');
      await check(await page.locator('#res-net').innerText(), '$61,000', 'net worth returns to default after reset');
      await check(await page.locator('#res-ratio').innerText(), '15.3%', 'ratio returns to default after reset');
    }
  }
];
