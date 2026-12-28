export const cases = [
  {
    name: 'Standard $25/hr 40h/wk Single 2026 federal and FICA calculation',
    kind: 'normal',
    async run({ page, check, capture }) {
      await page.click('#tab-hourly');
      await page.fill('#hr-rate', '25');
      await page.fill('#hr-weeks', '40');
      await page.fill('#hr-ot', '0');
      await page.fill('#hr-wks-yr', '52');
      await page.fill('#hr-pto', '0');
      await page.selectOption('#filing-status', 'single');
      await page.selectOption('#hr-state', '');
      await page.selectOption('#hr-freq', 'biweekly');
      await capture?.('input', page.locator('#section-inputs'));

      check(await page.textContent('#res-gross'), '$52,000', 'Annual gross for $25/hr × 40h × 52w should be $52,000');
      check(await page.textContent('#res-tax'), '$4,060', '2026 Single federal tax on $35,900 taxable should be $4,060');
      check(await page.textContent('#res-fica'), '$3,978', 'FICA (7.65%) on $52,000 should be $3,978');
      check(await page.textContent('#res-net-deduct'), '$43,962', 'Net take-home should be $43,962');
      check(await page.textContent('#res-paycheck'), '$1,691', 'Bi-weekly paycheck (26 periods) should be $1,691');
      await capture?.('result', page.locator('#section-results'));
    }
  },
  {
    name: 'Overtime 1.5x with Married Filing Jointly brackets',
    kind: 'normal',
    async run({ page, check }) {
      await page.click('#tab-hourly');
      await page.fill('#hr-rate', '30');
      await page.fill('#hr-weeks', '40');
      await page.fill('#hr-ot', '10');
      await page.fill('#hr-wks-yr', '52');
      await page.fill('#hr-pto', '0');
      await page.selectOption('#ot-mult', '1.5');
      await page.selectOption('#filing-status', 'married');
      await page.selectOption('#hr-state', '');

      check(await page.textContent('#res-regular'), '$62,400', 'Regular annual pay ($30 × 40 × 52) should be $62,400');
      check(await page.textContent('#res-ot'), '$23,400', 'Overtime annual pay ($45 × 10 × 52) should be $23,400');
      check(await page.textContent('#res-gross'), '$85,800', 'Gross annual pay should be $85,800');
      check(await page.textContent('#res-tax'), '$5,936', '2026 MFJ federal tax on $53,600 taxable should be $5,936');
      check(await page.textContent('#res-fica'), '$6,564', 'FICA on $85,800 should be $6,564');
    }
  },
  {
    name: 'Reverse Salary to Hourly lookup mode',
    kind: 'boundary',
    async run({ page, check }) {
      await page.click('#tab-reverse');
      await page.fill('#hr-target-salary', '60000');
      await page.fill('#hr-weeks', '40');
      await page.fill('#hr-ot', '0');
      await page.fill('#hr-wks-yr', '52');
      await page.fill('#hr-pto', '0');
      await page.fill('#hr-bonus', '0');
      await page.fill('#hr-commission', '0');

      check(await page.textContent('#res-hourly'), '$28.85/hr', '$60,000 / 2,080 hrs should equal $28.85/hr');
      check(await page.textContent('#res-gross'), '$60,000', 'Gross annual pay should match target $60,000');
    }
  },
  {
    name: 'Pre-tax 401(k) reduces federal taxable income',
    kind: 'repeat',
    async run({ page, check }) {
      await page.click('#tab-hourly');
      await page.fill('#hr-rate', '25');
      await page.fill('#hr-weeks', '40');
      await page.fill('#hr-ot', '0');
      await page.fill('#hr-wks-yr', '52');
      await page.fill('#hr-pto', '0');
      await page.selectOption('#filing-status', 'single');
      await page.fill('#hr-k401', '10');

      // 10% 401(k) = $5,200 → taxable = $52,000 - $5,200 - $16,100 = $30,700
      // fed = 10% * 12400 + 12% * 18300 = 1240 + 2196 = $3,436
      check(await page.textContent('#res-gross'), '$52,000', 'Gross remains $52,000');
      check(await page.textContent('#res-tax'), '$3,436', 'Pre-tax 10% 401(k) lowers federal tax from $4,060 to $3,436');
    }
  },
  {
    name: 'Invalid empty hourly rate clears outputs and shows alert',
    kind: 'invalid',
    async run({ page, check }) {
      await page.click('#tab-hourly');
      await page.fill('#hr-rate', '');

      check(await page.locator('#hr-error').isVisible(), true, 'Error banner should be visible for empty rate');
      check(await page.textContent('#res-gross'), '—', 'Stale gross total must be cleared');
      check(await page.locator('#btn-copy').isDisabled(), true, 'Copy button should be disabled when invalid');
    }
  },
  {
    name: 'Invalid negative weeks per year recovers cleanly on reset',
    kind: 'invalid',
    async run({ page, check }) {
      await page.fill('#hr-rate', '25');
      await page.fill('#hr-wks-yr', '-5');

      check(await page.locator('#hr-error').isVisible(), true, 'Error banner should show for negative weeks');
      check(await page.textContent('#res-paycheck'), '—', 'Paycheck output must be cleared when invalid');

      await page.click('#btn-reset');
      check(await page.locator('#hr-error').isVisible(), false, 'Reset should clear error banner');
      check(await page.textContent('#res-gross'), '$52,000', 'Reset should restore default $52,000 gross');
    }
  }
];
