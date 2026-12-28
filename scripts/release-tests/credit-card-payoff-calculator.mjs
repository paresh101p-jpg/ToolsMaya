export const cases = [
  {
    kind: 'normal',
    name: 'default three cards at 500 monthly compare exact avalanche vs snowball interest',
    async run({ page, check, capture }) {
      await page.locator('#btn-reset').click();
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#cc-input-card'));

      check((await page.locator('#res-ava-months').innerText()).trim(), '23', 'avalanche payoff months');
      check((await page.locator('#res-ava-interest').innerText()).trim(), '$1,992.45', 'avalanche total interest');
      check((await page.locator('#res-sno-months').innerText()).trim(), '24', 'snowball payoff months');
      check((await page.locator('#res-sno-interest').innerText()).trim(), '$2,321.86', 'snowball total interest');
      check((await page.locator('#res-best').innerText()).trim(), 'Avalanche', 'best strategy is Avalanche');
      check((await page.locator('#res-saved').innerText()).trim(), '$329.41', 'interest saved by Avalanche');
      check((await page.locator('#res-bt-fee').innerText()).trim(), '$276.00', 'balance transfer fee at 3%');
      check((await page.locator('#res-bt-months').innerText()).trim(), '19', 'balance transfer payoff months');
      check((await page.locator('#res-bt-cost').innerText()).trim(), '$285.91', 'balance transfer total cost');
      check((await page.locator('#res-bt-saved').innerText()).trim(), '$1,706.54', 'balance transfer savings vs avalanche');
      check(await page.locator('#cc-payoff-chart polyline').count(), 2, 'SVG payoff chart renders avalanche and snowball curves');
      await capture?.('result', page.locator('#cc-result-card'));
    },
  },
  {
    kind: 'normal',
    name: 'extra monthly payment of 100 reduces payoff months and interest',
    async run({ page, check }) {
      await page.locator('#btn-reset').click();
      await page.locator('#cc-extra-pay').fill('100');
      await page.waitForTimeout(100);

      check((await page.locator('#res-ava-months').innerText()).trim(), '18', 'avalanche months with extra 100');
      check((await page.locator('#res-ava-interest').innerText()).trim(), '$1,589.14', 'avalanche interest with extra 100');
      check((await page.locator('#res-sno-months').innerText()).trim(), '19', 'snowball months with extra 100');
      check((await page.locator('#res-sno-interest').innerText()).trim(), '$1,854.23', 'snowball interest with extra 100');
    },
  },
  {
    kind: 'boundary',
    name: 'lump sum windfall of 1000 in month 1 cuts total interest accurately',
    async run({ page, check }) {
      await page.locator('#btn-reset').click();
      await page.locator('#cc-windfall').fill('1000');
      await page.locator('#cc-windfall-month').fill('1');
      await page.waitForTimeout(100);

      check((await page.locator('#res-ava-months').innerText()).trim(), '20', 'avalanche months with 1000 windfall');
      check((await page.locator('#res-ava-interest').innerText()).trim(), '$1,527.70', 'avalanche interest with 1000 windfall');
      check((await page.locator('#res-sno-months').innerText()).trim(), '21', 'snowball months with 1000 windfall');
      check((await page.locator('#res-sno-interest').innerText()).trim(), '$1,853.95', 'snowball interest with 1000 windfall');
    },
  },
  {
    kind: 'invalid',
    name: 'empty monthly payment shows alert clears stale outputs and disables copy',
    async run({ page, check }) {
      await page.locator('#btn-reset').click();
      await page.locator('#cc-total-pay').fill('');
      await page.waitForTimeout(100);

      const errText = (await page.locator('#cc-status').innerText()).trim().toLowerCase();
      check(errText.includes('required'), true, 'status shows required error');
      check((await page.locator('#res-ava-months').innerText()).trim(), '–', 'avalanche months cleared');
      check(await page.locator('#btn-copy').isDisabled(), true, 'copy button disabled while invalid');
    },
  },
  {
    kind: 'invalid',
    name: 'budget below minimum payments blocks calculation and recovers when raised',
    async run({ page, check }) {
      await page.locator('#btn-reset').click();
      await page.locator('#cc-total-pay').fill('100');
      await page.waitForTimeout(100);

      const errText = (await page.locator('#cc-status').innerText()).trim().toLowerCase();
      check(errText.includes('minimum'), true, 'status warns about minimum payments');
      check((await page.locator('#res-ava-interest').innerText()).trim(), '–', 'interest cleared while invalid');

      await page.locator('#cc-total-pay').fill('500');
      await page.waitForTimeout(100);
      check((await page.locator('#res-ava-months').innerText()).trim(), '23', 'recovered avalanche months');
      check((await page.locator('#res-ava-interest').innerText()).trim(), '$1,992.45', 'recovered avalanche interest');
    },
  },
  {
    kind: 'repeat',
    name: 'reset button restores default cards payment and strategy cleanly',
    async run({ page, check }) {
      await page.locator('#cc-extra-pay').fill('250');
      await page.locator('#cc-strategy').selectOption('snowball');
      await page.locator('#btn-reset').click();
      await page.waitForTimeout(100);

      check((await page.locator('#cc-extra-pay').inputValue()).trim(), '0', 'extra payment reset to 0');
      check((await page.locator('#cc-table-label').innerText()).trim(), 'Avalanche', 'table strategy reset to Avalanche');
      check((await page.locator('#res-ava-months').innerText()).trim(), '23', 'default avalanche months restored');
      check((await page.locator('#cc-bt-fee').inputValue()).trim(), '3', 'balance transfer fee reset to 3');
      check((await page.locator('#res-bt-cost').innerText()).trim(), '$285.91', 'default balance transfer cost restored');
    },
  },
  {
    kind: 'boundary',
    name: 'minimum payment below first month interest triggers negative amortization warning',
    async run({ page, check }) {
      await page.locator('#btn-reset').click();
      await page.locator('.cc-min').first().fill('50');
      await page.waitForTimeout(100);

      const alertText = (await page.locator('#cc-neg-amort-alert').innerText()).trim().toLowerCase();
      check(alertText.includes('minimum payment warning'), true, 'negative amortization warning displays');
      check(alertText.includes('1 card'), true, 'warning counts 1 affected card');
    },
  },
];
