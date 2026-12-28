export const cases = [
  {
    kind: 'normal',
    name: 'post-tax 20% tip split equally between 2 people',
    async run({ page, check, capture }) {
      await page.locator('#tip-bill').fill('100');
      await page.locator('#tip-tax-rate').fill('10');
      await page.locator('#tip-pre-tax').uncheck();
      await page.locator('#tip-percent').fill('20');
      await page.locator('#tip-split').fill('2');
      await capture?.('input', page.locator('#tip-bill'));
      check((await page.locator('#res-tax').innerText()).trim(), '$10.00', '10% tax on $100 is $10.00');
      check((await page.locator('#res-tip').innerText()).trim(), '$22.00', '20% post-tax tip on $110 is $22.00');
      check((await page.locator('#res-total').innerText()).trim(), '$132.00', 'total bill is $132.00');
      check((await page.locator('#res-per-person').innerText()).trim(), '$66.00', 'per person split is $66.00');
      await capture?.('result', page.locator('#res-total'));
    }
  },
  {
    kind: 'normal',
    name: 'pre-tax 15% tip calculation with tax excluded from tip base',
    async run({ page, check }) {
      await page.locator('#tip-bill').fill('100');
      await page.locator('#tip-tax-rate').fill('10');
      await page.locator('#tip-pre-tax').check();
      await page.locator('#tip-percent').fill('15');
      await page.locator('#tip-split').fill('1');
      check((await page.locator('#res-tip').innerText()).trim(), '$15.00', '15% pre-tax tip on $100 is $15.00');
      check((await page.locator('#res-total').innerText()).trim(), '$125.00', 'total bill is $125.00');
    }
  },
  {
    kind: 'normal',
    name: 'itemized bill splitter allocates shared and personal dishes',
    async run({ page, check }) {
      await page.locator('#tip-tax-rate').fill('10');
      await page.locator('#tip-pre-tax').check();
      await page.locator('#tip-percent').fill('20');
      await page.locator('#tip-itemized-mode').check();
      // Default items: Shared $18 ($9 each), Main 1 $24 (Alex), Main 2 $28 (Jordan) => subtotal $70
      check((await page.locator('#res-subtotal').innerText()).trim(), '$70.00', 'itemized subtotal is $70.00');
      check((await page.locator('#res-tax').innerText()).trim(), '$7.00', '10% tax on $70 is $7.00');
      check((await page.locator('#res-tip').innerText()).trim(), '$14.00', '20% pre-tax tip on $70 is $14.00');
      check((await page.locator('#res-total').innerText()).trim(), '$91.00', 'itemized total is $91.00');
    }
  },
  {
    kind: 'invalid',
    name: 'negative bill clears stale outputs and recovers when fixed',
    async run({ page, check }) {
      await page.locator('#tip-bill').fill('-25');
      check((await page.locator('#res-total').innerText()).trim(), '—', 'stale total cleared on negative bill');
      check(await page.locator('#btn-copy').isDisabled(), true, 'copy button disabled on invalid input');
      await page.locator('#tip-bill').fill('50');
      await page.locator('#tip-tax-rate').fill('0');
      await page.locator('#tip-percent').fill('20');
      await page.locator('#tip-split').fill('1');
      check((await page.locator('#res-total').innerText()).trim(), '$60.00', 'recovers cleanly to $60.00');
    }
  },
  {
    kind: 'invalid',
    name: 'out-of-range tax rate shows error and clears output',
    async run({ page, check }) {
      await page.locator('#tip-bill').fill('80');
      await page.locator('#tip-tax-rate').fill('150');
      check((await page.locator('#res-total').innerText()).trim(), '—', 'total cleared when tax > 100%');
      check(await page.locator('#btn-download').isDisabled(), true, 'download disabled on invalid tax rate');
      await page.locator('#tip-tax-rate').fill('8');
      check((await page.locator('#res-tax').innerText()).trim(), '$6.40', 'recovers cleanly with 8% tax');
    }
  },
  {
    kind: 'boundary',
    name: 'zero tip and round-up mode with reset',
    async run({ page, check }) {
      await page.locator('#tip-bill').fill('43.20');
      await page.locator('#tip-tax-rate').fill('0');
      await page.locator('#tip-percent').fill('0');
      await page.locator('#tip-round').check();
      await page.locator('#tip-split').fill('2');
      check((await page.locator('#res-total').innerText()).trim(), '$44.00', 'round up $43.20 to $44.00');
      check((await page.locator('#res-per-person').innerText()).trim(), '$22.00', 'split $44.00 between 2 is $22.00');
      await page.locator('#btn-reset').click();
      check((await page.locator('#tip-bill').inputValue()).trim(), '100', 'reset restores default bill 100');
    }
  },
  {
    kind: 'repeat',
    name: 'quick tip buttons switch percentage accurately',
    async run({ page, check }) {
      await page.locator('#tip-bill').fill('200');
      await page.locator('#tip-tax-rate').fill('0');
      await page.locator('.quick-tip[data-val="15"]').click();
      check((await page.locator('#res-tip').innerText()).trim(), '$30.00', '15% of $200 is $30.00');
      await page.locator('.quick-tip[data-val="25"]').click();
      check((await page.locator('#res-tip').innerText()).trim(), '$50.00', '25% of $200 is $50.00');
    }
  }
];
