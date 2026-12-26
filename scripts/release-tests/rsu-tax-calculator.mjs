export const cases = [
  {
    kind: 'normal',
    name: 'standard 100-share vest at 150 in zero-tax state computes exact federal FICA and sell-to-cover',
    async run({ page, check, capture }) {
      await page.locator('#rsu-shares').fill('100');
      await page.locator('#rsu-price').fill('150');
      await page.locator('#rsu-filing').selectOption('single');
      await page.locator('#rsu-federal-method').selectOption('supplemental-22');
      await page.locator('#rsu-state-rate').fill('0');
      await page.locator('#rsu-local-rate').fill('0');
      await page.locator('#rsu-ytd-wages').fill('120000');
      await page.locator('#rsu-marginal-fed').fill('32');
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#rsu-input-card'));

      check((await page.locator('#rsu-gross').innerText()).trim(), '$15,000.00', 'gross vest value');
      check((await page.locator('#rsu-total-tax').innerText()).trim(), '$4,447.50', 'total withholding with 22% federal and FICA');
      check((await page.locator('#rsu-net-value').innerText()).trim(), '$10,552.50', 'net value after tax');
      check((await page.locator('#rsu-shares-sold').innerText()).trim(), '30 sh', 'whole shares sold to cover');
      check((await page.locator('#rsu-shares-kept').innerText()).trim(), '70 sh', 'net shares kept');
      await capture?.('result', page.locator('#rsu-result-card'));
    },
  },
  {
    kind: 'boundary',
    name: 'YTD wages above 2026 Social Security cap trigger zero SS tax and Additional Medicare surcharge',
    async run({ page, check }) {
      await page.locator('#rsu-shares').fill('100');
      await page.locator('#rsu-price').fill('150');
      await page.locator('#rsu-filing').selectOption('single');
      await page.locator('#rsu-federal-method').selectOption('supplemental-22');
      await page.locator('#rsu-state-rate').fill('9.3');
      await page.locator('#rsu-local-rate').fill('0');
      await page.locator('#rsu-ytd-wages').fill('190000');
      await page.locator('#rsu-marginal-fed').fill('35');
      await page.waitForTimeout(100);

      check((await page.locator('#rsu-total-tax').innerText()).trim(), '$4,957.50', 'total tax with SS capped and CA 9.3%');
      check((await page.locator('#rsu-net-value').innerText()).trim(), '$10,042.50', 'net vest value after CA and Medicare');
      const tableText = (await page.locator('#rsu-breakdown-body').innerText()).trim();
      check(tableText.includes('$0.00'), true, 'Social Security row shows $0.00 when capped');
    },
  },
  {
    kind: 'boundary',
    name: 'vest exceeding 1M applies 22 percent below and 37 percent above threshold',
    async run({ page, check }) {
      await page.locator('#rsu-shares').fill('10000');
      await page.locator('#rsu-price').fill('120');
      await page.locator('#rsu-filing').selectOption('mfj');
      await page.locator('#rsu-federal-method').selectOption('supplemental-22');
      await page.locator('#rsu-state-rate').fill('5');
      await page.locator('#rsu-local-rate').fill('0');
      await page.locator('#rsu-ytd-wages').fill('200000');
      await page.locator('#rsu-marginal-fed').fill('37');
      await page.waitForTimeout(100);

      check((await page.locator('#rsu-gross').innerText()).trim(), '$1,200,000.00', '1.2M gross vest value');
      check((await page.locator('#rsu-total-tax').innerText()).trim(), '$381,750.00', 'split 22/37 federal + Medicare + 5% state');
      check((await page.locator('#rsu-net-value').innerText()).trim(), '$818,250.00', 'net value on 1.2M vest');
    },
  },
  {
    kind: 'normal',
    name: 'custom federal rate mode switches calculation and hides under-withholding alert when matched',
    async run({ page, check }) {
      await page.locator('#rsu-shares').fill('50');
      await page.locator('#rsu-price').fill('200');
      await page.locator('#rsu-filing').selectOption('hoh');
      await page.locator('#rsu-federal-method').selectOption('custom');
      await page.locator('#rsu-custom-fed').fill('24');
      await page.locator('#rsu-state-rate').fill('5');
      await page.locator('#rsu-local-rate').fill('0');
      await page.locator('#rsu-ytd-wages').fill('100000');
      await page.locator('#rsu-marginal-fed').fill('24');
      await page.waitForTimeout(100);

      check((await page.locator('#rsu-total-tax').innerText()).trim(), '$3,665.00', 'total tax using custom 24% federal rate');
      check((await page.locator('#rsu-net-value').innerText()).trim(), '$6,335.00', 'net value using custom 24% federal rate');
      check((await page.locator('#rsu-shares-sold').innerText()).trim(), '19 sh', 'shares sold to cover');
    },
  },
  {
    kind: 'invalid',
    name: 'empty or zero shares clears stale outputs disables exports and recovers on valid input',
    async run({ page, check }) {
      await page.locator('#rsu-shares').fill('0');
      await page.waitForTimeout(100);

      check((await page.locator('#rsu-gross').innerText()).trim(), '—', 'gross cleared on zero shares');
      check(await page.locator('#rsu-copy-btn').isDisabled(), true, 'copy button disabled on invalid shares');
      check(await page.locator('#rsu-csv-btn').isDisabled(), true, 'csv button disabled on invalid shares');

      await page.locator('#rsu-shares').fill('100');
      await page.locator('#rsu-price').fill('150');
      await page.locator('#rsu-state-rate').fill('0');
      await page.waitForTimeout(100);
      check((await page.locator('#rsu-gross').innerText()).trim(), '$15,000.00', 'gross recovers after valid shares');
      check(await page.locator('#rsu-copy-btn').isDisabled(), false, 'copy button re-enabled on recovery');
    },
  },
  {
    kind: 'invalid',
    name: 'negative YTD wages or out-of-range state rate shows error and clears stale results',
    async run({ page, check }) {
      await page.locator('#rsu-ytd-wages').fill('-5000');
      await page.waitForTimeout(100);

      check((await page.locator('#rsu-error').innerText()).includes('negative'), true, 'error message explains negative YTD wages');
      check((await page.locator('#rsu-net-value').innerText()).trim(), '—', 'net value cleared on negative YTD wages');

      await page.locator('#rsu-ytd-wages').fill('120000');
      await page.locator('#rsu-state-rate').fill('25');
      await page.waitForTimeout(100);
      check((await page.locator('#rsu-error').innerText()).includes('0% and 20%'), true, 'error message flags out-of-range state rate');
      check(await page.locator('#rsu-csv-btn').isDisabled(), true, 'csv button disabled on invalid state rate');
    },
  },
  {
    kind: 'repeat',
    name: 'reset button restores defaults and repeats exact calculation deterministically',
    async run({ page, check }) {
      await page.locator('#rsu-shares').fill('250');
      await page.locator('#rsu-state-rate').fill('9.3');
      await page.waitForTimeout(100);
      await page.locator('#rsu-reset-btn').click();
      await page.waitForTimeout(100);
      check((await page.locator('#rsu-gross').innerText()).trim(), '$15,000.00', 'reset restores $15,000 gross');
      check((await page.locator('#rsu-total-tax').innerText()).trim(), '$5,197.50', 'reset restores default 5% state total tax');
      check((await page.locator('#rsu-shares-sold').innerText()).trim(), '35 sh', 'reset restores 35 shares sold to cover');
    },
  },
];
