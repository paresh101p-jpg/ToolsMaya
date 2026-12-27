// Independently computed 2026 IRS fixtures: Rev. Proc. 2025-32 Tables 1-3, IRC §24, Pub. 15, Topic 751.
// Expected values use exact bracket math and Intl en-US half-up currency rounding.
export const cases = [
  {
    kind: 'normal',
    name: '2026 single 95000 with one child applies 16100 deduction and 2200 CTC',
    async run({ page, check, capture }) {
      await page.locator('#it-status').selectOption('single');
      await page.locator('#it-income').fill('95000');
      await page.locator('#it-contrib').fill('0');
      await page.locator('#it-kids').fill('1');
      await page.locator('#it-otherdep').fill('0');
      await page.locator('#it-withheld').fill('0');
      await page.locator('#it-state').selectOption('');
      await page.locator('#it-stg').fill('0');
      await page.locator('#it-ltcg').fill('0');
      await page.locator('#it-qdiv').fill('0');
      await capture?.('input', page.locator('#it-income').locator('xpath=ancestor::section[1]'));

      check(await page.locator('#res-taxable').innerText(), '$78,900', '95,000 minus 16,100 standard deduction');
      check(await page.locator('#res-tax').innerText(), '$12,070', '2026 single Table 3 brackets on 78,900 taxable');
      check(await page.locator('#res-credits').innerText(), '$2,200', '2026 Child Tax Credit per child');
      check(await page.locator('#res-net-tax').innerText(), '$9,870', '12,070 minus 2,200 credit');
      check(await page.locator('#res-fica').innerText(), '$7,268', '6.2% SS plus 1.45% Medicare on 95,000');
      check(await page.locator('#res-combined-tax').innerText(), '$17,138', 'net ordinary plus FICA');
      check(await page.locator('#res-refund').innerText(), '−$17,138', 'zero withholding leaves 17,138 owed');
      check((await page.locator('#it-status-msg').innerText()).includes('Effective rate: 10.4%'), true, 'effective rate 9,870 / 95,000');
      await capture?.('result', page.locator('#res-taxable').locator('xpath=ancestor::section[1]'));
    }
  },
  {
    kind: 'normal',
    name: 'married 260000 with two children, both 65+, and California tax',
    async run({ page, check }) {
      await page.locator('#it-status').selectOption('married');
      await page.locator('#it-income').fill('260000');
      await page.locator('#it-contrib').fill('10000');
      await page.locator('#it-age65').check();
      await page.locator('#it-spouse65').check();
      await page.locator('#it-kids').fill('2');
      await page.locator('#it-withheld').fill('30000');
      await page.locator('#it-state').selectOption('CA');
      await page.locator('#it-stg').fill('5000');
      await page.locator('#it-ltcg').fill('20000');
      await page.locator('#it-qdiv').fill('2000');

      check(await page.locator('#res-taxable').innerText(), '$214,500', '250,000 AGI minus 32,200 minus 2 x 1,650');
      check(await page.locator('#res-credits').innerText(), '$4,400', '2 children x 2,200 CTC');
      check(await page.locator('#res-net-tax').innerText(), '$32,276', '36,676 tax before credits minus 4,400');
      check(await page.locator('#res-fica').innerText(), '$15,299', 'SS capped at 184,500 plus 0.9% over 250,000');
      check(await page.locator('#res-cg').innerText(), '$4,500', '5,000 short-term at 24% plus 22,000 preferential at 15%');
      check(await page.locator('#res-state-tax').innerText(), '$19,949', '9.3% approximate California rate on 214,500');
      check(await page.locator('#res-combined-tax').innerText(), '$72,024', 'federal, FICA and state total');
      check(await page.locator('#res-refund').innerText(), '−$42,024', '30,000 withheld against 72,024 total');
    }
  },
  {
    kind: 'normal',
    name: 'high-income single capital gains use 2026 20% ceiling and NIIT',
    async run({ page, check }) {
      await page.locator('#it-status').selectOption('single');
      await page.locator('#it-income').fill('700000');
      await page.locator('#it-contrib').fill('0');
      await page.locator('#it-age65').uncheck();
      await page.locator('#it-spouse65').uncheck();
      await page.locator('#it-kids').fill('0');
      await page.locator('#it-withheld').fill('0');
      await page.locator('#it-state').selectOption('');
      await page.locator('#it-stg').fill('0');
      await page.locator('#it-ltcg').fill('100000');
      await page.locator('#it-qdiv').fill('10000');

      check(await page.locator('#res-taxable').innerText(), '$683,900', '700,000 minus 16,100');
      check(await page.locator('#res-net-tax').innerText(), '$209,000', '2026 single Table 3 top ordinary brackets');
      check(await page.locator('#res-marginal').innerText(), '37%', 'top ordinary bracket applies over 640,600');
      check(await page.locator('#res-cg').innerText(), '$26,180', '110,000 gains at 20% plus 4,180 NIIT');
      check(await page.locator('#res-fica').innerText(), '$26,089', '184,500 SS cap plus 0.9% additional Medicare');
      check(await page.locator('#res-combined-tax').innerText(), '$261,269', 'ordinary, preferential, NIIT and FICA');
      const brackets = await page.locator('#brk-table').innerText();
      check(brackets.includes('Over $640,600'), true, 'top bracket label reads Over $640,600, not infinity');
    }
  },
  {
    kind: 'boundary',
    name: 'zero income and 49450 0% capital gains ceiling for 2026',
    async run({ page, check }) {
      await page.locator('#it-status').selectOption('single');
      await page.locator('#it-income').fill('0');
      await page.locator('#it-kids').fill('0');
      await page.locator('#it-stg').fill('0');
      await page.locator('#it-ltcg').fill('0');
      await page.locator('#it-qdiv').fill('0');
      check(await page.locator('#res-taxable').innerText(), '$0', 'zero income yields zero taxable income');
      check(await page.locator('#res-effective').innerText(), '0.0%', 'zero income yields 0.0% effective rate');

      await page.locator('#it-income').fill('60000');
      await page.locator('#it-ltcg').fill('5000');
      check(await page.locator('#res-taxable').innerText(), '$43,900', '60,000 minus 16,100');
      check(await page.locator('#res-net-tax').innerText(), '$5,020', '2026 ordinary tax on 43,900');
      check(await page.locator('#res-cg').innerText(), '$0', '5,000 gains fit inside 2026 49,450 0% ceiling');
    }
  },
  {
    kind: 'boundary',
    name: 'CTC phaseout rounds up each 1000 fraction above 200000',
    async run({ page, check }) {
      await page.locator('#it-status').selectOption('single');
      await page.locator('#it-income').fill('201500');
      await page.locator('#it-kids').fill('1');
      await page.locator('#it-ltcg').fill('0');
      check(await page.locator('#res-taxable').innerText(), '$185,400', '201,500 minus 16,100');
      check(await page.locator('#res-credits').innerText(), '$2,100', '2,200 less 100 for the two 1,000 fractions over 200,000');
      check(await page.locator('#res-net-tax').innerText(), '$34,994', '37,094 ordinary tax less 2,100 credit');
      check(await page.locator('#res-fica').innerText(), '$14,374', 'SS stays capped at 184,500 plus 0.9% over 200,000');

      await page.locator('#it-status').selectOption('hoh');
      await page.locator('#it-income').fill('50000');
      await page.locator('#it-kids').fill('0');
      await page.locator('#it-age65').check();
      check(await page.locator('#res-taxable').innerText(), '$23,800', '50,000 minus 24,150 minus 2,050 age addition');
      check(await page.locator('#res-net-tax').innerText(), '$2,502', '2026 head of household Table 2 brackets');
    }
  },
  {
    kind: 'invalid',
    name: 'blank income clears stale results and recovers cleanly',
    async run({ page, check }) {
      await page.locator('#it-income').fill('95000');
      await page.locator('#it-kids').fill('1');
      check(await page.locator('#res-taxable').innerText(), '$78,900', 'valid baseline before blanking income');

      await page.locator('#it-income').fill('');
      const msg = (await page.locator('#it-status-msg').innerText()).trim();
      check(msg.includes('Enter a non-negative number'), true, 'blank income shows clear validation warning');
      check(await page.locator('#res-taxable').innerText(), '$0', 'clears stale taxable income');
      check(await page.locator('#res-net-tax').innerText(), '$0', 'clears stale net federal tax');
      check(await page.locator('#brk-table').innerText(), '', 'clears stale bracket table');

      await page.locator('#it-income').fill('95000');
      check(await page.locator('#res-taxable').innerText(), '$78,900', 'recovers exact taxable income');
      check(await page.locator('#res-credits').innerText(), '$2,200', 'recovers 2026 CTC');
    }
  },
  {
    kind: 'invalid',
    name: 'negative income and fractional dependents are rejected and recover',
    async run({ page, check }) {
      await page.locator('#it-income').fill('-5000');
      let msg = (await page.locator('#it-status-msg').innerText()).trim();
      check(msg.includes('Enter a non-negative number'), true, 'negative income triggers validation warning');
      check(await page.locator('#res-combined-tax').innerText(), '$0', 'negative income cannot produce negative tax');

      await page.locator('#it-income').fill('95000');
      await page.locator('#it-kids').fill('1.5');
      msg = (await page.locator('#it-status-msg').innerText()).trim();
      check(msg.includes('whole numbers'), true, 'fractional dependent count triggers whole-number warning');
      check(await page.locator('#res-credits').innerText(), '$0', 'stale credit disappears during invalid entry');

      await page.locator('#it-kids').fill('1');
      check(await page.locator('#res-net-tax').innerText(), '$9,870', 'recovers exact 2026 net federal tax');
      check(await page.locator('#res-fica').innerText(), '$7,268', 'recovers exact 2026 FICA');
    }
  },
  {
    kind: 'repeat',
    name: 'clear, currency switch, and scenario comparison reproduce 2026 totals',
    async run({ page, check }) {
      await page.locator('#btn-reset').click();
      check(await page.locator('#res-taxable').innerText(), '$58,900', 'clear restores 75,000 single default minus 16,100');
      check(await page.locator('#res-net-tax').innerText(), '$7,670', 'default 75,000 single ordinary tax');

      await page.locator('#it-income').fill('95000');
      await page.locator('#it-kids').fill('1');
      await page.locator('#usfed-currency').selectOption('EUR');
      check(await page.locator('#res-taxable').innerText(), '€78,900', 'currency display switches to euro');
      check(await page.locator('#res-net-tax').innerText(), '€9,870', 'currency switch preserves exact tax math');
      await page.locator('#usfed-currency').selectOption('USD');

      await page.locator('#btn-toggle-compare').click();
      await page.locator('#btn-compare-copy').click();
      const table = await page.locator('#compare-table').innerText();
      check(table.includes('$9,870'), true, 'scenario B copies exact 2026 net ordinary tax');
      check(table.includes('$7,268'), true, 'scenario B copies exact 2026 FICA');
      check(table.includes('$0'), true, 'identical scenarios show zero difference');
    }
  }
];
