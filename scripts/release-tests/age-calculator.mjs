export const cases = [
  {
    kind: 'normal',
    name: 'Calculates exact age and total days across leap years',
    async run({ page, check, capture }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('2000-01-15');
      await page.locator('#ac-asof').fill('2026-01-15');
      await capture?.('input', page.locator('#ac-inputs-age'));
      check((await page.locator('#res-years').innerText()).trim(), '26', 'years should be 26');
      check((await page.locator('#res-months').innerText()).trim(), '0', 'months should be 0');
      check((await page.locator('#res-days').innerText()).trim(), '0', 'days should be 0');
      check((await page.locator('#res-total-days').innerText()).trim(), '9,497', 'total days across 7 leap years');
      check((await page.locator('#res-hours').innerText()).trim(), '227,928', 'total hours matches 9497 * 24');
      await capture?.('result', page.locator('#ac-results-age'));
    }
  },
  {
    kind: 'normal',
    name: 'Date difference counts workdays and weekend days accurately',
    async run({ page, check }) {
      await page.locator('#ac-mode-diff').click();
      await page.locator('#ac-from').fill('2025-01-01');
      await page.locator('#ac-to').fill('2025-01-10');
      await page.locator('#ac-exclude-weekends').check();
      check((await page.locator('#res-diff-days').innerText()).trim(), '9', 'calendar difference is 9 days');
      check((await page.locator('#res-weeks').innerText()).trim(), '1', 'full weeks is 1');
      check((await page.locator('#res-workdays').innerText()).trim(), '8', 'inclusive Mon-Fri count Jan 1-10 2025 is 8');
      check((await page.locator('#res-weekends').innerText()).trim(), '2', 'inclusive Sat-Sun count Jan 1-10 2025 is 2');
    }
  },
  {
    kind: 'invalid',
    name: 'Rejects future birthdate and blocks stale copy',
    async run({ page, check }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('2099-01-01');
      await page.locator('#ac-asof').fill('2026-01-15');
      check((await page.locator('#res-years').innerText()).trim(), '--', 'years cleared on future birthdate');
      check((await page.locator('#res-total-days').innerText()).trim(), '--', 'total days cleared on future birthdate');
      const statusText = (await page.locator('#ac-status').innerText()).trim();
      check(statusText.includes('future'), true, 'status explains future birthdate error');
      await page.locator('#btn-copy').click();
      const copyStatus = (await page.locator('#ac-status').innerText()).trim();
      check(copyStatus.includes('valid dates'), true, 'copy button refuses invalid state');
    }
  },
  {
    kind: 'invalid',
    name: 'Rejects inverted date range and recovers on valid update',
    async run({ page, check }) {
      await page.locator('#ac-mode-diff').click();
      await page.locator('#ac-from').fill('2025-05-10');
      await page.locator('#ac-to').fill('2025-05-01');
      check((await page.locator('#res-diff-days').innerText()).trim(), '--', 'diff cleared when From > To');
      check((await page.locator('#ac-status').innerText()).includes('after To date'), true, 'shows inverted range error');
      await page.locator('#ac-to').fill('2025-05-15');
      check((await page.locator('#res-diff-days').innerText()).trim(), '5', 'recovers to 5 days when fixed');
    }
  },
  {
    kind: 'boundary',
    name: 'Compare mode handles identical birthdates and custom names',
    async run({ page, check }) {
      await page.locator('#ac-mode-compare').click();
      await page.locator('#ac-name-a').fill('Maya');
      await page.locator('#ac-name-b').fill('Alex');
      await page.locator('#ac-birthdate-a').fill('1995-06-20');
      await page.locator('#ac-birthdate-b').fill('1995-06-20');
      check((await page.locator('#res-cmp-older').innerText()).trim(), 'Same age', 'equal birthdates show Same age');
      check((await page.locator('#res-cmp-days-apart').innerText()).trim(), '0', 'equal birthdates are 0 days apart');
      await page.locator('#ac-birthdate-b').fill('1994-06-20');
      check((await page.locator('#res-cmp-older').innerText()).trim(), 'Alex', 'older label uses custom name');
      check((await page.locator('#res-cmp-days-apart').innerText()).trim(), '365', 'one non-leap year is 365 days apart');
    }
  },
  {
    kind: 'repeat',
    name: 'Clear resets state and leap-day recalculation succeeds',
    async run({ page, check }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('2020-02-29');
      await page.locator('#ac-asof').fill('2024-03-01');
      check((await page.locator('#res-total-days').innerText()).trim(), '1,462', 'leap day to 2024-03-01 is 1462 days');
      await page.locator('#btn-reset').click();
      check((await page.locator('#ac-birthdate').inputValue()).trim(), '', 'birthdate input cleared');
      check((await page.locator('#res-years').innerText()).trim(), '--', 'years output cleared');
      await page.locator('#ac-birthdate').fill('2020-02-29');
      await page.locator('#ac-asof').fill('2024-03-01');
      check((await page.locator('#res-years').innerText()).trim(), '4', 're-entry produces 4 years');
    }
  }
];
