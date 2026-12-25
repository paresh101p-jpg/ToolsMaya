import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const catalogPath = path.join(rootDir, 'tools_catalog.json');
const indexPath = path.join(rootDir, 'index.html');

const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const toolsList = Array.isArray(catalog) ? catalog : (catalog.tools || []);
const liveCount = toolsList.filter((t) => !t.status || t.status === 'live').length;

const titleText = `${liveCount}+ Free Online Tools — PDF, Image, Tax &amp; Dev | Tools Maya`;
const descText = `Find ${liveCount}+ free browser tools for PDFs, images, US finance, unit conversions, and developer tasks. Check each tool for privacy and service requirements.`;

let html = fs.readFileSync(indexPath, 'utf8');

html = html
  .replace(/<title>.*?<\/title>/, `<title>${titleText}</title>`)
  .replace(
    /<meta name="description"\s+content="[^"]*" \/>/,
    `<meta name="description" content="${descText}" />`
  )
  .replace(
    /<meta property="og:title" content=".*?" \/>/,
    `<meta property="og:title" content="${titleText}" />`
  )
  .replace(
    /<meta property="og:description"\s+content="[^"]*" \/>/,
    `<meta property="og:description" content="${descText}" />`
  )
  .replace(
    /<meta property="og:image:alt" content=".*?" \/>/,
    `<meta property="og:image:alt" content="${titleText}" />`
  )
  .replace(
    /<meta name="twitter:title" content=".*?" \/>/,
    `<meta name="twitter:title" content="${titleText}" />`
  )
  .replace(
    /<meta name="twitter:description" content=".*?" \/>/,
    `<meta name="twitter:description" content="${descText}" />`
  );

html=html.replace(/Explore \d+\+ free online tools in one place/g,'Explore '+liveCount+'+ free online tools in one place');
fs.writeFileSync(indexPath, html, 'utf8');
console.log(`Updated index.html SEO tags for ${liveCount}+ live tools.`);
