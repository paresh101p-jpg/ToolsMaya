export const cases = [
  {
    kind: 'normal',
    name: 'Standard Roth 401k projection with FIRE SWR and Social Security',
    async run({ page, check, capture }) {
      await page.locator('#cur-age').fill('30');
      await page.locator('#ret-age').fill('65');
      await page.locator('#cur-bal').fill('50000');
      await page.locator('#mon-contrib').fill('1000');
      await page.locator('#ret-return').fill('7');
      await page.locator('#ss-monthly').fill('1800');
      await page.locator('#spousal-contrib').fill('5000');
      await page.locator('#state-tax-rate').fill('5');
      await page.locator('#fire-spend').fill('60000');
      await page.waitForTimeout(150);
      await capture?.('input', page.locator('#ss-monthly').locator('xpath=ancestor::section[1]'));
      const nom = (await page.locator('#res-nominal').innerText()).trim();
      const fire = (await page.locator('#fire-summary').innerText()).trim();
      check(nom.startsWith('$') && nom !== '$0', true, 'Nominal balance is positive dollar value');
      check(fire.includes('FIRE Target Number:') && fire.includes('Social Security'), true, 'FIRE summary shows target and Social Security');
      await capture?.('result', page.locator('#res-nominal').locator('xpath=ancestor::section[1]'));
    }
  },
  {
    kind: 'invalid',
    name: 'Retirement age less than or equal to current age shows error',
    async run({ page, check }) {
      await page.locator('#cur-age').fill('65');
      await page.locator('#ret-age').fill('60');
      await page.waitForTimeout(150);
      const msg = (await page.locator('#inv-status').innerText()).toLowerCase();
      check(msg.includes('greater than current age'), true, 'Error explains retirement age must exceed current age');
      check(msg.length > 0, true, 'Status message is shown');
    }
  },
  {
    kind: 'invalid',
    name: 'Equal current and retirement age shows validation error',
    async run({ page, check }) {
      await page.locator('#cur-age').fill('40');
      await page.locator('#ret-age').fill('40');
      await page.waitForTimeout(150);
      const msg = (await page.locator('#inv-status').innerText()).toLowerCase();
      check(msg.includes('greater than current age'), true, 'Equal ages trigger validation error');
      check((await page.locator('#ret-age').inputValue()), '40', 'Input remains editable for recovery');
    }
  },
  {
    kind: 'boundary',
    name: 'Zero Social Security and zero state tax computes pure 4% FIRE number',
    async run({ page, check }) {
      await page.locator('#cur-age').fill('30');
      await page.locator('#ret-age').fill('60');
      await page.locator('#ss-monthly').fill('0');
      await page.locator('#state-tax-rate').fill('0');
      await page.locator('#fire-spend').fill('40000');
      await page.locator('#wdr-rate').fill('4');
      await page.waitForTimeout(150);
      const fire = (await page.locator('#fire-summary').innerText()).trim();
      check(fire.includes('$1,000,000'), true, 'FIRE number at $40k spend and 4% SWR is $1,000,000');
      check(fire.includes('4% SWR'), true, 'Summary labels 4% SWR');
    }
  },
  {
    kind: 'boundary',
    name: 'Spousal contribution increases total projected balance',
    async run({ page, check }) {
      await page.locator('#cur-age').fill('35');
      await page.locator('#ret-age').fill('65');
      await page.locator('#spousal-contrib').fill('0');
      await page.waitForTimeout(100);
      const before = (await page.locator('#res-nominal').innerText()).trim();
      await page.locator('#spousal-contrib').fill('7000');
      await page.waitForTimeout(100);
      const after = (await page.locator('#res-nominal').innerText()).trim();
      check(before !== after, true, 'Spousal contribution changes projected balance');
      check(after.startsWith('$'), true, 'Projected balance remains formatted as currency');
    }
  },
  {
    kind: 'repeat',
    name: 'Recovery from invalid retirement age recalculates cleanly',
    async run({ page, check }) {
      await page.locator('#cur-age').fill('50');
      await page.locator('#ret-age').fill('45');
      await page.waitForTimeout(100);
      check((await page.locator('#inv-status').innerText()).toLowerCase().includes('greater'), true, 'Invalid state triggered');
      await page.locator('#ret-age').fill('65');
      await page.waitForTimeout(150);
      const nom = (await page.locator('#res-nominal').innerText()).trim();
      check(nom.startsWith('$') && nom !== '$0', true, 'Recovers cleanly with positive nominal balance');
    }
  }
];
