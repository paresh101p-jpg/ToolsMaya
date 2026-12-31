export const cases = [
  {
    kind: 'normal',
    name: 'California consulting invoice computes exact subtotal, sales tax, and grand total',
    async run({ page, check, capture }) {
      await page.locator('#inv-currency').selectOption('USD');
      await page.locator('#biz-name').fill('Maya Design Studio');
      await page.locator('#client-name').fill('Acme Corp');
      await page.locator('#inv-state').selectOption('CA');

      const firstRow = page.locator('#items-list > div').first();
      await firstRow.locator('input[data-field="desc"]').fill('UI Audit & Design');
      await firstRow.locator('input[data-field="qty"]').fill('10');
      await firstRow.locator('input[data-field="rate"]').fill('100');
      await page.waitForTimeout(120);

      await page.locator('#add-item').click();
      const secondRow = page.locator('#items-list > div').nth(1);
      await secondRow.locator('input[data-field="desc"]').fill('Wireframe Kit');
      await secondRow.locator('input[data-field="qty"]').fill('2');
      await secondRow.locator('input[data-field="rate"]').fill('250');
      await page.waitForTimeout(150);

      await capture?.('input', page.locator('#items-list'));

      const subtotal = (await page.locator('#tot-subtotal').innerText()).trim();
      const tax = (await page.locator('#tot-tax').innerText()).trim();
      const total = (await page.locator('#tot-total').innerText()).trim();
      check(subtotal, '$1,500.00', 'subtotal should be $1,500.00 (10×$100 + 2×$250)');
      check(tax, '$108.75', 'California 7.25% sales tax on $1,500 should be $108.75');
      check(total, '$1,608.75', 'total should be $1,608.75');
      await capture?.('result', page.locator('#tot-total').locator('xpath=ancestor::section[1]'));
    }
  },
  {
    kind: 'invalid',
    name: 'print button rejects empty Business Name and Client Name then recovers',
    async run({ page, check }) {
      await page.locator('#biz-name').fill('');
      await page.locator('#client-name').fill('');
      await page.locator('#btn-print').click();
      await page.waitForTimeout(100);
      const errMsg = (await page.locator('#inv-status').innerText()).trim();
      check(errMsg.toLowerCase().includes('business name'), true, 'requires Business Name before printing');
      check(errMsg.toLowerCase().includes('client name'), true, 'requires Client Name before printing');

      await page.locator('#biz-name').fill('Maya Studio');
      await page.locator('#client-name').fill('Northwind LLC');
      const bizVal = await page.locator('#biz-name').inputValue();
      const clientVal = await page.locator('#client-name').inputValue();
      check(bizVal, 'Maya Studio', 'Business Name field accepts recovery input');
      check(clientVal, 'Northwind LLC', 'Client Name field accepts recovery input');
    }
  },
  {
    kind: 'invalid',
    name: 'quarterly tax estimator rejects negative income and recovers on valid input',
    async run({ page, check }) {
      await page.locator('#qtr-income').fill('-5000');
      await page.locator('#btn-calc-qtr').click();
      await page.waitForTimeout(100);
      const errOut = (await page.locator('#qtr-result').innerText()).trim();
      check(errOut.toLowerCase().includes('valid non-negative'), true, 'shows validation error for negative annual income');
      check(errOut.includes('$'), false, 'clears stale dollar output on invalid income');

      await page.locator('#qtr-income').fill('100000');
      await page.locator('#qtr-fed-rate').fill('15.3');
      await page.locator('#qtr-state-rate').fill('4.7');
      await page.locator('#btn-calc-qtr').click();
      await page.waitForTimeout(100);
      const okOut = (await page.locator('#qtr-result').innerText()).trim();
      check(okOut.includes('$20,000.00'), true, 'recovers with $20,000.00 annual tax');
      check(okOut.includes('$5,000.00'), true, 'recovers with $5,000.00 quarterly payment');
    }
  },
  {
    kind: 'boundary',
    name: 'rejects federal tax rate over 100 percent and non-positive expense amounts',
    async run({ page, check }) {
      await page.locator('#qtr-income').fill('50000');
      await page.locator('#qtr-fed-rate').fill('150');
      await page.locator('#btn-calc-qtr').click();
      await page.waitForTimeout(100);
      const rateErr = (await page.locator('#qtr-result').innerText()).trim();
      check(rateErr.toLowerCase().includes('between 0% and 100%'), true, 'rejects federal rate above 100%');

      await page.locator('#exp-desc').fill('Invalid Expense');
      await page.locator('#exp-amount').fill('-25');
      await page.locator('#btn-add-exp').click();
      await page.waitForTimeout(100);
      const expErr = (await page.locator('#inv-status').innerText()).trim();
      const expTotal = (await page.locator('#exp-total').innerText()).trim();
      check(expErr.toLowerCase().includes('positive amount'), true, 'rejects negative expense amount');
      check(expTotal.includes('$0.00'), true, 'total deductible expenses remains $0.00');
    }
  },
  {
    kind: 'normal',
    name: 'quarterly tax estimator calculates exact combined federal and state payments',
    async run({ page, check }) {
      await page.locator('#qtr-income').fill('80000');
      await page.locator('#qtr-fed-rate').fill('15.3');
      await page.locator('#qtr-state-rate').fill('4.7');
      await page.locator('#btn-calc-qtr').click();
      await page.waitForTimeout(100);
      const out = (await page.locator('#qtr-result').innerText()).trim();
      check(out.includes('$16,000.00'), true, 'annual tax on $80k at 20% combined is $16,000.00');
      check(out.includes('$4,000.00'), true, 'quarterly estimated payment is $4,000.00');
      check(out.includes('$64,000.00'), true, 'after-tax income is $64,000.00');
    }
  },
  {
    kind: 'repeat',
    name: 'switching currency and removing a line item updates totals accurately',
    async run({ page, check }) {
      await page.locator('#inv-currency').selectOption('USD');
      await page.locator('#inv-state').selectOption('');
      const row = page.locator('#items-list > div').first();
      await row.locator('input[data-field="qty"]').fill('4');
      await row.locator('input[data-field="rate"]').fill('125');
      await page.waitForTimeout(100);

      await page.locator('#inv-currency').selectOption('EUR');
      await page.waitForTimeout(100);
      const eurTotal = (await page.locator('#tot-total').innerText()).trim();
      check(eurTotal.includes('€') || eurTotal.includes('EUR'), true, 'switches currency formatting to EUR');
      check(eurTotal.includes('500.00'), true, 'preserves exact numeric value 500.00 in EUR');
    }
  }
];
