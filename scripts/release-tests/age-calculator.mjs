export const cases = [
  {
    kind: 'normal',
    name: 'exact age on 31st birthday with leap-year day count and zodiac',
    async run({ page, check, capture }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('1995-06-15');
      await page.locator('#ac-asof').fill('2026-06-15');
      // Recalculate after both dates are committed. A browser date input can emit
      // intermediate input events while its value is still being normalized.
      await page.locator('#ac-asof').dispatchEvent('change');
      await page.locator('#ac-birthdate').dispatchEvent('change');
      try {
        await page.waitForFunction(() => {
          const status = document.querySelector('#ac-status')?.textContent || '';
          const details = document.querySelector('#ac-birth-details')?.textContent || '';
          return status.includes('31 years') && details.includes('Born on Thursday (Gemini)') &&
            document.querySelector('#res-years')?.textContent?.trim() === '31';
        }, null, { timeout: 5000 });
      } catch (error) {
        const state = await page.evaluate(() => {
          const get = id => {
            const el = document.getElementById(id);
            if (!el) return { found: false };
            const rect = el.getBoundingClientRect();
            return { found: true, value: el.value ?? null, text: el.textContent?.slice(0, 400), visible: rect.width > 0 && rect.height > 0 };
          };
          return { url: location.href, title: document.title, readyState: document.readyState,
            birth: get('ac-birthdate'), asof: get('ac-asof'), mode: get('ac-mode-age'),
            status: get('ac-status'), birthDetails: get('ac-birth-details'), years: get('res-years'), toolRoot: get('tool-workspace') };
        });
        throw new Error('Age calculator did not reach expected 31-year result: ' + JSON.stringify({ state, cause: error.message }));
      }
      await capture?.('input', page.locator('#ac-inputs-age'));

      const years = (await page.locator('#res-years').innerText()).trim();
      const months = (await page.locator('#res-months').innerText()).trim();
      const days = (await page.locator('#res-days').innerText()).trim();
      const totalDays = (await page.locator('#res-total-days').innerText()).trim();
      const hours = (await page.locator('#res-hours').innerText()).trim();
      const status = (await page.locator('#ac-status').innerText()).trim();

      check(years, '31', '1995-06-15 to 2026-06-15 is 31 years');
      check(months, '0', 'exact birthday has 0 extra months');
      check(days, '0', 'exact birthday has 0 extra days');
      check(totalDays, '11,323', '31*365 + 8 leap days (1996..2024) = 11,323 total days');
      check(hours, '271,752', '11,323 * 24 = 271,752 total hours');
      check(status.includes('Thursday'), true, 'June 15, 1995 was a Thursday');
      check(status.includes('Gemini'), true, 'June 15 is Gemini');
      await capture?.('result', page.locator('#ac-results-age'));
    }
  },
  {
    kind: 'invalid',
    name: 'empty birthdate shows validation error, blocks stale copy, and recovers',
    async run({ page, check }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('');
      await page.waitForTimeout(120);

      const totalDays = (await page.locator('#res-total-days').innerText()).trim();
      const errStatus = (await page.locator('#ac-status').innerText()).trim();
      check(totalDays, '--', 'empty birthdate clears total days to placeholder');
      check(errStatus.toLowerCase().includes('select a birth date'), true, 'prompts user to select a birth date');

      await page.locator('#btn-copy').click();
      await page.waitForTimeout(80);
      const copyErr = (await page.locator('#ac-status').innerText()).trim();
      check(copyErr.toLowerCase().includes('valid dates'), true, 'blocks copying placeholder results');

      await page.locator('#ac-birthdate').fill('2000-01-01');
      await page.locator('#ac-asof').fill('2020-01-01');
      await page.waitForTimeout(120);
      check((await page.locator('#res-years').innerText()).trim(), '20', 'recovers and calculates 20 years');
      check((await page.locator('#res-total-days').innerText()).trim(), '7,305', '2000-01-01 to 2020-01-01 is 7,305 days (5 leap days)');
    }
  },
  {
    kind: 'invalid',
    name: 'birthdate after as-of date shows error and clears stale outputs',
    async run({ page, check }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('2025-05-10');
      await page.locator('#ac-asof').fill('2024-05-10');
      await page.waitForTimeout(120);

      check((await page.locator('#res-years').innerText()).trim(), '--', 'clears years on future birth date');
      check((await page.locator('#ac-status').innerText()).trim().toLowerCase().includes('cannot be in the future'), true, 'explains birth date cannot be in the future');

      await page.locator('#ac-asof').fill('2026-05-10');
      await page.waitForTimeout(120);
      check((await page.locator('#res-years').innerText()).trim(), '1', 'recovers to 1 year old');
      check((await page.locator('#res-total-days').innerText()).trim(), '365', '2025-05-10 to 2026-05-10 is 365 days');
    }
  },
  {
    kind: 'boundary',
    name: 'leap-day birthday 2000-02-29 calculates exact day count across leap years',
    async run({ page, check }) {
      await page.locator('#ac-mode-age').click();
      await page.locator('#ac-birthdate').fill('2000-02-29');
      await page.locator('#ac-asof').fill('2024-03-01');
      await page.waitForTimeout(120);

      check((await page.locator('#res-years').innerText()).trim(), '24', '2000-02-29 to 2024-03-01 is 24 years');
      check((await page.locator('#res-months').innerText()).trim(), '0', '0 extra months');
      check((await page.locator('#res-days').innerText()).trim(), '1', '1 extra day past Feb 29, 2024');
      check((await page.locator('#res-total-days').innerText()).trim(), '8,767', '24*365 + 6 leap days + 1 = 8,767 days');
    }
  },
  {
    kind: 'normal',
    name: 'date difference mode counts calendar days, weeks, workdays, and weekends accurately',
    async run({ page, check }) {
      await page.locator('#ac-mode-diff').click();
      await page.locator('#ac-from').fill('2026-01-01');
      await page.locator('#ac-to').fill('2026-01-15');
      await page.locator('#ac-exclude-weekends').check();
      await page.waitForTimeout(120);

      check((await page.locator('#res-diff-days').innerText()).trim(), '14', 'Jan 1 to Jan 15 is 14 days difference');
      check((await page.locator('#res-weeks').innerText()).trim(), '2', '14 days is 2 weeks');
      check((await page.locator('#res-workdays').innerText()).trim(), '11', 'Jan 1–15 inclusive has 11 weekdays (Thu-Fri + 5 + 4)');
      check((await page.locator('#res-weekends').innerText()).trim(), '4', 'Jan 1–15 inclusive has 4 weekend days');
    }
  },
  {
    kind: 'repeat',
    name: 'compare two people handles same-age tie, distinct ages, and clear reset',
    async run({ page, check }) {
      await page.locator('#ac-mode-compare').click();
      await page.locator('#ac-name-a').fill('Alex');
      await page.locator('#ac-name-b').fill('Sam');
      await page.locator('#ac-birthdate-a').fill('1998-03-10');
      await page.locator('#ac-birthdate-b').fill('1998-03-10');
      await page.waitForTimeout(120);

      check((await page.locator('#res-cmp-older').innerText()).trim(), 'Same age', 'identical birthdates display Same age');
      check((await page.locator('#res-cmp-days-apart').innerText()).trim(), '0', 'identical birthdates are 0 days apart');

      await page.locator('#ac-birthdate-b').fill('1999-03-10');
      await page.waitForTimeout(120);
      check((await page.locator('#res-cmp-older').innerText()).trim(), 'Alex', 'Alex is older than Sam');
      check((await page.locator('#res-cmp-days-apart').innerText()).trim(), '365', '1998-03-10 to 1999-03-10 is 365 days apart');

      await page.locator('#btn-reset').click();
      await page.waitForTimeout(120);
      check((await page.locator('#res-cmp-days-apart').innerText()).trim(), '--', 'reset clears comparison outputs');
    }
  }
];
