/*
 * Real-browser release test for world-time-converter.
 * Covers 6 cases: winter EST->IST, summer EDT->IST (DST), next-day rollover,
 * swap cities, empty/invalid input recovery, and clear/reset recovery.
 */

export async function run({ page, check, capture, url }) {
  const cases = [];

  const loadTool = async () => {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#wtc-date', { timeout: 15000 });
    await page.waitForSelector('#city-selector button[data-city-idx]', { timeout: 15000 });
  };

  // Case 1: Normal winter conversion (New York EST -> Mumbai IST) + media capture
  {
    await loadTool();
    await page.selectOption('#convert-from', '0'); // New York
    await page.selectOption('#convert-to', '7');   // Mumbai
    await page.fill('#wtc-date', '2026-01-15');
    await page.fill('#wtc-time', '09:00');
    await page.click('#wtc-convert');
    await capture?.('input', page.locator('#wtc-date').locator('xpath=ancestor::section[1]'));

    const toOut = (await page.textContent('#wtc-to-out'))?.trim() || '';
    const meta = (await page.textContent('#wtc-meta'))?.trim() || '';
    await capture?.('result', page.locator('#result'));

    check(toOut, '7:30 PM', 'Winter NYC 09:00 EST should convert to 7:30 PM IST in Mumbai');
    check(meta.includes('+10h 30m'), true, 'Winter NYC to Mumbai diff should be +10h 30m');
    check(meta.includes('Same day'), true, 'Winter NYC 09:00 to Mumbai should be Same day');
    cases.push('Winter EST to IST conversion (New York to Mumbai)');
  }

  // Case 2: Summer DST conversion (New York EDT -> Mumbai IST)
  {
    await page.selectOption('#convert-from', '0'); // New York
    await page.selectOption('#convert-to', '7');   // Mumbai
    await page.fill('#wtc-date', '2026-07-15');
    await page.fill('#wtc-time', '09:00');
    await page.click('#wtc-convert');

    const toOut = (await page.textContent('#wtc-to-out'))?.trim() || '';
    const meta = (await page.textContent('#wtc-meta'))?.trim() || '';
    check(toOut, '6:30 PM', 'Summer NYC 09:00 EDT should convert to 6:30 PM IST in Mumbai');
    check(meta.includes('+9h 30m'), true, 'Summer NYC to Mumbai diff should be +9h 30m');
    cases.push('Summer DST EDT to IST conversion');
  }

  // Case 3: Next-day rollover (Los Angeles -> Tokyo)
  {
    await page.selectOption('#convert-from', '8'); // Los Angeles
    await page.selectOption('#convert-to', '4');   // Tokyo
    await page.fill('#wtc-date', '2026-01-15');
    await page.fill('#wtc-time', '18:00');
    await page.click('#wtc-convert');

    const toOut = (await page.textContent('#wtc-to-out'))?.trim() || '';
    const meta = (await page.textContent('#wtc-meta'))?.trim() || '';
    check(toOut, '11:00 AM', 'LA 18:00 PST should convert to 11:00 AM JST in Tokyo');
    check(meta.includes('Next day'), true, 'LA 18:00 PST to Tokyo should show Next day');
    cases.push('Next-day rollover conversion (Los Angeles to Tokyo)');
  }

  // Case 4: Swap cities reverses direction and updates output
  {
    await page.click('#wtc-swap');
    const fromVal = await page.inputValue('#convert-from');
    const toVal = await page.inputValue('#convert-to');
    const meta = (await page.textContent('#wtc-meta'))?.trim() || '';
    check(fromVal, '4', 'Swap should move Tokyo (4) to Convert From');
    check(toVal, '8', 'Swap should move Los Angeles (8) to Convert To');
    check(meta.includes('-17h'), true, 'Swapped Tokyo to LA winter diff should be -17h');
    cases.push('Swap cities reverses source and target');
  }

  // Case 5: Invalid/empty date & time clears stale result and disables Copy
  {
    await page.fill('#wtc-date', '');
    await page.click('#wtc-convert');
    const visible = await page.locator('#result').isVisible();
    const copyDisabled = await page.locator('#wtc-copy').isDisabled();
    const msgText = (await page.textContent('#msg'))?.trim() || '';
    check(visible, false, 'Empty date should hide stale result');
    check(copyDisabled, true, 'Empty date should disable Copy result');
    check(msgText.toLowerCase().includes('enter both'), true, 'Empty date should show validation message');
    cases.push('Empty date invalid input clears output and disables copy');
  }

  // Case 6: Clear button resets inputs and recovers on valid entry
  {
    await page.click('#wtc-now');
    const copyEnabledAfterNow = !(await page.locator('#wtc-copy').isDisabled());
    await page.click('#wtc-clear');
    const dateAfterClear = await page.inputValue('#wtc-date');
    const timeAfterClear = await page.inputValue('#wtc-time');
    const copyDisabledAfterClear = await page.locator('#wtc-copy').isDisabled();
    check(copyEnabledAfterNow, true, 'Use current time should produce a valid result and enable Copy');
    check(dateAfterClear, '', 'Clear should empty date input');
    check(timeAfterClear, '', 'Clear should empty time input');
    check(copyDisabledAfterClear, true, 'Clear should disable Copy result');
    cases.push('Clear button reset and Use current time recovery');
  }

  return { passed: cases.length, cases };
}
