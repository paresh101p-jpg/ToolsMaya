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
      check(msg.includes('between 1 and 100'), true, 'validation explains weight range');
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
    name: 'Clear all restores 4 blank default courses with 3 credits each',
    async run({ page, check }) {
      await page.locator('button[data-gpa-mode="gpa"]').click();
      await page.locator('#gpa-add').click();
      check(await page.locator('#gpa-rows .gpa-row').count(), 5, 'add course creates 5th row');

      await page.locator('#gpa-clear').click();
      await page.waitForTimeout(100);
      check(await page.locator('#gpa-rows .gpa-row').count(), 4, 'clear restores 4 rows');
      check(await page.locator('#gpa-rows .gpa-row').nth(0).locator('.gpa-course').inputValue(), '', 'course name is cleared');
      check(await page.locator('#gpa-rows .gpa-row').nth(0).locator('.gpa-credit').inputValue(), '3', 'credits reset to 3');
    }
  }
];
