const WORKED_MD = `# Release Notes

Write **clean** Markdown with *emphasis*, ~~old notes~~, and \`*literal* code\`.

- Fast parsing
- Safe links

| Feature | Status |
| --- | --- |
| Live Preview | Ready |`;

export const cases = [
  {
    kind: 'normal',
    name: 'Worked example converts Markdown to HTML and captures input/result',
    async run({ page, check, capture }) {
      const input = page.locator('#md-input');
      const output = page.locator('#md-html-output');
      const stats = page.locator('#md-stats');
      const card = page.locator('.md-html-tool');

      await input.fill(WORKED_MD);
      await capture?.('input', card);

      const html = await output.inputValue();
      check(html.includes('<h1>Release Notes</h1>'), true, 'Converts h1 heading');
      check(html.includes('<code>*literal* code</code>'), true, 'Preserves literal asterisks inside inline code');
      check(html.includes('<del>old notes</del>'), true, 'Converts strikethrough text');
      check(html.includes('<th>Feature</th>') && html.includes('<td>Ready</td>'), true, 'Converts GFM table');
      check((await stats.textContent()).includes('words'), true, 'Displays word and char counts');

      await capture?.('result', card);

      // Capture additional real mobile screenshots for Web Story v3 slides 6 & 7
      await page.getByRole('tab', { name: 'Live Preview' }).click();
      await capture?.('story-preview', card);
      await page.getByRole('tab', { name: 'HTML Code' }).click();
      await page.locator('#md-full-doc').check();
      await capture?.('story-fulldoc', card);
      await page.locator('#md-full-doc').uncheck();
    }
  },
  {
    kind: 'normal',
    name: 'Live Preview tab renders HTML and toggles cleanly',
    async run({ page, check, capture }) {
      const input = page.locator('#md-input');
      const previewBtn = page.getByRole('tab', { name: 'Live Preview' });
      const htmlBtn = page.getByRole('tab', { name: 'HTML Code' });
      const preview = page.locator('#md-preview');

      await input.fill('## Hello\n\n> Quoted line\n\n1. First\n2. Second');
      await previewBtn.click();

      check(await preview.isVisible(), true, 'Live Preview panel becomes visible');
      const text = await preview.textContent();
      check(text.includes('Hello') && text.includes('Quoted line'), true, 'Preview renders heading and blockquote');
      const liCount = await preview.locator('ol li').count();
      check(liCount, 2, 'Preview renders ordered list with 2 items');

      await htmlBtn.click();
      check(await page.locator('#md-html-output').isVisible(), true, 'HTML Code tab restores raw textarea');
    }
  },
  {
    kind: 'normal',
    name: 'Full HTML document wrapper option updates output',
    async run({ page, check, capture }) {
      const input = page.locator('#md-input');
      const toggle = page.locator('#md-full-doc');
      const output = page.locator('#md-html-output');

      await input.fill('# Page Title\n\nBody paragraph.');
      await toggle.check();

      const full = await output.inputValue();
      check(full.includes('<!DOCTYPE html>'), true, 'Includes DOCTYPE declaration');
      check(full.includes('<body>') && full.includes('<h1>Page Title</h1>'), true, 'Wraps converted body inside HTML document');

      await toggle.uncheck();
      const frag = await output.inputValue();
      check(frag.includes('<!DOCTYPE html>'), false, 'Unchecking restores HTML fragment');
    }
  },
  {
    kind: 'boundary',
    name: 'Fenced code block preserves language class and escapes HTML tags',
    async run({ page, check }) {
      const input = page.locator('#md-input');
      const output = page.locator('#md-html-output');

      await input.fill('```js\nconst el = "<div>test</div>";\n```');
      const html = await output.inputValue();
      check(html.includes('<pre><code class="language-js">'), true, 'Renders fenced code block with language class');
      check(html.includes('&lt;div&gt;test&lt;/div&gt;'), true, 'Escapes raw HTML inside code fence');
    }
  },
  {
    kind: 'invalid',
    name: 'Empty and whitespace-only input clears output and disables actions',
    async run({ page, check }) {
      const input = page.locator('#md-input');
      const output = page.locator('#md-html-output');
      const status = page.locator('#md-status');
      const copyBtn = page.getByRole('button', { name: 'Copy HTML' });
      const dlBtn = page.getByRole('button', { name: 'Download .html' });

      await input.fill('   \n\t  ');
      check(await output.inputValue(), '', 'Clears HTML output on whitespace-only input');
      check(await copyBtn.isDisabled(), true, 'Disables Copy button when output is empty');
      check(await dlBtn.isDisabled(), true, 'Disables Download button when output is empty');
      check((await status.textContent()).includes('Enter Markdown'), true, 'Shows honest empty-input guidance');

      await input.fill('# Back again');
      check(await output.inputValue(), '<h1>Back again</h1>', 'Recovers immediately when valid Markdown is entered');
      check(await copyBtn.isDisabled(), false, 'Re-enables Copy button after recovery');
    }
  },
  {
    kind: 'invalid',
    name: 'Unsafe javascript links and raw script tags are neutralized',
    async run({ page, check }) {
      const input = page.locator('#md-input');
      const output = page.locator('#md-html-output');

      await input.fill('<script>alert(1)</script>\n\n[Click](javascript:void(0))');
      const html = await output.inputValue();
      check(html.includes('<script>'), false, 'Escapes raw script tags');
      check(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true, 'Renders script tag as safe escaped text');
      check(html.includes('href="javascript:'), false, 'Blocks javascript: URLs from anchor href');
    }
  },
  {
    kind: 'repeat',
    name: 'Clear and Load Sample buttons reset state cleanly',
    async run({ page, check }) {
      const input = page.locator('#md-input');
      const output = page.locator('#md-html-output');

      await page.locator('.md-html-tool').getByRole('button', { name: 'Clear', exact: true }).click();
      check(await input.inputValue(), '', 'Clear button empties Markdown input');
      check(await output.inputValue(), '', 'Clear button empties HTML output');

      await page.getByRole('button', { name: 'Load Sample' }).click();
      const restored = await output.inputValue();
      check(restored.includes('<h1>Release Notes</h1>'), true, 'Load Sample restores sample Markdown and HTML');
      check(restored.includes('<pre><code class="language-js">'), true, 'Sample includes fenced JS code block');
    }
  }
];
