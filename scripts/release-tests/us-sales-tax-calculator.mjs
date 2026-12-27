export const cases = [
  {
    name: 'Washington WA 6.5% exclusive tax with local rates',
    kind: 'normal',
    async run({ page, check, capture }) {
      await page.selectOption('#st-state', 'WA');
      await page.fill('#st-county', '1.0');
      await page.fill('#st-city', '1.0');
      await page.selectOption('#st-mode', 'exclusive');
      await page.fill('#st-price', '100');
      await capture?.('input', page.locator('#section-single'));

      check(await page.textContent('#res-net'), '$100.00', 'Net subtotal should be $100.00');
      check(await page.textContent('#res-tax'), '$8.50', 'Combined 8.5% WA tax on $100 should be $8.50');
      check(await page.textContent('#res-gross'), '$108.50', 'Gross total should be $108.50');
      check(await page.textContent('#res-rate'), '8.5%', 'Effective rate should be 8.5%');
      await capture?.('result', page.locator('#res-gross').locator('..').locator('..'));
    }
  },
  {
    name: 'Reverse tax-inclusive extraction mode',
    kind: 'boundary',
    async run({ page, check }) {
      await page.selectOption('#st-state', 'WA');
      await page.fill('#st-county', '1.0');
      await page.fill('#st-city', '1.0');
      await page.selectOption('#st-mode', 'inclusive');
      await page.fill('#st-price', '108.50');

      check(await page.textContent('#res-net'), '$100.00', 'Pre-tax net should be $100.00');
      check(await page.textContent('#res-tax'), '$8.50', 'Extracted tax should be $8.50');
      check(await page.textContent('#res-gross'), '$108.50', 'Gross total stays $108.50');
    }
  },
  {
    name: 'Multi-item cart with mixed taxable and exempt items',
    kind: 'repeat',
    async run({ page, check }) {
      await page.click('#tab-cart');
      await page.selectOption('#st-state', 'CA');
      await page.fill('#st-county', '0');
      await page.fill('#st-city', '0');
      await page.selectOption('#st-mode', 'exclusive');

      // Default cart: $100 taxable + $25 exempt at 7.25%
      check(await page.textContent('#res-net'), '$125.00', 'Cart net subtotal should be $125.00');
      check(await page.textContent('#res-tax'), '$7.25', 'Tax should only apply to $100 taxable item');
      check(await page.textContent('#res-gross'), '$132.25', 'Cart gross total should be $132.25');
    }
  },
  {
    name: 'State reference table search and click-to-select',
    kind: 'normal',
    async run({ page, check }) {
      await page.click('#tab-single');
      await page.fill('#st-table-search', 'Oregon');
      const rows = await page.locator('#rate-table tr').count();
      check(rows, 1, 'Search for Oregon should filter to 1 row');
      await page.locator('#rate-table tr').first().click();
      check(await page.inputValue('#st-state'), 'OR', 'Clicking Oregon row should select OR');
      check(await page.textContent('#res-tax'), '$0.00', 'Oregon has 0% state sales tax');
    }
  },
  {
    name: 'Invalid empty amount clears outputs and shows alert',
    kind: 'invalid',
    async run({ page, check }) {
      await page.click('#tab-single');
      await page.fill('#st-price', '');
      const visible = await page.locator('#st-error').isVisible();
      check(visible, true, 'Error banner should be visible for empty amount');
      check(await page.textContent('#res-gross'), '—', 'Stale gross total must be cleared');
      check(await page.locator('#btn-copy').isDisabled(), true, 'Copy button should be disabled when invalid');
    }
  },
  {
    name: 'Invalid negative county rate recovers cleanly',
    kind: 'invalid',
    async run({ page, check }) {
      await page.fill('#st-price', '100');
      await page.selectOption('#st-state', 'TX');
      await page.fill('#st-county', '-1');
      check(await page.locator('#st-error').isVisible(), true, 'Error banner should show for negative county rate');
      check(await page.textContent('#res-tax'), '—', 'Tax output must be cleared when invalid');

      // Recover
      await page.fill('#st-county', '1');
      check(await page.locator('#st-error').isVisible(), false, 'Error banner should hide after recovery');
      check(await page.textContent('#res-tax'), '$7.25', 'TX 6.25% + 1% county on $100 should be $7.25');
    }
  }
];
