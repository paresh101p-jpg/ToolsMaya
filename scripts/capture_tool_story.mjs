import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

/**
 * Capture screenshots for ONE selected tool, never the entire catalog.
 * Usage: node scripts/capture_tool_story.mjs <slug>
 * Optional selectors: MAYA_INPUT_SELECTOR, MAYA_RESULT_SELECTOR.
 * Capture is deliberately strict: a missing result selector is an error, not a fake screenshot.
 */
const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new Error('Provide one valid tool slug');
const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const tool = catalog.tools.find(t => t.slug === slug && t.status === 'live');
if (!tool) throw new Error('Selected tool is not live: ' + slug);
const inputSelector = process.env.MAYA_INPUT_SELECTOR;
const resultSelector = process.env.MAYA_RESULT_SELECTOR;
if (!inputSelector || !resultSelector) throw new Error('Set MAYA_INPUT_SELECTOR and MAYA_RESULT_SELECTOR to real, tool-specific elements');
const baseUrl = process.env.MAYA_BASE_URL || 'https://toolsmaya.com';
const browser = await chromium.launch({headless:true});
const directory = path.join('assets', 'story', slug);
fs.mkdirSync(directory, {recursive:true});
try {
  for (const device of [{width:390,height:844,label:'390',mobile:true},{width:1280,height:900,label:'1280',mobile:false}]) {
    const context = await browser.newContext({viewport:{width:device.width,height:device.height},deviceScaleFactor:1,isMobile:device.mobile,hasTouch:device.mobile});
    try {
      const page = await context.newPage();
      await page.goto(baseUrl + '/?tool=' + encodeURIComponent(slug), {waitUntil:'domcontentloaded',timeout:60000});
      const input = page.locator(inputSelector).first();
      const result = page.locator(resultSelector).first();
      await input.waitFor({state:'visible',timeout:20000});
      await input.screenshot({path:path.join(directory,'input-'+device.label+'.png'),animations:'disabled'});
      await result.waitFor({state:'visible',timeout:20000});
      await result.screenshot({path:path.join(directory,'result-'+device.label+'.png'),animations:'disabled'});
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
console.log('Captured real mobile + desktop input/result screenshots for '+slug);
