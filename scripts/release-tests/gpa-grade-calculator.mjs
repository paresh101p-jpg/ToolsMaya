export const cases = [
  {
    kind: 'normal',
    name: 'US 4.0 weighted GPA calculates exact credits, points and GPA',
    async run({ page, check, capture }) {
      const rows = page.locator('#gpa-rows .gpa-row');
      await page.locator('#gpa-scale').selectOption('us4');

      await rows.nth(0).locator('.gpa-course').fill('Calculus I');
      await rows.nth(0).locator('.gpa-credit').fill('4');
      await rows.nth(0).locator('.gpa-grade').selectOption('4');

      await rows.nth(1).locator('.gpa-course').fill('Biology');
      await rows.nth(1).locator('.gpa-credit').fill('3');
      await rows.nth(1).locator('.gpa-grade').selectOption('3.3');

      await rows.nth(2).locator('.gpa-course').fill('World History');
      await rows.nth(2).locator('.gpa-credit').fill('3');
      await rows.nth(2).locator('.gpa-grade').selectOption('3');

      await rows.nth(3).locator('.gpa-course').fill('English Comp');
      await rows.nth(3).locator('.gpa-credit').fill('2');
      await rows.nth(3).locator('.gpa-grade').selectOption('3.7');

      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#gpa-panel').locator('xpath=child::div[1]'));

      // Independent math: (4*4.0 + 3*3.3 + 3*3.0 + 2*3.7) / 12 = 42.3 / 12 = 3.525 -> 3.53
      check((await page.locator('#gpa-value').innerText()).trim(), '3.53', 'weighted GPA is 3.53');
      check((await page.locator('#gpa-credits').innerText()).trim(), '12', 'total credits is 12');
      check((await page.locator('#gpa-points').innerText()).trim(), '42.30', 'weighted points is 42.30');
      check((await page.locator('#gpa-us').innerText()).trim(), '3.53', 'US 4.0 equivalent is 3.53');
      await capture?.('result', page.locator('#gpa-panel'));
    }
  },
  {
    kind: 'invalid',
    name: 'Final grade weight of 0 shows validation error and placeholder',
    async run({ page, check }) {
      await page.locator('button[data-gpa-mode="final"]').click();
      await page.locator('#fg-current').fill('88');
      await page.locator('#fg-desired').fill('90');
      await page.locator('#fg-weight').fill('0');
      await page.waitForTimeout(100);
      check((await page.locator('#fg-result').innerText()).trim(), '—', 'invalid weight shows placeholder');
      const msg = (await page.locator('#fg-msg').innerText()).toLowerCase();
      check(msg.includes('greater than 0%')&&msg.includes('at most 100%'), true, 'validation explains weight range');
    }
  },
  {
    kind: 'boundary',
    name: 'Final grade and unreachable target GPA compute exact boundary outputs',
    async run({ page, check }) {
      // Final exam: (90 - 95*0.8) / 0.2 = 70.0%
      await page.locator('button[data-gpa-mode="final"]').click();
      await page.locator('#fg-current').fill('95');
      await page.locator('#fg-desired').fill('90');
      await page.locator('#fg-weight').fill('20');
      await page.waitForTimeout(100);
      check((await page.locator('#fg-result').innerText()).trim(), '70.0%', 'needed final exam score is 70.0%');

      // Target GPA: (3.5*(60+30) - 3.0*60) / 30 = 4.50 (unreachable above 4.0)
      await page.locator('button[data-gpa-mode="target"]').click();
      await page.locator('#tg-scale').selectOption('us4');
      await page.locator('#tg-current').fill('3.0');
      await page.locator('#tg-credits').fill('60');
      await page.locator('#tg-target').fill('3.5');
      await page.locator('#tg-upcoming').fill('30');
      await page.waitForTimeout(100);
      check((await page.locator('#tg-result').innerText()).trim(), '4.50', 'target GPA displays needed 4.50');
      const tgMsg = (await page.locator('#tg-msg').innerText()).toLowerCase();
      check(tgMsg.includes('not reachable'), true, 'message flags GPA above 4.0 maximum');
    }
  },
  {
    kind: 'repeat',
    name: 'Clear resets grades and disables stale results; add/remove still works',
    async run({ page, check }) {
      await page.locator('button[data-gpa-mode="gpa"]').click();
      await page.locator('.gpa-grade').first().selectOption('4');
      check(await page.locator('#gpa-value').innerText(),'4.00','grade produces a result');
      await page.locator('#gpa-add').click();
      check(await page.locator('#gpa-rows .gpa-row').count(), 5, 'add course creates 5th row');

      await page.locator('#gpa-clear').click();
      await page.waitForTimeout(100);
      check(await page.locator('#gpa-rows .gpa-row').count(), 4, 'clear restores 4 rows');
      check(await page.locator('#gpa-rows .gpa-row').nth(0).locator('.gpa-course').inputValue(), '', 'course name is cleared');
      check(await page.locator('#gpa-rows .gpa-row').nth(0).locator('.gpa-credit').inputValue(), '3', 'credits reset to 3');
      check(await page.locator('#gpa-value').innerText(),'—','no fictitious default GPA');
      check(await page.locator('.gpa-grade').first().inputValue(),'','grade reset');
      check(await page.locator('#gpa-copy').isDisabled(),true,'stale copy disabled');
      check(await page.locator('#gpa-print').isDisabled(),true,'stale print disabled');
      await page.locator('.gpa-grade').first().selectOption('3');
      check(await page.locator('#gpa-value').innerText(),'3.00','recalculate after reset');
      await page.locator('.gpa-remove').first().click();
      check(await page.locator('#gpa-value').innerText(),'—','remove clears result');
    }
  }, 
  {
    kind: 'boundary',
    name: 'Fractional credits, F, zero credits and blank grade are weighted correctly',
    async run({page,check}) {
      const credits=page.locator('.gpa-credit'), grades=page.locator('.gpa-grade');
      for(let i=0;i<4;i++) await credits.nth(i).fill(['3','4','1.5','0'][i]);
      for(let i=0;i<4;i++) await grades.nth(i).selectOption(['4','2','0','3'][i]);
      check(await page.locator('#gpa-value').innerText(),'2.35','20 / 8.5 = 2.35');
      check(await page.locator('#gpa-credits').innerText(),'8.5','F included; zero credits excluded');
      check(await page.locator('#gpa-points').innerText(),'20.00','exact weighted points');
      await grades.nth(2).selectOption('');
      check(await page.locator('#gpa-value').innerText(),'2.86','blank grade excluded; 20 / 7');
      await credits.nth(0).fill('-3');
      check(await page.locator('#gpa-value').innerText(),'—','invalid credit blocks calculation');
      check(await page.locator('#gpa-copy').isDisabled(),true,'invalid results cannot copy');
      await credits.nth(0).fill('3');
      check(await page.locator('#gpa-value').innerText(),'2.86','recover from invalid credit');
    }
  },
  {
    kind: 'normal',
    name: 'Ten-point and percentage scales convert each course before credit weighting',
    async run({page,check}) {
      const credits=page.locator('.gpa-credit'), grades=page.locator('.gpa-grade');
      await grades.nth(0).selectOption('4');
      await page.locator('#gpa-scale').selectOption('ten');
      check(await grades.nth(0).inputValue(),'','changing scale cannot reinterpret previous grade');
      check(await page.locator('#gpa-value').innerText(),'—','new scale needs grades');
      for(let i=0;i<4;i++) await credits.nth(i).fill(['3','4','1.5','0'][i]);
      for(let i=0;i<4;i++) await grades.nth(i).selectOption(['10','7','0','5'][i]);
      check(await page.locator('#gpa-value').innerText(),'6.82','58 / 8.5');
      check(await page.locator('#gpa-us').innerText(),'2.73','estimated converted 23.2 / 8.5');
      await page.locator('#gpa-scale').selectOption('pct');
      for(let i=0;i<4;i++) await grades.nth(i).selectOption(['93','73','0','83'][i]);
      check(await page.locator('#gpa-value').innerText(),'67.2%','571 / 8.5');
      check(await page.locator('#gpa-us').innerText(),'2.35','convert each class then weight: 20 / 8.5');
      check((await page.locator('#gpa-us-label').innerText()).toLowerCase().includes('estimated'),true,'conversion labeled as estimate');
      check((await page.locator('#gpa-msg').innerText()).includes('school policy'),true,'policy limitation visible');
    }
  },
  {
    kind: 'invalid',
    name: 'Final grade rejects empty and out-of-range values and recovers without stale copy',
    async run({page,check}) {
      await page.locator('button[data-gpa-mode="final"]').click();
      await page.locator('#fg-current').fill('82');
      await page.locator('#fg-desired').fill('85');
      await page.locator('#fg-weight').fill('40');
      check(await page.locator('#fg-result').innerText(),'89.5%','independent final math (85 - 82*0.6)/0.4');
      for(const v of ['','120','-1']){
        await page.locator('#fg-current').fill(v);
        check(await page.locator('#fg-result').innerText(),'—','invalid current '+v);
        check(await page.locator('#fg-copy').isDisabled(),true,'no stale clipboard result');
        check(await page.locator('#fg-print').isDisabled(),true,'no stale print result');
      }
      await page.locator('#fg-current').fill('82');
      await page.locator('#fg-desired').fill('101');
      check(await page.locator('#fg-result').innerText(),'—','reject out-of-range target');
      await page.locator('#fg-desired').fill('85');
      await page.locator('#fg-weight').fill('0.5');
      check(await page.locator('#fg-result').innerText(),'682.0%','valid fractional exam weight');
      await page.locator('#fg-weight').fill('100');
      check(await page.locator('#fg-result').innerText(),'85.0%','100% final equals target');
    }
  },
  {
    kind: 'invalid',
    name: 'Target GPA enforces scale ranges and rejects missing or negative credits',
    async run({page,check}) {
      await page.locator('button[data-gpa-mode="target"]').click();
      await page.locator('#tg-current').fill('3.2');
      await page.locator('#tg-credits').fill('45');
      await page.locator('#tg-target').fill('3.4');
      await page.locator('#tg-upcoming').fill('30');
      check(await page.locator('#tg-result').innerText(),'3.70','(3.4*75 - 3.2*45)/30');
      for(const v of ['','5','-0.2']){
        await page.locator('#tg-current').fill(v);
        check(await page.locator('#tg-result').innerText(),'—','invalid current GPA');
        check(await page.locator('#tg-copy').isDisabled(),true,'stale copy disabled');
      }
      await page.locator('#tg-current').fill('3.2');
      await page.locator('#tg-credits').fill('-1');
      check(await page.locator('#tg-result').innerText(),'—','negative earned credits');
      await page.locator('#tg-credits').fill('45');
      await page.locator('#tg-upcoming').fill('0');
      check(await page.locator('#tg-result').innerText(),'—','zero upcoming credits');
      await page.locator('#tg-upcoming').fill('30');
      check(await page.locator('#tg-result').innerText(),'3.70','recover after invalid input');
    }
  },
  {
    kind: 'repeat',
    name: 'Copy contains the active verified calculation rather than another mode',
    async run({page,check,context,baseURL}) {
      await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:baseURL});
      await page.locator('.gpa-grade').first().selectOption('4');
      await page.locator('#gpa-copy').click();
      const a=await page.evaluate(()=>navigator.clipboard.readText());
      check(a.includes('GPA (US 4.0 scale): 4.00')&&a.includes('Total credits: 3'),true,'copy is actual current GPA');
      await page.locator('button[data-gpa-mode="final"]').click();
      await page.locator('#fg-current').fill('95');
      await page.locator('#fg-desired').fill('90');
      await page.locator('#fg-weight').fill('20');
      await page.locator('#fg-copy').click();
      check((await page.evaluate(()=>navigator.clipboard.readText())).includes('Final exam score needed: 70.0%'),true,'copy actual final mode output');
      await page.locator('button[data-gpa-mode="gpa"]').click();
      await page.locator('#gpa-copy').click();
      check((await page.evaluate(()=>navigator.clipboard.readText())).includes('GPA (US 4.0 scale): 4.00'),true,'switching modes restores correct copy');
    }
  }
];
