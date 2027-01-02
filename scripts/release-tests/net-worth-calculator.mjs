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

const fields=['cash','invest','property','vehicles','other','cc','loan','mortgage','student','debt'];
async function setFields(page,values) {
  for(const [i,id] of fields.entries()) await page.locator('#nw-'+id).fill(String(values[i] ?? 0));
}
cases.push(
  {kind:'boundary', name:'exact cents and zero assets with debt', async run({page,check}) {
    await setFields(page,[0.1,0.2]);
    check(await page.locator('#res-assets').innerText(),'$0.30','cents sum exactly');
    check(await page.locator('#res-net').innerText(),'$0.30','net cents');
    await setFields(page,[0,0,0,0,0,0.25]);
    check(await page.locator('#res-ratio').innerText(),'N/A','zero assets with debt');
    check(await page.locator('#res-net').innerText(),'-$0.25','negative cents');
  }},
  {kind:'invalid', name:'maximum values and overflow or excess precision recovery', async run({page,check}) {
    await setFields(page,[1e12,1e12,1e12,1e12,1e12]);
    check(await page.locator('#res-assets').innerText(),'$5,000,000,000,000','safe maximum asset sum');
    await page.locator('#nw-cash').fill('1e308');
    check(await page.locator('#res-net').innerText(),'—','overflow clears output');
    await page.locator('#nw-cash').fill('0.001');
    check(await page.locator('#res-assets').innerText(),'—','excess precision clears output');
    await page.locator('#nw-cash').fill('0.01');
    check(await page.locator('#res-assets').innerText(),'$4,000,000,000,000.01','recover exact cent on large sum');
  }},
  {kind:'normal', name:'currency and all category breakdown rows', async run({page,check}) {
    await setFields(page,[15000,45000,0,12000,0,3000,8000]);
    await page.locator('#nw-currency').selectOption('EUR');
    check(await page.locator('#res-net').innerText(),'€61,000','currency format without conversion');
    check(await page.locator('#nw-breakdown tr').count(),10,'all ten categories');
    check(await page.locator('#nw-breakdown tr').first().locator('td').allInnerTexts(),['Cash & bank','Asset','€15,000','20.8%'],'independent asset share');
    await page.locator('#nw-currency').selectOption('INR');
    check(await page.locator('#res-net').innerText(),'₹61,000','INR remains same amount');
  }},
  {kind:'normal', name:'real clipboard and CSV contents with invalid output blocked', async run({page,context,baseURL,check}) {
    await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:baseURL});
    await page.locator('#nw-currency').selectOption('EUR');
    await page.locator('#btn-copy').click();
    await page.waitForFunction(()=>document.querySelector('#nw-status')?.textContent.includes('copied'));
    const copied=await page.evaluate(()=>navigator.clipboard.readText());
    check(copied.includes('Net worth: €61,000'),true,'actual clipboard content');
    const pending=page.waitForEvent('download');
    await page.locator('#btn-download').click();
    const dl=await pending;
    const fs=await import('node:fs/promises');
    const csv=await fs.readFile(await dl.path(),'utf8');
    check(dl.suggestedFilename(),'net-worth-summary.csv','actual filename');
    check(csv.includes('"Net worth","61000","","EUR"'),true,'actual CSV total');
    check(csv.includes('"Cash & bank","Asset","15000","EUR"'),true,'actual CSV input row');
    check(csv.split('\n').length,18,'full summary rows');
    await page.locator('#nw-cash').fill('');
    let downloads=0; page.on('download',()=>downloads++);
    await page.locator('#btn-copy').click();
    await page.locator('#btn-download').click();
    check(await page.locator('#nw-status').innerText(),"Cash & bank is empty. Enter 0 if it doesn't apply.",'invalid export remains blocked');
    check(await page.evaluate(()=>navigator.clipboard.readText()),copied,'invalid copy leaves clipboard unchanged');
    check(downloads,0,'no invalid download');
  }},
  {kind:'normal', name:'print action and actual Chromium PDF with invalid print blocked', async run({page,check}) {
    await page.evaluate(()=>{window.__printCalls=0; window.print=()=>window.__printCalls++;});
    await page.locator('#btn-print').click();
    check(await page.evaluate(()=>window.__printCalls),1,'print invokes browser boundary');
    await page.emulateMedia({media:'print'});
    check(await page.locator('#res-net').innerText(),'$61,000','correct printable result');
    check(await page.locator('#res-net').isVisible(),true,'result visible in print media');
    const pdf=await page.pdf({format:'A4'});
    check(pdf.subarray(0,5).toString(),'%PDF-','Chromium generated PDF');
    await page.emulateMedia({media:'screen'});
    await page.locator('#nw-cash').fill('');
    await page.locator('#btn-print').click();
    check(await page.evaluate(()=>window.__printCalls),1,'invalid print blocked');
  }}
);
export const featureCoverage={
  version:1,
  features:[
    {name:'Balances, net worth and liquid net worth',cases:[cases[0].name,cases[4].name,cases[5].name,cases[6].name]},
    {name:'Invalid values and boundaries',cases:[cases[1].name,cases[2].name,cases[3].name,cases[7].name]},
    {name:'Debt ratio and category shares',cases:[cases[4].name,cases[6].name,cases[8].name]},
    {name:'Currency format',cases:[cases[8].name]},
    {name:'Clipboard and CSV',cases:[cases[9].name]},
    {name:'Print',cases:[cases[10].name]},
    {name:'Reset',cases:[cases[5].name]}
  ],
  controls:[
    ...fields.map(id=>({selector:'#nw-'+id,cases:[cases[5].name]})),
    {selector:'#nw-currency',cases:[cases[8].name]},
    {selector:'#btn-copy',cases:[cases[9].name]},
    {selector:'#btn-download',cases:[cases[9].name]},
    {selector:'#btn-print',cases:[cases[10].name]},
    {selector:'#btn-reset',cases:[cases[5].name]}
  ]
};
