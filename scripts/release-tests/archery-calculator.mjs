export const cases = [
  {
    kind: 'normal',
    name: 'FITA 70m two-end scoring computes exact total, average, X count, and misses',
    async run({ page, check, capture }) {
      await page.locator('#arch-round').selectOption('FITA');
      await page.locator('#arch-end-size').fill('6');
      await page.locator('#arch-wind').fill('0');
      await page.locator('#arch-scores').fill('X 10 9 9 8 7, 10 9 8 8 7 M');
      await page.locator('#arch-calc').click();
      await page.waitForTimeout(150);
      await capture?.('input', page.locator('#arch-scores').locator('..'));

      const outText = (await page.locator('#arch-output').innerText()).trim();
      const msgText = (await page.locator('#arch-msg').innerText()).trim();
      check(outText.includes('95 / 120'), true, 'total equals 95 out of 120 for 12 arrows');
      check(outText.includes('7.92'), true, 'average per arrow equals 95 / 12 = 7.92');
      check(outText.includes('3 (1)'), true, 'tracks 3 ten-plus-X and 1 X');
      check(outText.includes('11 / 1'), true, 'tracks 11 hits and 1 miss');
      check(outText.includes('720'), true, 'FITA 70m round max is 720');
      check(msgText.includes('12 arrows across 2 ends'), true, 'status reports 12 arrows across 2 ends');
      await capture?.('result', page.locator('#arch-output'));
    }
  },
  {
    kind: 'normal',
    name: 'Indoor 18m preset with positive wind/handicap adjustment updates totals',
    async run({ page, check }) {
      await page.locator('#arch-round').selectOption('INDOOR18');
      await page.locator('#arch-wind').fill('5');
      await page.locator('#arch-scores').fill('X X 10 9 9 9');
      await page.locator('#arch-calc').click();
      await page.waitForTimeout(120);

      const outText = (await page.locator('#arch-output').innerText()).trim();
      check(outText.includes('57 / 60'), true, 'raw total is 57 out of 60');
      check(outText.includes('62 (+5)'), true, 'adjusted total adds +5 for 62');
      check(outText.includes('600'), true, 'Indoor 18m round max is 600');
      check(outText.includes('95.0%'), true, 'percentage equals 57 / 60 = 95.0%');
    }
  },
  {
    kind: 'invalid',
    name: 'empty arrow list clears stale results and recovers cleanly',
    async run({ page, check }) {
      await page.locator('#arch-scores').fill('10 9 8');
      await page.locator('#arch-calc').click();
      await page.locator('#arch-scores').fill('   ');
      await page.locator('#arch-calc').click();
      await page.waitForTimeout(120);

      const msgText = (await page.locator('#arch-msg').innerText()).trim().toLowerCase();
      const outText = (await page.locator('#arch-output').innerText()).trim();
      check(msgText.includes('enter at least one arrow'), true, 'empty input shows clear prompt');
      check(outText, '', 'clears stale results when input is empty');

      await page.locator('#arch-scores').fill('10 10 9');
      await page.locator('#arch-calc').click();
      const recovered = (await page.locator('#arch-output').innerText()).trim();
      check(recovered.includes('29 / 30'), true, 'recovers to 29 / 30 after valid entry');
    }
  },
  {
    kind: 'invalid',
    name: 'out-of-range arrow token rejects calculation and clears output',
    async run({ page, check }) {
      await page.locator('#arch-scores').fill('X 11 9');
      await page.locator('#arch-calc').click();
      await page.waitForTimeout(120);

      const msgText = (await page.locator('#arch-msg').innerText()).trim();
      const outText = (await page.locator('#arch-output').innerText()).trim();
      check(msgText.includes('Invalid arrow value "11"'), true, 'rejects invalid arrow value 11');
      check(outText, '', 'clears stale output on invalid arrow token');

      await page.locator('#arch-scores').fill('X 10 9');
      await page.locator('#arch-calc').click();
      const recovered = (await page.locator('#arch-output').innerText()).trim();
      check(recovered.includes('29 / 30'), true, 'recovers cleanly once valid scores are entered');
    }
  },
  {
    kind: 'boundary',
    name: 'all misses and all Xs boundary scores calculate exact percentages',
    async run({ page, check }) {
      await page.locator('#arch-round').selectOption('CUSTOM');
      await page.locator('#arch-wind').fill('0');
      await page.locator('#arch-scores').fill('M M M');
      await page.locator('#arch-calc').click();
      let outText = (await page.locator('#arch-output').innerText()).trim();
      check(outText.includes('0 / 30'), true, 'three misses equal 0 / 30');
      check(outText.includes('0.0%'), true, 'three misses equal 0.0%');
      check(outText.includes('0 / 3'), true, 'tracks 0 hits and 3 misses');

      await page.locator('#arch-scores').fill('X X X');
      await page.locator('#arch-calc').click();
      outText = (await page.locator('#arch-output').innerText()).trim();
      check(outText.includes('30 / 30'), true, 'three Xs equal 30 / 30');
      check(outText.includes('100.0%'), true, 'three Xs equal 100.0%');
      check(outText.includes('3 (3)'), true, 'tracks 3 ten-plus-X and 3 X');
    }
  },
  {
    kind: 'repeat',
    name: 'keypad entry, undo, and clear reset state deterministically',
    async run({ page, check }) {
      await page.locator('#arch-clear').click();
      await page.locator('button[data-arrow-token="X"]').click();
      await page.locator('button[data-arrow-token="9"]').click();
      await page.locator('button[data-arrow-token="8"]').click();
      let outText = (await page.locator('#arch-output').innerText()).trim();
      check(outText.includes('27 / 30'), true, 'keypad X + 9 + 8 totals 27 / 30');

      await page.locator('#arch-undo').click();
      outText = (await page.locator('#arch-output').innerText()).trim();
      check(outText.includes('19 / 20'), true, 'undo removes 8 leaving 19 / 20');

      await page.locator('#arch-clear').click();
      const clearedOut = (await page.locator('#arch-output').innerText()).trim();
      const clearedVal = await page.locator('#arch-scores').inputValue();
      check(clearedOut, '', 'clear removes calculated results');
      check(clearedVal, '', 'clear empties arrow score input');
    }
  }
];
