export const cases = [
  {
    kind: 'normal',
    name: 'metric default 1500 km with 10 percent charging loss computes exact wall cost and savings',
    async run({ page, check, capture }) {
      await page.locator('#ev-unit').selectOption('metric');
      await page.locator('#ev-currency').selectOption('USD');
      await page.locator('#ev-distance').fill('1500');
      await page.locator('#ev-battery').fill('65');
      await page.locator('#ev-eff').fill('16');
      await page.locator('#ev-loss').fill('10');
      await page.locator('#ev-elec-rate').fill('0.15');
      await page.locator('#ev-gas-price').fill('1.05');
      await page.locator('#ev-gas-eff').fill('8');
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#ev-unit').locator('xpath=ancestor::div[2]'));

      check((await page.locator('#ev-full-charge').innerText()).trim(), '$10.83', 'full charge cost with 10% loss');
      check((await page.locator('#ev-monthly-ev').innerText()).trim(), '$40.00', 'monthly EV wall energy cost');
      check((await page.locator('#ev-monthly-gas').innerText()).trim(), '$126.00', 'monthly gas cost');
      check((await page.locator('#ev-monthly-save').innerText()).trim(), '$86.00', 'monthly fuel savings');
      check((await page.locator('#ev-annual-save').innerText()).trim(), '$1,032', 'annual fuel savings');
      check((await page.locator('#ev-five-year-save').innerText()).trim(), '$5,160', '5-year fuel savings');
      await capture?.('result', page.locator('#ev-full-charge').locator('xpath=ancestor::div[3]'));
    },
  },
  {
    kind: 'normal',
    name: 'US imperial mode 1000 miles at 4 mi per kWh vs 30 MPG calculates exact dollar savings',
    async run({ page, check }) {
      await page.locator('#ev-unit').selectOption('us');
      await page.locator('#ev-currency').selectOption('USD');
      await page.locator('#ev-distance').fill('1000');
      await page.locator('#ev-battery').fill('60');
      await page.locator('#ev-eff').fill('4');
      await page.locator('#ev-loss').fill('10');
      await page.locator('#ev-elec-rate').fill('0.18');
      await page.locator('#ev-gas-price').fill('3.60');
      await page.locator('#ev-gas-eff').fill('30');
      await page.waitForTimeout(100);

      check((await page.locator('#ev-full-charge').innerText()).trim(), '$12.00', 'US full charge cost');
      check((await page.locator('#ev-monthly-ev').innerText()).trim(), '$50.00', 'US monthly EV cost');
      check((await page.locator('#ev-monthly-gas').innerText()).trim(), '$120.00', 'US monthly gas cost');
      check((await page.locator('#ev-monthly-save').innerText()).trim(), '$70.00', 'US monthly savings');
      check((await page.locator('#ev-annual-save').innerText()).trim(), '$840', 'US annual savings');
      check((await page.locator('#ev-five-year-save').innerText()).trim(), '$4,200', 'US 5-year savings');
    },
  },
  {
    kind: 'boundary',
    name: 'zero distance and zero charging loss produce zero monthly costs with exact full charge',
    async run({ page, check }) {
      await page.locator('#ev-unit').selectOption('metric');
      await page.locator('#ev-distance').fill('0');
      await page.locator('#ev-battery').fill('80');
      await page.locator('#ev-loss').fill('0');
      await page.locator('#ev-elec-rate').fill('0.20');
      await page.waitForTimeout(100);

      check((await page.locator('#ev-full-charge').innerText()).trim(), '$16.00', 'exact battery charge with 0% loss');
      check((await page.locator('#ev-monthly-ev').innerText()).trim(), '$0.00', 'zero monthly EV cost');
      check((await page.locator('#ev-monthly-gas').innerText()).trim(), '$0.00', 'zero monthly gas cost');
      check((await page.locator('#ev-monthly-save').innerText()).trim(), '$0.00', 'zero monthly savings');
    },
  },
  {
    kind: 'invalid',
    name: 'empty monthly distance shows error clears outputs and disables copy button',
    async run({ page, check }) {
      await page.locator('#ev-unit').selectOption('metric');
      await page.locator('#ev-distance').fill('');
      await page.waitForTimeout(100);

      const errText = (await page.locator('#ev-error').innerText()).trim();
      check(errText.toLowerCase().includes('required'), true, 'error banner mentions required field');
      check((await page.locator('#ev-monthly-ev').innerText()).trim(), '—', 'stale monthly EV output cleared');
      check((await page.locator('#ev-copy').isDisabled()), true, 'copy button disabled while invalid');
    },
  },
  {
    kind: 'invalid',
    name: 'out of range charging loss shows alert and recovers cleanly when corrected',
    async run({ page, check }) {
      await page.locator('#ev-unit').selectOption('metric');
      await page.locator('#ev-distance').fill('1500');
      await page.locator('#ev-battery').fill('65');
      await page.locator('#ev-eff').fill('16');
      await page.locator('#ev-elec-rate').fill('0.15');
      await page.locator('#ev-gas-price').fill('1.05');
      await page.locator('#ev-gas-eff').fill('8');
      await page.locator('#ev-loss').fill('50');
      await page.waitForTimeout(100);

      const errText = (await page.locator('#ev-error').innerText()).trim();
      check(errText.includes('0') && errText.includes('40'), true, 'error banner shows allowed range 0 to 40');
      check((await page.locator('#ev-full-charge').innerText()).trim(), '—', 'stale full charge cleared on invalid loss');

      await page.locator('#ev-loss').fill('10');
      await page.waitForTimeout(100);
      check((await page.locator('#ev-full-charge').innerText()).trim(), '$10.83', 'recovered full charge cost');
      check((await page.locator('#ev-monthly-ev').innerText()).trim(), '$40.00', 'recovered monthly EV cost');
    },
  },
  {
    kind: 'repeat',
    name: 'reset button restores default metric values after edits',
    async run({ page, check }) {
      await page.locator('#ev-unit').selectOption('metric');
      await page.locator('#ev-distance').fill('2500');
      await page.locator('#ev-loss').fill('20');
      await page.locator('#ev-reset').click();
      await page.waitForTimeout(100);

      check((await page.locator('#ev-distance').inputValue()).trim(), '1500', 'distance reset to 1500');
      check((await page.locator('#ev-loss').inputValue()).trim(), '10', 'charging loss reset to 10');
      check((await page.locator('#ev-monthly-ev').innerText()).trim(), '$40.00', 'monthly EV cost matches default');
    },
  },
];
