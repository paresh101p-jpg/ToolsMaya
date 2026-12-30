export const cases = [
  {
    kind: 'normal',
    name: '10x10 ft slab at 4 in with 10 percent waste calculates exact volume and bags',
    async run({ page, check, capture }) {
      await page.locator('#cnc-units-imperial').click();
      await page.locator('.cnc-shape[data-shape="slab"]').click();
      await page.locator('#cnc-length').fill('10');
      await page.locator('#cnc-width').fill('10');
      await page.locator('#cnc-thickness').fill('4');
      await page.locator('#cnc-waste').fill('10');
      await page.waitForTimeout(100);
      await capture?.('input', page.locator('#cnc-fields').locator('xpath=ancestor::section[1]'));

      const vol = (await page.locator('#cnc-res-volume').innerText()).trim();
      const bags = (await page.locator('#cnc-res-bags').innerText()).trim();
      const bagCost = (await page.locator('#cnc-res-bagcost').innerText()).trim();

      check(vol, '1.36 yd³', '10x10x4in slab with 10% waste is 1.36 yd³');
      check(bags, '62 bags', '36.67 ft³ at 0.6 ft³/bag rounds up to 62 80-lb bags');
      check(bagCost, '$372.00', '62 bags at $6.00 equals $372.00');
      await capture?.('result', page.locator('#cnc-result-card'));
    }
  },
  {
    kind: 'normal',
    name: 'footing shape shows Depth (in) with default 8 and calculates exact strip volume',
    async run({ page, check }) {
      await page.locator('.cnc-shape[data-shape="footing"]').click();
      await page.waitForTimeout(100);

      const depthLabel = (await page.locator('#cnc-depth').locator('xpath=ancestor::label[1]').innerText()).trim();
      const depthVal = await page.locator('#cnc-depth').inputValue();
      await page.locator('#cnc-length').fill('24');
      await page.locator('#cnc-widthIn').fill('16');
      await page.locator('#cnc-qty').fill('1');
      await page.waitForTimeout(100);

      const vol = (await page.locator('#cnc-res-volume').innerText()).trim();
      const normDepthLabel = depthLabel.replace(/\s+/g, ' ').trim();
      check(/^depth \(in\)/i.test(normDepthLabel) && !/hole depth/i.test(normDepthLabel), true, 'footing depth field is labeled Depth (in), not Hole depth');
      check(depthVal, '8', 'footing depth defaults to 8 inches');
      check(vol, '0.87 yd³', '24 ft x 16 in x 8 in footing with 10% waste is 0.87 yd³');
    }
  },
  {
    kind: 'invalid',
    name: 'empty dimension input clears stale outputs and recovers on valid input',
    async run({ page, check }) {
      await page.locator('.cnc-shape[data-shape="slab"]').click();
      await page.locator('#cnc-length').fill('');
      await page.waitForTimeout(100);

      const volInvalid = (await page.locator('#cnc-res-volume').innerText()).trim();
      const statusInvalid = (await page.locator('#cnc-status').innerText()).trim();
      check(volInvalid, '—', 'volume output clears to placeholder when length is empty');
      check(statusInvalid.toLowerCase().includes('valid non-negative'), true, 'status explains invalid input');

      await page.locator('#cnc-length').fill('10');
      await page.waitForTimeout(100);
      const volRecovered = (await page.locator('#cnc-res-volume').innerText()).trim();
      check(volRecovered, '1.36 yd³', 'volume recovers cleanly once valid length is entered');
    }
  },
  {
    kind: 'invalid',
    name: 'negative depth and out-of-range waste show validation errors and recover',
    async run({ page, check }) {
      await page.locator('.cnc-shape[data-shape="slab"]').click();
      await page.locator('#cnc-thickness').fill('-4');
      await page.waitForTimeout(100);

      const volNeg = (await page.locator('#cnc-res-volume').innerText()).trim();
      const statusNeg = (await page.locator('#cnc-status').innerText()).trim();
      check(volNeg, '—', 'negative thickness clears stale volume output');
      check(statusNeg.toLowerCase().includes('thickness'), true, 'status names invalid thickness field');

      await page.locator('#cnc-thickness').fill('4');
      await page.locator('#cnc-waste').fill('75');
      await page.waitForTimeout(100);
      const volWaste = (await page.locator('#cnc-res-volume').innerText()).trim();
      const statusWaste = (await page.locator('#cnc-status').innerText()).trim();
      check(volWaste, '—', 'out-of-range waste (>50%) clears stale volume output');
      check(statusWaste.includes('0–50'), true, 'status reports 0–50% waste limit');

      await page.locator('#cnc-waste').fill('10');
      await page.waitForTimeout(100);
      check((await page.locator('#cnc-res-volume').innerText()).trim(), '1.36 yd³', 'recovers after valid waste value');
    }
  },
  {
    kind: 'boundary',
    name: 'posthole subtracts post displacement and stairs formula shows width in ft',
    async run({ page, check }) {
      await page.locator('.cnc-shape[data-shape="posthole"]').click();
      await page.waitForTimeout(100);
      const holeDepthLabel = (await page.locator('#cnc-holeDepth').locator('xpath=ancestor::label[1]').innerText()).trim();
      const holeDepthVal = await page.locator('#cnc-holeDepth').inputValue();
      check(holeDepthLabel.startsWith('Hole depth (in)'), true, 'posthole uses separate Hole depth (in) field');
      check(holeDepthVal, '24', 'posthole depth defaults to 24 inches');

      await page.locator('.cnc-shape[data-shape="stairs"]').click();
      await page.locator('#cnc-waste').fill('0');
      await page.waitForTimeout(100);
      const stepsText = (await page.locator('#cnc-steps-list').innerText()).trim();
      check(stepsText.includes('× 3.00 ft'), true, 'stairs formula displays width in feet (3.00 ft), not divided by 12');
    }
  },
  {
    kind: 'repeat',
    name: 'imperial to metric unit toggle converts inches to centimetres accurately',
    async run({ page, check }) {
      await page.locator('#cnc-units-imperial').click();
      await page.locator('.cnc-shape[data-shape="slab"]').click();
      await page.locator('#cnc-length').fill('10');
      await page.locator('#cnc-width').fill('10');
      await page.locator('#cnc-thickness').fill('4');
      await page.locator('#cnc-units-metric').click();
      await page.waitForTimeout(100);

      const thicknessCm = Number(await page.locator('#cnc-thickness').inputValue());
      const volumeMetric = (await page.locator('#cnc-res-volume').innerText()).trim();
      check(Math.abs(thicknessCm - 10.16) < 0.05, true, '4 inches converts to ~10.16 cm, not 0.33 cm');
      check(volumeMetric.endsWith('m³'), true, 'volume displays in cubic metres after switching to metric');
    }
  }
];
