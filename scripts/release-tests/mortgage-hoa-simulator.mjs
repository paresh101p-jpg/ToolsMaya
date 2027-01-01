export const cases = [
  {
    kind: 'normal',
    name: '30-year $400k home with 20% down projects exact payment and year-7 sell proceeds',
    async run({ page, check, capture }) {
      await page.locator('#m-price').fill('400000');
      await page.locator('#m-down').fill('80000');
      await page.locator('#m-rate').fill('6.5');
      await page.locator('#m-term').selectOption('360');
      await page.locator('#m-tax').fill('4800');
      await page.locator('#m-ins').fill('1500');
      await page.locator('#m-hoa').fill('150');
      await page.locator('#m-appreciation').fill('3');
      await page.locator('#m-sell-year').fill('7');
      await page.locator('#m-agent-fee').fill('5');
      await page.locator('#m-sell-costs').fill('2');
      await page.waitForTimeout(150);
      await capture?.('input', page.locator('#m-equity-inputs'));

      const hero = (await page.locator('#m-hero').innerText()).trim();
      const equity = (await page.locator('#m-equity-summary').innerText()).trim();
      const table = (await page.locator('#m-equity-table tbody').innerText()).trim();
      check(hero.includes('2,697.62'), true, 'monthly outflow is $2,697.62 ($2,022.62 P&I + $675 escrow)');
      check(equity.includes('$491,950'), true, 'year-7 home value is $491,950 at 3% annual appreciation');
      check(equity.includes('$168,181'), true, 'year-7 net if sold is $168,181 after 7% selling costs');
      check(table.includes('Year 7 · sell'), true, 'planned sell year is highlighted in the equity projection');
      await capture?.('result', page.locator('#m-equity-summary'));
      await capture?.('story-equity-table', page.locator('#m-equity-card'));
    }
  },
  {
    kind: 'invalid',
    name: 'empty home price shows validation error, disables CSV, and recovers',
    async run({ page, check }) {
      await page.locator('#m-price').fill('');
      await page.waitForTimeout(120);
      const alert = (await page.locator('#m-validation').innerText()).trim();
      const hero = (await page.locator('#m-hero').innerText()).trim();
      const csvDisabled = await page.locator('#m-csv').isDisabled();
      check(alert.toLowerCase().includes('enter a number'), true, 'empty price triggers clear validation message');
      check(hero === '' && csvDisabled, true, 'stale result is cleared and CSV export disabled');
      await page.locator('#m-price').fill('400000');
      await page.waitForTimeout(120);
      const recovered = (await page.locator('#m-hero').innerText()).trim();
      check(recovered.includes('2,697.62'), true, 'recovers exact monthly payment after valid input');
      check(!(await page.locator('#m-csv').isDisabled()), true, 'CSV export re-enables after recovery');
    }
  },
  {
    kind: 'invalid',
    name: 'down payment above home price stops stale equity output and recovers',
    async run({ page, check }) {
      await page.locator('#m-price').fill('400000');
      await page.locator('#m-down').fill('500000');
      await page.waitForTimeout(120);
      const alert = (await page.locator('#m-validation').innerText()).trim();
      const equity = (await page.locator('#m-equity-summary').innerText()).trim();
      check(alert.toLowerCase().includes('cannot exceed'), true, 'explains down payment cannot exceed home price');
      check(equity === '', true, 'stale equity snapshot is cleared');
      await page.locator('#m-down').fill('40000');
      await page.locator('#m-pmi').fill('0.5');
      await page.waitForTimeout(120);
      const recovered = (await page.locator('#m-summary').innerText()).trim();
      check(recovered.includes('360,000'), true, 'recovers with $360,000 loan amount');
      check(recovered.includes('/mo · $'), true, 'PMI appears with 10% down');
    }
  },
  {
    kind: 'boundary',
    name: '0% interest and negative appreciation report exact principal-only and negative net proceeds',
    async run({ page, check }) {
      await page.locator('#m-price').fill('300000');
      await page.locator('#m-down').fill('60000');
      await page.locator('#m-rate').fill('0');
      await page.locator('#m-term').selectOption('240');
      await page.locator('#m-tax').fill('0');
      await page.locator('#m-ins').fill('0');
      await page.locator('#m-hoa').fill('0');
      await page.locator('#m-extra').fill('0');
      await page.locator('#m-extra-yr').fill('0');
      await page.locator('#m-pmi').fill('0');
      await page.locator('#m-appreciation').fill('-10');
      await page.locator('#m-sell-year').fill('2');
      await page.waitForTimeout(120);
      const hero = (await page.locator('#m-hero').innerText()).trim();
      const equity = (await page.locator('#m-equity-summary').innerText()).trim();
      check(hero.includes('1,000.00'), true, '$240,000 at 0% over 20 years is exactly $1,000.00/mo');
      check(equity.includes('$243,000'), true, '2-year home value at -10% is $243,000');
      check(equity.includes('$9,990'), true, '2-year net if sold is $9,990 after $17,010 selling costs');
      await page.locator('#m-sell-year').fill('10');
      await page.waitForTimeout(120);
      const decade = (await page.locator('#m-equity-summary').innerText()).trim();
      check(decade.includes('-$15,396'), true, 'negative equity is shown honestly, never clamped to zero');
      check(decade.includes('-$22,719'), true, 'negative net if sold is shown honestly, never clamped to zero');
    }
  },
  {
    kind: 'normal',
    name: 'biweekly acceleration cuts payoff and raises projected sell proceeds',
    async run({ page, check }) {
      await page.locator('#m-price').fill('400000');
      await page.locator('#m-down').fill('80000');
      await page.locator('#m-rate').fill('6.5');
      await page.locator('#m-term').selectOption('360');
      await page.locator('#m-tax').fill('4800');
      await page.locator('#m-ins').fill('1500');
      await page.locator('#m-hoa').fill('150');
      await page.locator('#m-extra').fill('0');
      await page.locator('#m-extra-yr').fill('0');
      await page.locator('#m-pmi').fill('0.5');
      await page.locator('#m-appreciation').fill('3');
      await page.locator('#m-sell-year').fill('7');
      await page.locator('#m-agent-fee').fill('5');
      await page.locator('#m-sell-costs').fill('2');
      await page.locator('#m-view-biweekly').click();
      await page.waitForTimeout(150);
      const note = (await page.locator('#m-note').innerText()).trim();
      const equity = (await page.locator('#m-equity-summary').innerText()).trim();
      check(note.includes('290 payments'), true, 'biweekly payoff is 290 payments instead of 360');
      check(equity.includes('$186,050'), true, 'year-7 net if sold rises to $186,050 with faster payoff');
      check(await page.locator('#m-view-biweekly').evaluate(el => el.classList.contains('active')), true, 'biweekly mode stays visibly active');
    }
  },
  {
    kind: 'repeat',
    name: 'selling cost assumptions, schedule views and yearly view update projection consistently',
    async run({ page, check }) {
      await page.locator('#m-view-biweekly').click();
      await page.locator('#m-agent-fee').fill('6');
      await page.locator('#m-sell-costs').fill('3');
      await page.waitForTimeout(120);
      const equity = (await page.locator('#m-equity-summary').innerText()).trim();
      check(equity.includes('$176,211'), true, '9% total selling costs lower biweekly year-7 net proceeds to $176,211');
      await page.locator('#m-view-yearly').click();
      await page.waitForTimeout(100);
      const yearly = (await page.locator('#m-sched tbody').innerText()).trim();
      check(yearly.includes('Year 1'), true, 'yearly schedule view renders Year 1');
      await page.locator('#m-reset').click();
      await page.waitForTimeout(120);
      const reset = (await page.locator('#m-equity-summary').innerText()).trim();
      const note = (await page.locator('#m-note').innerText()).trim();
      check(reset.includes('$168,181'), true, 'reset restores default 5%/2% selling costs and year-7 net proceeds');
      check(note.includes('360 payments'), true, 'reset restores monthly payoff schedule');
      check((await page.locator('#m-equity-table tbody').innerText()).includes('Year 7 · sell'), true, 'reset projection keeps the sell year row');
    }
  }
];
