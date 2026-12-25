async function makeSyntheticPng(page, width = 800, height = 600, name = 'sample.png') {
  const b64 = await page.evaluate(({ w, h }) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(0.5, '#0ea5e9');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(${(i * 37) % 255},${(i * 73) % 255},${(i * 111) % 255},0.35)`;
      ctx.fillRect((i * 53) % w, (i * 41) % h, 90, 90);
    }
    return c.toDataURL('image/png').split(',')[1];
  }, { w: width, h: height });
  return { name, mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') };
}

export const cases = [
  {
    kind: 'normal',
    name: 'compress synthetic PNG to JPG under 50 KB target using preset',
    async run({ page, check, capture }) {
      const file = await makeSyntheticPng(page, 900, 600, 'photo.png');
      await page.locator('#ic-files').setInputFiles(file);
      await page.locator('#ic-format').selectOption('image/jpeg');
      await page.locator('.ic-kb-preset[data-kb="50"]').click();
      check(await page.locator('#ic-target-kb').inputValue(), '50', '50 KB preset sets target input');
      await capture?.('input', page.locator('#ic-target-kb').locator('xpath=ancestor::section[1]'));
      await page.locator('#ic-compress').click();
      await page.waitForFunction(() => !document.querySelector('#ic-download-one')?.disabled);
      const note = (await page.locator('#ic-note').innerText()).trim();
      check(note.includes('under 50 KB') || note.includes('could not reach 50 KB'), true, 'honest target KB status shown');
      const src = await page.locator('#ic-ba-after').getAttribute('src');
      const b64 = (src || '').split(',')[1] || '';
      const bytes = Math.ceil((b64.length * 3) / 4);
      if (note.includes('under 50 KB')) {
        check(bytes <= 50 * 1024, true, 'output bytes <= 50 KB');
      }
      check(src.startsWith('data:image/jpeg;base64,'), true, 'output format is JPEG data URL');
      await capture?.('result', page.locator('#ic-ba').locator('xpath=ancestor::section[1]'));
    }
  },
  {
    kind: 'invalid',
    name: 'clicking compress without selecting files shows error message',
    async run({ page, check }) {
      await page.locator('#ic-compress').click();
      const note = (await page.locator('#ic-note').innerText()).trim();
      check(note, 'Choose images first.', 'shows choose images warning');
      check(await page.locator('#ic-download-one').isDisabled(), true, 'download stays disabled');
    }
  },
  {
    kind: 'boundary',
    name: 'PNG format with target KB shows lossless warning instead of fake cap',
    async run({ page, check }) {
      const file = await makeSyntheticPng(page, 640, 480, 'graphic.png');
      await page.locator('#ic-files').setInputFiles(file);
      await page.locator('#ic-format').selectOption('image/png');
      await page.locator('#ic-target-kb').fill('25');
      await page.locator('#ic-compress').click();
      await page.waitForFunction(() => !document.querySelector('#ic-download-one')?.disabled);
      const note = (await page.locator('#ic-note').innerText()).trim();
      check(note.includes('PNG is lossless'), true, 'PNG target KB warning shown');
      const src = await page.locator('#ic-ba-after').getAttribute('src');
      check(src.startsWith('data:image/png;base64,'), true, 'output format remains PNG');
    }
  },
  {
    kind: 'repeat',
    name: 'clear resets state and disables downloads before re-compressing',
    async run({ page, check }) {
      const file = await makeSyntheticPng(page, 500, 400, 'repeat.png');
      await page.locator('#ic-files').setInputFiles(file);
      await page.locator('#ic-compress').click();
      await page.waitForFunction(() => !document.querySelector('#ic-download-one')?.disabled);
      await page.locator('#ic-clear').click();
      check(await page.locator('#ic-download-one').isDisabled(), true, 'download-one disabled after clear');
      check(await page.locator('#ic-download-zip').isDisabled(), true, 'download-zip disabled after clear');
      check((await page.locator('#ic-preview').innerHTML()).trim(), '', 'preview cleared');
      check((await page.locator('#ic-note').innerText()).trim(), '', 'note cleared');
    }
  }
];
