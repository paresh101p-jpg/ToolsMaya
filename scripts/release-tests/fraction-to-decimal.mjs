export const cases = [
  {
    kind: 'normal',
    name: 'fraction 3/8 converts to 0.375 in and 9.525 mm with simplified summary',
    async run({ page, check, capture }) {
      await page.locator('#frac-in').fill('3/8');
      await page.locator('#frac-prec').selectOption('64');
      await page.waitForTimeout(150);
      await capture?.('input', page.locator('#frac-in').locator('..'));

      const outText = (await page.locator('#frac-out').innerText()).trim();
      const summaryText = (await page.locator('#frac-summary-body').innerText()).trim();
      check(outText.includes('0.375'), true, '3/8 inch equals 0.375 decimal inches');
      check(summaryText.includes('9.525'), true, '0.375 * 25.4 = 9.525 mm in summary');
      check(summaryText.includes('3/8'), true, 'summary displays exact fraction 3/8');
      check(summaryText.includes('0.9525'), true, '9.525 mm equals 0.9525 cm');
      await capture?.('result', page.locator('#frac-out'));
    }
  },
  {
    kind: 'invalid',
    name: 'empty input clears outputs and recovers when a valid fraction is entered',
    async run({ page, check }) {
      await page.locator('#frac-in').fill('');
      await page.waitForTimeout(120);

      const msg = (await page.locator('#frac-msg').innerText()).trim().toLowerCase();
      const outText = (await page.locator('#frac-out').innerText()).trim();
      check(msg.includes('enter a fraction'), true, 'empty input shows clear prompt');
      check(outText, '', 'empty input clears stale conversion output');

      await page.locator('#frac-in').fill('1/2');
      await page.waitForTimeout(120);
      const recovered = (await page.locator('#frac-out').innerText()).trim();
      check(recovered.includes('0.5'), true, 'recovers to 0.5 in for 1/2');
      check(recovered.includes('12.7'), true, 'recovers to 12.7 mm for 1/2 in');
    }
  },
  {
    kind: 'invalid',
    name: 'zero denominator fraction shows error and recovers cleanly',
    async run({ page, check }) {
      await page.locator('#frac-in').fill('3/0');
      await page.waitForTimeout(120);

      const msg = (await page.locator('#frac-msg').innerText()).trim().toLowerCase();
      const outText = (await page.locator('#frac-out').innerText()).trim();
      check(msg.includes('zero'), true, 'rejects division by zero in fraction');
      check(outText, '', 'clears stale output on invalid denominator');

      await page.locator('#frac-in').fill('4/8');
      await page.waitForTimeout(120);
      const recovered = (await page.locator('#frac-out').innerText()).trim();
      check(recovered.includes('0.5'), true, 'recovers to 0.5 in for 4/8');
      check(recovered.includes('1/2'), true, 'simplifies 4/8 to 1/2');
    }
  },
  {
    kind: 'boundary',
    name: 'tape-measure mixed feet and inches converts accurately to decimal and mm',
    async run({ page, check }) {
      await page.locator('#frac-in').fill("2' 3 1/2\"");
      await page.waitForTimeout(150);

      const outText = (await page.locator('#frac-out').innerText()).trim();
      check(outText.includes('27.5'), true, "2' 3 1/2\" equals 27.5 inches");
      check(outText.includes('698.5'), true, '27.5 * 25.4 = 698.5 mm');
    }
  },
  {
    kind: 'normal',
    name: 'reverse converter maps 12.7 mm to nearest 1/2 inch with zero error',
    async run({ page, check }) {
      await page.locator('#frac-rev-in').fill('12.7');
      await page.locator('#frac-rev-unit').selectOption('mm');
      await page.locator('#frac-rev-den').selectOption('64');
      await page.waitForTimeout(150);

      const revOut = (await page.locator('#frac-rev-out').innerText()).trim();
      check(revOut.includes('1/2'), true, '12.7 mm maps exactly to 1/2 inch');
      check(revOut.includes('0.5'), true, 'reverse output shows 0.5 in');
    }
  },
  {
    kind: 'repeat',
    name: 'clear button resets input and removes previous results',
    async run({ page, check }) {
      await page.locator('#frac-in').fill('5/16');
      await page.waitForTimeout(120);
      check((await page.locator('#frac-out').innerText()).includes('0.3125'), true, '5/16 shows 0.3125 in before clear');

      await page.locator('#frac-clear').click();
      await page.waitForTimeout(120);
      check(await page.locator('#frac-in').inputValue(), '', 'clear button empties input field');
      check((await page.locator('#frac-out').innerText()).trim(), '', 'clear button removes previous output');
    }
  }
];
