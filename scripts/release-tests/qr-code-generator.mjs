export const cases = [
  {
    kind: 'normal',
    name: 'transparent background toggle updates contrast hint and omits solid SVG background rect',
    async run({ page, check, capture }) {
      const urlInput = page.locator('#qr-url, #qr-content, input[type="url"], textarea').first();
      if (await urlInput.count()) {
        await urlInput.fill('https://toolsmaya.com/?tool=qr-code-generator');
      }
      await page.locator('#qr-bg-transparent').check();
      check(await page.locator('#qr-bg-transparent').isChecked(), true, 'transparent background checkbox is checked');
      const hint = (await page.locator('#qr-contrast').innerText()).trim();
      check(hint.toLowerCase().includes('transparent background'), true, 'contrast hint reflects transparent background');
      await capture?.('input', page.locator('#qr-bg-transparent').locator('xpath=ancestor::div[2]'));

      const svgDownloadPromise = page.waitForEvent('download');
      await page.locator('#qr-svg').click();
      const download = await svgDownloadPromise;
      const stream = await download.createReadStream();
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const svgText = Buffer.concat(chunks).toString('utf8');
      check(svgText.includes('<svg'), true, 'exported file is valid SVG markup');
      check(svgText.includes('fill="#ffffff"'), false, 'transparent SVG omits solid white background rect');
      await capture?.('result', page.locator('#qr-preview, canvas').first());
    }
  },
  {
    kind: 'invalid',
    name: 'empty input keeps status honest without crashing export',
    async run({ page, check }) {
      const urlInput = page.locator('#qr-url, #qr-content, input[type="url"], textarea').first();
      await urlInput.fill('');
      await page.waitForTimeout(150);
      await page.locator('#qr-svg').click();
      const statusText = (await page.locator('#qr-status').innerText().catch(() => '')).trim();
      check((await page.locator('#qr-meta').innerText()).trim(), '', 'empty input clears QR module metadata');
      check(statusText.includes('Add some content'), true, 'empty input shows clear validation status on export');
    }
  },
  {
    kind: 'boundary',
    name: 'transparent PNG export keeps real alpha transparency on canvas corner pixel',
    async run({ page, check }) {
      await page.locator('#qr-bg-transparent').check();
      const urlInput = page.locator('#qr-url, #qr-content, input[type="url"], textarea').first();
      if (await urlInput.count()) {
        await urlInput.fill('https://toolsmaya.com');
      }
      await page.waitForTimeout(250);
      const canvasInfo = await page.evaluate(() => {
        const c = document.querySelector('#qr-canvas, canvas');
        if (!c) return { w: 0, alpha: -1 };
        const ctx = c.getContext('2d');
        const data = ctx.getImageData(0, 0, 1, 1).data;
        return { w: c.width, alpha: data[3] };
      });
      check(canvasInfo.w > 0, true, 'QR canvas renders with non-zero width');
      check(canvasInfo.alpha, 0, 'top-left corner pixel alpha is 0 when transparent background is enabled');
    }
  },
  {
    kind: 'repeat',
    name: 'toggling transparent background off restores numeric contrast ratio readout',
    async run({ page, check }) {
      await page.locator('#qr-bg-transparent').check();
      await page.locator('#qr-bg-transparent').uncheck();
      check(await page.locator('#qr-bg-transparent').isChecked(), false, 'transparent background checkbox is unchecked');
      const hint = (await page.locator('#qr-contrast').innerText()).trim();
      check(hint.includes('Contrast '), true, 'numeric contrast ratio hint is restored');
    }
  },
  {
    kind: 'invalid',
    name: 'empty input shows validation message on download click and recovers when URL is entered',
    async run({ page, check }) {
      const urlInput = page.locator('#qr-url, #qr-content, input[type="url"], textarea').first();
      await urlInput.fill('');
      await page.waitForTimeout(150);
      await page.locator('#qr-svg').click();
      const errText = (await page.locator('#qr-status').innerText().catch(() => '')).trim();
      check(errText.includes('Add some content'), true, 'empty input shows download validation prompt');

      await urlInput.fill('https://toolsmaya.com/?tool=qr-code-generator');
      await page.waitForTimeout(150);
      const downloadPromise = page.waitForEvent('download');
      await page.locator('#qr-svg').click();
      const dl = await downloadPromise;
      check(Boolean(dl.suggestedFilename()), true, 'valid URL recovers SVG download cleanly');
    }
  },
  {
    kind: 'boundary',
    name: 'standard SVG export includes solid background rect when transparent background is unchecked',
    async run({ page, check }) {
      const urlInput = page.locator('#qr-url, #qr-content, input[type="url"], textarea').first();
      await urlInput.fill('https://toolsmaya.com');
      await page.locator('#qr-bg-transparent').uncheck();
      const downloadPromise = page.waitForEvent('download');
      await page.locator('#qr-svg').click();
      const dl = await downloadPromise;
      const stream = await dl.createReadStream();
      const chunks = [];
      for await (const c of stream) chunks.push(c);
      const svgText = Buffer.concat(chunks).toString('utf8');
      check(svgText.includes('<svg'), true, 'opaque export produces valid SVG');
      check(svgText.includes('fill="#ffffff"'), true, 'opaque SVG export includes solid background rect');
    }
  }
];
