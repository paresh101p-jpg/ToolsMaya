import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startServer } from './release-gate.mjs';

const { server, baseURL } = await startServer();
let browser;
const expected = ['How to Work', 'Copy Result Link', 'Bookmark', 'Share', 'Bug / Idea'];
const waitBar = async page => {
  await page.locator('.hs-stage.is-visible .maya-share-bar').waitFor({ state: 'visible', timeout: 20000 });
  assert.equal(await page.locator('.maya-share-bar').count(), 1, 'exactly one live actions bar');
};
async function goto(page, slug = 'age-calculator', suffix = '') {
  assert.ok((await page.goto(baseURL + '/?tool=' + slug + suffix, { waitUntil: 'domcontentloaded' }))?.ok());
  await waitBar(page);
  const canonical = new URL(page.url());
  assert.equal(canonical.pathname, '/tools/' + slug, 'deep-link canonical path changed');
  if (suffix.includes('embed=1')) assert.equal(canonical.searchParams.has('embed'), false, 'embed query canonicalization changed');
}
const position = page => page.evaluate(() => {
  const rect = selector => {
    const r = document.querySelector(selector).getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
  };
  const view = document.querySelector('#tool-view');
  const bar = document.querySelector('.maya-share-bar');
  return {
    docked: bar.parentElement.classList.contains('hs-action-dock'),
    hidden: document.querySelector('.hs-action-dock').hidden,
    inlineBeforeOverview: bar.nextElementSibling?.classList.contains('tm-overview-box'),
    pointer: matchMedia('(hover: hover) and (pointer: fine)').matches,
    window: rect('.hs-window'), view: rect('#tool-view'), bar: rect('.maya-share-bar'),
    actions: Array.from(bar.children).map(node => {
      const r = node.getBoundingClientRect();
      return { text: node.textContent, top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width };
    }),
    scroll: view.scrollTop, max: view.scrollHeight - view.clientHeight,
    background: getComputedStyle(bar).backgroundColor,
    color: getComputedStyle(bar.querySelector('a')).color
  };
});
function assertDesktop(m, name) {
  assert.ok(m.pointer && m.docked && !m.hidden, name + ': dock missing');
  assert.ok(m.view.bottom <= m.bar.top + 1, name + ': actions overlap scrolling content');
  assert.ok(m.bar.bottom <= m.window.bottom && m.window.bottom - m.bar.bottom <= 15, name + ': actions not at popup bottom');
  assert.ok(m.view.height > 25 && m.max > 100, name + ': tool scroller lost');
  assert.equal(m.actions.length, 5);
  m.actions.forEach((a, i) => {
    assert.ok(a.width > 60 && a.left >= m.window.left && a.right <= m.window.right, name + ': action clipped');
    assert.ok(a.top >= m.bar.top && a.bottom <= m.bar.bottom, name + ': action outside dock');
    assert.ok(a.text.includes(expected[i]) || (i === 2 && a.text.includes('Bookmarked')), name + ': wrong action label: ' + a.text);
    if (i) assert.ok(a.left >= m.actions[i-1].right - 1 && Math.abs(a.top - m.actions[0].top) < 1, name + ': actions do not fit one row');
  });
}
async function assertPinned(page, name) {
  const first = await position(page);
  assertDesktop(first, name);
  for (const percent of [0, .5, 1]) {
    await page.evaluate(p => {
      const view = document.querySelector('#tool-view');
      view.scrollTop = (view.scrollHeight - view.clientHeight) * p;
    }, percent);
    const m = await position(page);
    assertDesktop(m, name);
    assert.ok(Math.abs(m.bar.top - first.bar.top) < 1, name + ': toolbar moved with content');
    assert.ok(Math.abs(m.scroll - m.max * percent) <= 1, name + ': content did not scroll to ' + percent);
  }
  await page.evaluate(() => { document.querySelector('#tool-view').scrollTop = 0; });
}
async function assertInline(page, name) {
  const first = await position(page);
  assert.ok(!first.docked && first.hidden, name + ': desktop dock enabled');
  assert.ok(first.inlineBeforeOverview, name + ': original position before overview changed');
  await page.evaluate(() => { document.querySelector('#tool-view').scrollTop = 0; });
  const top = await position(page);
  await page.evaluate(() => { document.querySelector('#tool-view').scrollTop = 160; });
  const scroll = await position(page);
  assert.ok(scroll.scroll >= 100 && top.bar.top - scroll.bar.top >= 100, name + ': buttons should scroll with content');
}
async function makeContext(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce',
    serviceWorkers: 'block', ...options
  });
  // Every external request is blocked; none of the real Firestore/analytics or
  // feedback writes are sent. This exercises the actual local UI and handlers.
  await context.route('**/*', r => r.request().url().startsWith(baseURL + '/') ? r.continue() : r.abort());
  return context;
}

try {
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}) });
  const desktop = await makeContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  try {
    await desktop.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.__sharedAction = data; } });
    });
    const page = await desktop.newPage();
    await goto(page);
    await assertPinned(page, 'compact desktop popup');
    await page.locator('#ac-birthdate').fill('2000-01-15');
    await page.locator('#ac-asof').fill('2026-12-31');
    assert.equal(await page.locator('#res-years').innerText(), '26');
    const actions = page.locator('.hs-action-dock .maya-share-bar');
    assert.equal(await actions.locator('a').getAttribute('href'), '/blog/age-calculator');
    await actions.getByRole('button', { name: /Copy Result Link/ }).click();
    await actions.getByRole('button', { name: /Link Copied/ }).waitFor();
    const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    assert.equal(copied.pathname, '/tools/age-calculator');
    assert.ok(JSON.parse(Buffer.from(copied.searchParams.get('s'), 'base64').toString('utf8')).includes('2000-01-15'));
    await actions.getByRole('button', { name: /Bookmark/ }).click();
    assert.equal(await actions.getByRole('button', { name: /Bookmarked/ }).getAttribute('aria-pressed'), 'true');
    assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('toolsmaya_bookmarks')).includes('age-calculator')));
    await actions.getByRole('button', { name: /Share/ }).click();
    assert.equal(await page.evaluate(() => window.__sharedAction.url), baseURL + '/tools/age-calculator');
    await actions.getByRole('button', { name: /Bug \/ Idea/ }).click();
    await page.locator('#maya-suggest-modal').waitFor();
    await page.locator('#maya-suggest-modal').getByRole('button', { name: '✕' }).click();
    await page.locator('#maya-suggest-modal').waitFor({ state: 'detached' });
    // Copy feedback intentionally replaces the label for two seconds.
    // Require its normal label to return before checking it across layouts.
    await actions.getByRole('button', { name: /Copy Result Link/ }).waitFor();
    console.log('PASS: desktop Age Calculator real result, Copy Result Link, Bookmark, Share, Bug / Idea and guide URL');

    await page.locator('.hs-maximize').click();
    await assertPinned(page, 'maximized desktop popup');
    await page.locator('.hs-maximize').click();
    await page.setViewportSize({ width: 900, height: 380 });
    await assertPinned(page, 'short desktop popup');
    await page.evaluate(() => { document.documentElement.setAttribute('data-theme', 'dark'); });
    const dark = await position(page);
    await assertPinned(page, 'dark short desktop popup');
    await page.evaluate(() => { document.documentElement.removeAttribute('data-theme'); });
    assert.notEqual((await position(page)).background, dark.background, 'dock theme did not update');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.querySelector('.maya-share-bar').parentElement.id === 'tool-workspace');
    await assertInline(page, 'responsive resize to mobile width');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForFunction(() => document.querySelector('.maya-share-bar').parentElement.classList.contains('hs-action-dock'));
    await assertPinned(page, 'restored desktop width');
    assert.equal(await page.locator('#ac-birthdate').inputValue(), '2000-01-15');
    console.log('PASS: resize, short window, maximize/restore, light/dark, no content overlap and original mobile order');

    await page.locator('.hs-minimize').click();
    await page.locator('.hs-stage').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.hs-action-dock .maya-share-bar').count(), 0, 'stale dock after minimize');
    await page.locator('#search-input').fill('Net Worth Calculator');
    await page.locator('.tool-card[data-tool-slug="net-worth-calculator"]').first().click();
    await waitBar(page);
    assert.equal(await actions.locator('a').getAttribute('href'), '/blog/net-worth-calculator');
    await assertPinned(page, 'second tool popup');
    await page.locator('.hs-close').click();
    await page.locator('.hs-stage').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.hs-action-dock .maya-share-bar').count(), 0, 'stale dock after close');
    await page.locator('.hs-dock button[data-tool-slug="age-calculator"]').click();
    await waitBar(page);
    assert.equal(await actions.locator('a').getAttribute('href'), '/blog/age-calculator');
    assert.equal(await page.locator('#ac-birthdate').inputValue(), '2000-01-15');
    assert.equal(await actions.getByRole('button', { name: /Bookmarked/ }).getAttribute('aria-pressed'), 'true');
    await actions.locator('a').click();
    await page.waitForURL(baseURL + '/blog/age-calculator');
    console.log('PASS: minimize, close, second tool, cached tool restore and guide navigation');
  } finally { await desktop.close(); }
  for (const fixture of [
    { name: 'real touch mobile', options: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'touch tablet landscape', options: { viewport: { width: 1024, height: 768 }, isMobile: true, hasTouch: true } },
    { name: 'Android tablet external mouse', options: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Tablet) AppleWebKit/537.36 Chrome/125.0 Safari/537.36' }, mustFine: true },
    { name: 'iPadOS desktop UA external mouse', options: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15' }, platform: 'MacIntel', touchPoints: 5, mustFine: true },
    { name: 'touchscreen Windows PC with mouse', options: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36' }, platform: 'Win32', touchPoints: 5, mustFine: true, desktop: true },
    { name: 'desktop-sized native WebView', options: { userAgent: 'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36 ToolsMayaNativeApp/1' } },
    { name: 'legacy native bridge', options: { userAgent: 'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36' }, bridge: true },
    { name: 'embedded tool desktop', options: {}, suffix: '&embed=1' }
  ]) {
    const context = await makeContext(fixture.options);
    try {
      if (fixture.bridge || fixture.platform) await context.addInitScript(({bridge, platform, touchPoints}) => {
        if (bridge) window.ToolsMayaBridge = {};
        if (platform) {
          Object.defineProperty(navigator, 'platform', { configurable: true, value: platform });
          Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: touchPoints });
        }
      }, { bridge: Boolean(fixture.bridge), platform: fixture.platform, touchPoints: fixture.touchPoints });
      const page = await context.newPage();
      await goto(page, 'age-calculator', fixture.suffix || '');
      if (fixture.mustFine) assert.equal((await position(page)).pointer, true, fixture.name + ': fixture must simulate mouse');
      if (fixture.desktop) await assertPinned(page, fixture.name);
      else await assertInline(page, fixture.name);
      console.log('PASS: ' + fixture.name + (fixture.desktop ? ' desktop layout' : ' existing inline layout'));
    } finally { await context.close(); }
  }
  const framed = await makeContext();
  try {
    // Actual iframe without an explicit query parameter must also stay inline,
    // even when the desktop host gives it a wide, fine-pointer viewport.
    const host = baseURL + '/desktop-actions-embed-fixture';
    await framed.route(host, r => r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><meta charset="utf-8"><iframe title="Tool" width="1100" height="740" src="/?tool=age-calculator"></iframe>'
    }));
    const page = await framed.newPage();
    await page.goto(host);
    const frame = await (await page.locator('iframe').elementHandle()).contentFrame();
    assert.ok(frame, 'Missing framed tool');
    await waitBar(frame);
    assert.equal(new URL(frame.url()).pathname, '/tools/age-calculator', 'iframe canonical path changed');
    assert.equal((await position(frame)).pointer, true, 'desktop iframe fixture must simulate mouse');
    await assertInline(frame, 'desktop iframe');
    console.log('PASS: desktop iframe existing inline layout');
  } finally { await framed.close(); }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
