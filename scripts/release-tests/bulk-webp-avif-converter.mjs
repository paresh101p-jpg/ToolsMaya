async function makeSyntheticPng(page, width = 800, height = 600, name = 'sample.png') {
  const b64 = await page.evaluate(({ w, h }) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#0284c7');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = `rgba(${(i * 41) % 255},${(i * 67) % 255},${(i * 109) % 255},0.35)`;
      ctx.fillRect((i * 59) % w, (i * 43) % h, 100, 100);
    }
    return c.toDataURL('image/png').split(',')[1];
  }, { w: width, h: height });
  return { name, mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') };
}

export const cases = [
  {
    kind: 'normal',
    name: 'batch convert two synthetic PNG images to WebP at 80% quality',
    async run({ page, check, capture }) {
      const f1 = await makeSyntheticPng(page, 800, 600, 'banner-a.png');
      const f2 = await makeSyntheticPng(page, 640, 480, 'banner-b.png');
      await page.locator('#img-format').selectOption('image/webp');
      await page.locator('#img-q').evaluate((el) => {
        el.value = '80';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await capture?.('input', page.locator('#img-drop').locator('xpath=ancestor::div[1]'));
      await page.locator('#img-files').setInputFiles([f1, f2]);
      await page.waitForFunction(() => document.querySelectorAll('#img-list a[download]').length === 2);
      const summaryText = ((await page.locator('#img-summary').textContent()) || '').trim();
      check(summaryText.toLowerCase().includes('2 images ready'), true, 'summary shows 2 images ready');
      const dlLinks = await page.locator('#img-list a[download]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('download'))
      );
      check(dlLinks.join(','), 'banner-a.webp,banner-b.webp', 'download filenames use .webp extension');
      check(await page.locator('#img-download-all').isDisabled(), false, 'Download All is enabled when ready');
      await capture?.('result', page.locator('#img-summary').locator('xpath=ancestor::div[1]'));
    }
  },
  {
    kind: 'normal',
    name: 'resize 1600x1200 image to max 800 px width keeping aspect ratio',
    async run({ page, check }) {
      const big = await makeSyntheticPng(page, 1600, 1200, 'hero-wide.png');
      await page.locator('#img-format').selectOption('image/webp');
      await page.locator('#img-maxw').selectOption('800');
      await page.locator('#img-files').setInputFiles(big);
      await page.waitForFunction(() => document.querySelectorAll('#img-list a[download]').length === 1);
      const rowText = (await page.locator('#img-list').innerText()).trim();
      check(rowText.includes('800×600'), true, 'resized dimensions preserve 4:3 aspect ratio at 800×600');
      check(rowText.includes('hero-wide.png'), true, 'filename is rendered in output row');
    }
  },
  {
    kind: 'boundary',
    name: 'switching to PNG disables quality slider and reports lossless mode',
    async run({ page, check }) {
      await page.locator('#img-format').selectOption('image/png');
      check(await page.locator('#img-q').isDisabled(), true, 'quality slider is disabled for lossless PNG');
      const qLabel = (await page.locator('#img-q-val').innerText()).trim();
      check(qLabel, 'lossless', 'quality readout shows lossless for PNG');
      await page.locator('#img-format').selectOption('image/jpeg');
      check(await page.locator('#img-q').isDisabled(), false, 'quality slider re-enables for JPEG');
    }
  },
  {
    kind: 'invalid',
    name: 'selecting a non-image text file shows honest error and keeps list empty',
    async run({ page, check }) {
      const badFile = {
        name: 'notes.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('not an image', 'utf8')
      };
      await page.locator('#img-files').setInputFiles(badFile);
      const hintText = (await page.locator('#img-hint').innerText()).trim();
      check(hintText.includes('No supported image files found'), true, 'shows unsupported file type warning');
      check(await page.locator('#img-list a[download]').count(), 0, 'no download links created for text file');
    }
  },
  {
    kind: 'invalid',
    name: 'corrupt PNG payload shows decode error and disables Download All',
    async run({ page, check }) {
      const corrupt = {
        name: 'broken.png',
        mimeType: 'image/png',
        buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01, 0x02, 0x03])
      };
      await page.locator('#img-files').setInputFiles(corrupt);
      await page.waitForFunction(() => document.querySelector('#img-list')?.innerText.includes('broken.png'));
      await page.waitForFunction(() =>
        document.querySelector('#img-list')?.innerText.includes('not an image this browser can read')
      );
      const listText = (await page.locator('#img-list').innerText()).trim();
      check(listText.includes('not an image this browser can read'), true, 'corrupt file reports decode failure');
      check(await page.locator('#img-download-all').isDisabled(), true, 'Download All disabled when zero files succeed');
    }
  },
  {
    kind: 'repeat',
    name: 'preset manager saves, loads, deletes profile and Clear All resets UI',
    async run({ page, check }) {
      await page.locator('#img-format').selectOption('image/jpeg');
      await page.locator('#img-maxw').selectOption('1280');
      await page.locator('#preset-name').fill('Blog Web');
      await page.locator('#preset-save').click();
      check((await page.locator('#preset-status').innerText()).trim(), 'Preset "Blog Web" saved.', 'preset save confirmation shown');
      await page.locator('#img-format').selectOption('image/webp');
      await page.locator('#preset-list').selectOption('Blog Web');
      await page.locator('#preset-load').click();
      check(await page.locator('#img-format').inputValue(), 'image/jpeg', 'loaded preset restores JPEG format');
      check(await page.locator('#img-maxw').inputValue(), '1280', 'loaded preset restores max width');
      await page.locator('#preset-del').click();
      check((await page.locator('#preset-status').innerText()).trim(), 'Preset "Blog Web" deleted.', 'preset delete confirmation shown');
      const img = await makeSyntheticPng(page, 400, 300, 'temp.png');
      await page.locator('#img-files').setInputFiles(img);
      await page.waitForFunction(() => document.querySelectorAll('#img-list a[download]').length === 1);
      await page.locator('#img-clear').click();
      check(await page.locator('#img-list a[download]').count(), 0, 'Clear All removes output rows');
      check(await page.locator('#img-summary').evaluate((el) => el.classList.contains('hidden')), true, 'Clear All hides summary bar');
    }
  }
];
