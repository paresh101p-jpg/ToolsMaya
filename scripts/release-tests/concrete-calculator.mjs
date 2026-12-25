export const cases = [
  {
    kind: 'normal',
    name: '10x10 ft slab at 4 in thickness with 10% waste calculates exact cubic yards and bags',
    async run({ page, check, capture }) {
      await page.locator('#cnc-units-imperial').click();
      await page.locator('#cnc-shapes button[data-shape="slab"]').click();
      await page.locator('#cnc-length').fill('10');
      await page.locator('#cnc-width').fill('10');
      await page.locator('#cnc-thickness').fill('4');
      await page.locator('#cnc-waste').fill('10');
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#cnc-fields').locator('xpath=ancestor::section[1]'));

      // 10 * 10 * (4/12) = 33.333... ft^3; * 1.10 = 36.666... ft^3 = 1.358 yd^3
      // 80 lb bag yield = 0.6 ft^3 -> ceil(36.666 / 0.6) = 62 bags
      const volText = (await page.locator('#cnc-res-volume').innerText()).trim();
      const bagsText = (await page.locator('#cnc-res-bags').innerText()).trim();

      check(volText.includes('1.36'), true, '10x10x4in slab + 10% waste is 1.36 yd3');
      check(bagsText.includes('62'), true, 'requires 62 of 80 lb bags');
      await capture?.('result', page.locator('#cnc-result-card'));
    }
  },
  {
    kind: 'invalid',
    name: 'zero slab length shows placeholder volume and bags',
    async run({ page, check }) {
      await page.locator('#cnc-shapes button[data-shape="slab"]').click();
      await page.locator('#cnc-length').fill('0');
      await page.waitForTimeout(100);
      const volText = (await page.locator('#cnc-res-volume').innerText()).trim();
      const bagsText = (await page.locator('#cnc-res-bags').innerText()).trim();
      check(volText, '—', 'zero length yields placeholder volume');
      check(bagsText, '—', 'zero length yields placeholder bags');
    }
  },
  {
    kind: 'boundary',
    name: 'footing uses Depth label, posthole uses Hole depth, and curb uses Slab thickness',
    async run({ page, check }) {
      await page.locator('#cnc-units-imperial').click();
      await page.locator('#cnc-shapes button[data-shape="footing"]').click();
      await page.waitForTimeout(50);
      const footingLabels = (await page.locator('#cnc-fields').innerText()).toLowerCase();
      check(footingLabels.includes('depth (in)') && !footingLabels.includes('hole depth'), true, 'footing shows Depth (in) not Hole depth');

      await page.locator('#cnc-shapes button[data-shape="posthole"]').click();
      await page.waitForTimeout(50);
      const postholeLabels = (await page.locator('#cnc-fields').innerText()).toLowerCase();
      check(postholeLabels.includes('hole depth (in)'), true, 'posthole shows Hole depth (in)');

      await page.locator('#cnc-shapes button[data-shape="curb"]').click();
      await page.waitForTimeout(50);
      const curbLabels = (await page.locator('#cnc-fields').innerText()).toLowerCase();
      check(curbLabels.includes('slab thickness (in)'), true, 'curb shows Slab thickness (in)');

      await page.locator('#cnc-shapes button[data-shape="slab"]').click();
      await page.waitForTimeout(50);
      const slabLabels = (await page.locator('#cnc-fields').innerText()).toLowerCase();
      check(slabLabels.includes('thickness (in)') && !slabLabels.includes('slab thickness'), true, 'slab shows Thickness (in)');
    }
  },
  {
    kind: 'repeat',
    name: 'switching units to metric and back to imperial updates labels and restores calculation',
    async run({ page, check }) {
      await page.locator('#cnc-shapes button[data-shape="slab"]').click();
      await page.locator('#cnc-units-metric').click();
      await page.waitForTimeout(100);
      const metricVol = (await page.locator('#cnc-res-volume').innerText()).trim();
      check(metricVol.includes('m³'), true, 'metric mode displays cubic metres');

      await page.locator('#cnc-units-imperial').click();
      await page.locator('#cnc-length').fill('10');
      await page.locator('#cnc-width').fill('10');
      await page.locator('#cnc-thickness').fill('4');
      await page.locator('#cnc-waste').fill('10');
      await page.waitForTimeout(100);
      const impVol = (await page.locator('#cnc-res-volume').innerText()).trim();
      check(impVol.includes('1.36'), true, 'switching back to imperial restores 1.36 yd3');
    }
  }
];
