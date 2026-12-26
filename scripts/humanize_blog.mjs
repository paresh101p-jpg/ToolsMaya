// Shared 2-Pass Blog Humanizer & 95% Human-Score Gate for ToolsMaya
// Works with structured article JSON (daily_trending_blog.mjs) and HTML guides (generate_blogs.mjs)

const BANNED_AI_PHRASES = [
  'in today\'s fast-paced',
  'in today\'s digital',
  'digital landscape',
  'delve into',
  'delving into',
  'unlock the power',
  'game-changer',
  'game changer',
  'it is important to note',
  'it\'s worth noting',
  'in conclusion',
  'to summarize',
  'moreover',
  'furthermore',
  'additionally',
  'consequently',
  'revolutionize',
  'testament to',
  'tapestry',
  'seamless',
  'seamlessly',
  'elevate your',
  'pivotal',
  'paramount',
  'leverage',
  'streamline',
  'comprehensive guide',
  'whether you\'re a',
  'navigating the',
  'embark on',
  'dive deep',
  'deep dive',
  'harness the power',
  'at the end of the day',
  'stands out as',
  'plays a crucial role',
  'crucial role'
];

const CONTRACTION_RE = /\b(don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|it's|that's|there's|here's|what's|who's|you're|we're|they're|i'm|you'll|we'll|i'll|you've|we've|i've)\b/gi;

export function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function articleToPlainText(article) {
  const parts = [article.intro || ''];
  for (const s of article.sections || []) {
    parts.push(s.heading || '');
    for (const p of s.paragraphs || []) parts.push(stripHtml(p));
  }
  for (const f of article.faqs || []) {
    parts.push(f.q || '', stripHtml(f.a || ''));
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function scoreHumanization(input) {
  const text = typeof input === 'string' ? stripHtml(input) : articleToPlainText(input);
  const lower = text.toLowerCase();

  const foundBans = [];
  for (const phrase of BANNED_AI_PHRASES) {
    if (lower.includes(phrase)) foundBans.push(phrase);
  }

  const emDashCount = (text.match(/—/g) || []).length;
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 2);

  const lengths = sentences.map((s) => s.split(/\s+/).length);
  const mean = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const variance = lengths.length
    ? lengths.reduce((acc, n) => acc + (n - mean) ** 2, 0) / lengths.length
    : 0;
  const stdDev = Math.sqrt(variance);

  const words = text.split(/\s+/).filter(Boolean).length || 1;
  const contractions = (text.match(CONTRACTION_RE) || []).length;
  const contractionPer200 = (contractions / words) * 200;
  const questions = (text.match(/\?/g) || []).length;

  let score = 100;
  score -= foundBans.length * 8;
  if (emDashCount > 3) score -= Math.min(12, (emDashCount - 3) * 3);
  if (stdDev < 5.5) score -= Math.round((5.5 - stdDev) * 4);
  if (contractionPer200 < 1.2) score -= 8;
  if (questions < 2) score -= 4;

  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    foundBans,
    emDashCount,
    burstinessStdDev: Number(stdDev.toFixed(2)),
    contractions,
    questions,
    words
  };
}

function buildHumanizerPrompt(article, previousReport) {
  const issuesLine = previousReport
    ? `\nFix these specific tells found in the draft: banned phrases=[${previousReport.foundBans.join(', ') || 'none'}], emDashes=${previousReport.emDashCount} (keep <=2), burstinessStdDev=${previousReport.burstinessStdDev} (aim >=7.0), contractions=${previousReport.contractions} (use more natural contractions).`
    : '';

  return `You are Maya, the human founder of Tools Maya (toolsmaya.com), editing your own blog post before publishing so it reads 100% like a real person wrote it—NOT an AI.

STRICT HUMANIZATION RULES:
1. HIGH BURSTINESS: Mix very short punchy sentences (4-7 words) with medium ones (12-16 words) and occasional longer explanatory sentences (22-28 words). Never write 3 sentences of the same length in a row.
2. ZERO AI CLICHES: Never use "delve", "tapestry", "unlock", "game-changer", "in today's fast-paced", "moreover", "furthermore", "additionally", "in conclusion", "seamless", "elevate", "leverage", "streamline", "pivotal", "paramount", "comprehensive guide", "it is important to note", "navigating the".
3. NATURAL VOICE: Use everyday contractions (don't, it's, won't, here's, you'll, that's). Include honest caveats or practical trade-offs, direct reader questions, and concrete numbers/examples.
4. MINIMAL EM-DASHES: Use at most 1-2 "—" em-dashes in the entire article. Prefer commas, periods, or parentheses.
5. PRESERVE ALL LINKS & FACTS: Keep every single <a href="https://toolsmaya.com/?tool=...">...</a> link intact inside the paragraphs, keep the same section structure and at least 90% of the word count.${issuesLine}

Return ONLY valid JSON with the exact keys "intro", "sections", and "faqs" (same schema as input):
${JSON.stringify({
  intro: article.intro,
  sections: article.sections,
  faqs: article.faqs
})}`;
}

export async function humanizeArticleJson(article, callModelFn) {
  const initialReport = scoreHumanization(article);
  console.log(`[Humanizer] Initial score: ${initialReport.score}% (bans=${initialReport.foundBans.length}, stdDev=${initialReport.burstinessStdDev}, contractions=${initialReport.contractions})`);

  let bestArticle = article;
  let bestReport = initialReport;

  for (let pass = 1; pass <= 2; pass++) {
    if (bestReport.score >= 95 && bestReport.foundBans.length === 0) break;
    try {
      const prompt = buildHumanizerPrompt(bestArticle, bestReport);
      const raw = await callModelFn(prompt, 'application/json');
      const rewritten = JSON.parse(raw);
      if (
        rewritten &&
        typeof rewritten.intro === 'string' &&
        Array.isArray(rewritten.sections) &&
        rewritten.sections.length >= Math.max(1, (bestArticle.sections || []).length - 1) &&
        Array.isArray(rewritten.faqs)
      ) {
        const candidate = {
          ...bestArticle,
          intro: rewritten.intro,
          sections: rewritten.sections,
          faqs: rewritten.faqs
        };
        const candReport = scoreHumanization(candidate);
        console.log(`[Humanizer] Pass ${pass} score: ${candReport.score}% (bans=${candReport.foundBans.length}, stdDev=${candReport.burstinessStdDev}, contractions=${candReport.contractions})`);
        if (candReport.score >= bestReport.score) {
          bestArticle = candidate;
          bestReport = candReport;
        }
      }
    } catch (err) {
      console.warn(`[Humanizer] Pass ${pass} skipped (${err.message}); keeping best draft (${bestReport.score}%).`);
      break;
    }
  }

  return { article: bestArticle, report: bestReport };
}

export async function humanizeHtmlFile(html, callModelFn) {
  const match = html.match(/(<article[\s\S]*?>)([\s\S]*?)(<\/article>)/i);
  if (!match) return { html, report: scoreHumanization(html), changed: false };

  const [fullMatch, openTag, , closeTag] = match;

  // Protect all <figure>...</figure> (screenshots/illustrations) so the LLM can NEVER drop them
  const preservedFigures = [];
  let workingInner = match[2].replace(/<figure\b[\s\S]*?<\/figure>/gi, (fig) => {
    const token = `[[PRESERVE_FIGURE_${preservedFigures.length}]]`;
    preservedFigures.push(fig);
    return `\n${token}\n`;
  });

  const restoreFigures = (txt) => {
    let out = txt;
    preservedFigures.forEach((fig, i) => {
      const token = `[[PRESERVE_FIGURE_${i}]]`;
      if (out.includes(token)) {
        out = out.replace(token, fig);
      } else {
        out += `\n${fig}`;
      }
    });
    return out;
  };

  let bestInner = workingInner;
  let bestReport = scoreHumanization(bestInner);
  let changed = false;

  for (let pass = 1; pass <= 2; pass++) {
    if (bestReport.score >= 95 && bestReport.foundBans.length === 0) break;
    const issuesLine = `Fix these specific tells: banned=[${bestReport.foundBans.join(', ') || 'none'}], emDashes=${bestReport.emDashCount} (keep <=2), burstinessStdDev=${bestReport.burstinessStdDev} (mix 4-7 word punchy sentences with 14-26 word ones so stdDev >= 6.5), contractions=${bestReport.contractions} (use natural contractions like don't, it's, won't, here's, you'll), questions=${bestReport.questions} (include >=2 direct questions).`;
    const prompt = `You are Maya, the human founder of Tools Maya (toolsmaya.com). Rewrite the prose inside this HTML <article> so it sounds 100% human-written (95%+ natural human rhythm).
${issuesLine}
CRITICAL: Preserve ALL HTML tags, classes, tables, headings, <a href="..."> links, [[PRESERVE_FIGURE_...]] placeholders in their exact positions, and technical accuracy. Return ONLY the rewritten inner HTML (no markdown fences).

${bestInner}`;

    try {
      const rewrittenInner = (await callModelFn(prompt, 'text/plain'))
        .replace(/^```html\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      if (!rewrittenInner || rewrittenInner.length < bestInner.length * 0.55) break;
      const candReport = scoreHumanization(rewrittenInner);
      console.log(`[Humanizer] HTML Pass ${pass} score: ${candReport.score}% (bans=${candReport.foundBans.length}, stdDev=${candReport.burstinessStdDev}, contractions=${candReport.contractions})`);
      if (candReport.score >= bestReport.score) {
        bestInner = rewrittenInner;
        bestReport = candReport;
        changed = true;
      }
    } catch (err) {
      console.warn(`[Humanizer] HTML Pass ${pass} skipped: ${err.message}`);
      break;
    }
  }

  return {
    html: changed ? html.replace(fullMatch, `${openTag}\n${restoreFigures(bestInner)}\n${closeTag}`) : html,
    report: bestReport,
    changed
  };
}
