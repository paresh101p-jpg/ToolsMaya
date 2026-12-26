// Shared 2-Pass Blog Humanizer & 95% Human-Score Gate for ToolsMaya
// Supports:
// 1. Trending blog JSON (daily_trending_blog.mjs -> humanizeArticleJson)
// 2. Editorial JSON guides (scripts/editorial/*.json -> humanizeEditorialJson)
// 3. Generic HTML guides (generate_blogs.mjs -> humanizeHtmlFile, preserving all <figure> screenshots)

const BANNED_AI_PHRASES = [
  "in today's fast-paced",
  "in today's digital",
  'digital landscape',
  'delve into',
  'delving into',
  'unlock the power',
  'game-changer',
  'game changer',
  'it is important to note',
  "it's worth noting",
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
  "whether you're a",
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

const CONTRACTION_RE = /\b(don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|it's|that's|there's|here's|what's|who's|you're|we're|they're|i'm|you'll|we'll|i'll|you've|we've|i've|nope|they've|we'd|you'd)\b/gi;

export function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<figcaption[\s\S]*?<\/figcaption>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\[\[PRESERVE_FIGURE_\d+\]\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function articleToPlainText(article) {
  const parts = [];
  if (article.intro) parts.push(article.intro);
  for (const s of article.sections || []) {
    parts.push(s.heading || '');
    for (const p of s.paragraphs || []) parts.push(stripHtml(p));
  }
  for (const f of article.faqs || []) {
    if (Array.isArray(f)) {
      parts.push(f[0] || '', stripHtml(f[1] || ''));
    } else if (f && typeof f === 'object') {
      parts.push(f.q || '', stripHtml(f.a || ''));
    }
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
    .filter((s) => {
      const wc = s.split(/\s+/).length;
      return wc >= 2 && wc <= 60;
    });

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
  // Em-dashes are a huge GPTZero/Grammarly AI tell; penalize above 1
  if (emDashCount > 0) score -= Math.min(20, emDashCount * 4);
  if (stdDev < 5.5) score -= Math.round((5.5 - stdDev) * 4);
  if (words >= 200 && contractions === 0) score -= 18;
  else if (contractionPer200 < 1.2) score -= 8;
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
    ? `\nFix these specific tells found in the draft: banned phrases=[${previousReport.foundBans.join(', ') || 'none'}], emDashes=${previousReport.emDashCount} (MUST BE 0), burstinessStdDev=${previousReport.burstinessStdDev} (aim >=6.5), contractions=${previousReport.contractions} (use natural contractions like don't, it's, won't, you'll, here's).`
    : '';

  return `You are Maya, the human founder of Tools Maya (toolsmaya.com), editing your own blog post before publishing so it reads 100% like a real person wrote it—NOT an AI.

STRICT HUMANIZATION RULES:
1. HIGH BURSTINESS: Mix very short punchy sentences (4-7 words) with medium ones (12-16 words) and occasional longer explanatory sentences (22-28 words). Never write 3 sentences of the same length in a row.
2. ZERO AI CLICHES: Never use "delve", "tapestry", "unlock", "game-changer", "in today's fast-paced", "moreover", "furthermore", "additionally", "in conclusion", "seamless", "elevate", "leverage", "streamline", "pivotal", "paramount", "comprehensive guide", "it is important to note", "navigating the".
3. ANTI-LLM COPYWRITING PATTERNS (CRITICAL FOR GRAMMARLY/GPTZERO):
   - NEVER open paragraphs with rhetorical "Question? Answer." hooks (e.g. "Need X? Do Y.", "Want faster results? Try this.").
   - NEVER start consecutive paragraphs with imperative verbs ("Pick...", "Switch...", "Watch out...", "Check...").
   - NEVER write uniform 2-sentence paragraphs. Vary paragraph sizes noticeably (mix a 1-sentence paragraph with a 4-5 sentence paragraph).
   - Write like a real person talking plainly over coffee: use natural parenthetical asides (like this one), occasional colloquial phrasing ("truth is", "what usually trips people up", "funny enough"), and start FAQ answers directly without stiff "Yes./No./Nope." openers.
4. NATURAL VOICE & CONTRACTIONS: Use everyday contractions (don't, it's, won't, here's, you'll, that's) and zero "—" em-dashes (use commas or parentheses instead).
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
  console.log(`[Humanizer] Initial score: ${initialReport.score}% (bans=${initialReport.foundBans.length}, emDash=${initialReport.emDashCount}, stdDev=${initialReport.burstinessStdDev}, contractions=${initialReport.contractions})`);

  let bestArticle = article;
  let bestReport = initialReport;

  for (let pass = 1; pass <= 2; pass++) {
    if (bestReport.score >= 95 && bestReport.foundBans.length === 0 && bestReport.emDashCount === 0) break;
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
        console.log(`[Humanizer] Pass ${pass} score: ${candReport.score}% (bans=${candReport.foundBans.length}, emDash=${candReport.emDashCount}, stdDev=${candReport.burstinessStdDev}, contractions=${candReport.contractions})`);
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

export async function humanizeEditorialJson(editorial, callModelFn) {
  const initialReport = scoreHumanization(editorial);
  console.log(`[Humanizer-Editorial] Initial score: ${initialReport.score}% (bans=${initialReport.foundBans.length}, emDash=${initialReport.emDashCount}, stdDev=${initialReport.burstinessStdDev}, contractions=${initialReport.contractions})`);

  let bestEd = editorial;
  let bestReport = initialReport;

  for (let pass = 1; pass <= 2; pass++) {
    if (bestReport.score >= 95 && bestReport.foundBans.length === 0 && bestReport.emDashCount === 0) break;
    const issues = `Fix: bans=[${bestReport.foundBans.join(', ') || 'none'}], emDashes=${bestReport.emDashCount} (replace ALL "—" with commas/periods/parentheses), contractions=${bestReport.contractions} (use natural contractions like don't, it's, won't, you'll, that's), stdDev=${bestReport.burstinessStdDev} (mix 4-8 word punchy sentences with 14-24 word ones).`;
    const prompt = `You are a practical US editor rewriting this tool guide so it reads like a real human wrote it—clear, conversational, helpful, and 100% free of stiff AI phrasing.
${issues}
STRICT RULES:
1. ZERO "—" em-dashes anywhere in sections or faqs.
2. KILL AI/LLM PATTERNS (CRITICAL FOR GRAMMARLY & GPTZERO):
   - Do NOT use rhetorical "Question? Answer." paragraph openers ("Need X? Do Y.", "Born on Feb 29? You won't...").
   - Do NOT start consecutive paragraphs with imperative verbs ("Pick...", "Switch...", "Try...", "Check...").
   - Vary paragraph lengths heavily (mix a 1-line note with a 4-sentence detailed paragraph containing a casual parenthetical aside).
   - Do NOT start FAQ answers with stiff "Yes." / "No." / "Nope." — answer directly in natural spoken US English.
3. Natural US contractions (don't, it's, won't, you'll, here's, that's), varied sentence length, and ZERO AI clichés (delve, moreover, furthermore, additionally, seamless, game-changer, comprehensive, elevate, leverage).
4. PRESERVE EVERY SINGLE FACT, NUMBER, FORMULA, DATE, CURRENCY UNIT, AND EXAMPLE ACCURACY. Do not invent fake personal stories or code details.
5. Keep all section headings distinct, keep at least ${bestEd.sections.length} sections, keep all paragraphs distinct (no duplicates), and keep exact same number of FAQ [question, answer] pairs with unique questions.

Return ONLY valid JSON with exact keys "sections" (array of {heading, paragraphs}) and "faqs" (array of [question, answer]):
${JSON.stringify({ sections: bestEd.sections, faqs: bestEd.faqs })}`;

    try {
      const raw = await callModelFn(prompt, 'application/json');
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.sections) &&
        parsed.sections.length >= Math.max(3, bestEd.sections.length) &&
        parsed.sections.every((s) => s?.heading && Array.isArray(s.paragraphs) && s.paragraphs.length > 0 && s.paragraphs.every((p) => typeof p === 'string' && p.trim())) &&
        Array.isArray(parsed.faqs) &&
        parsed.faqs.every((f) => Array.isArray(f) && f.length === 2 && f[0]?.trim() && f[1]?.trim())
      ) {
        const cleanDash = (txt) => String(txt).replace(/\s*—\s*/g, ', ').replace(/,\s*,/g, ',');
        const candidate = {
          ...bestEd,
          sections: parsed.sections.map((s) => ({
            heading: cleanDash(s.heading),
            paragraphs: s.paragraphs.map(cleanDash)
          })),
          faqs: parsed.faqs.map(([q, a]) => [cleanDash(q), cleanDash(a)])
        };
        const candReport = scoreHumanization(candidate);
        console.log(`[Humanizer-Editorial] Pass ${pass} score: ${candReport.score}% (bans=${candReport.foundBans.length}, emDash=${candReport.emDashCount}, stdDev=${candReport.burstinessStdDev}, contractions=${candReport.contractions})`);
        if (candReport.score >= bestReport.score) {
          bestEd = candidate;
          bestReport = candReport;
        }
      }
    } catch (err) {
      console.warn(`[Humanizer-Editorial] Pass ${pass} skipped (${err.message}); keeping best draft (${bestReport.score}%).`);
      break;
    }
  }

  return { editorial: bestEd, report: bestReport };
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
    if (bestReport.score >= 95 && bestReport.foundBans.length === 0 && bestReport.emDashCount === 0) break;
    const issuesLine = `Fix these specific tells: banned=[${bestReport.foundBans.join(', ') || 'none'}], emDashes=${bestReport.emDashCount} (MUST BE 0; use commas/periods instead of "—"), burstinessStdDev=${bestReport.burstinessStdDev} (mix 4-7 word punchy sentences with 14-26 word ones so stdDev >= 6.5), contractions=${bestReport.contractions} (use natural contractions like don't, it's, won't, here's, you'll), questions=${bestReport.questions} (include >=2 direct questions).`;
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
      console.log(`[Humanizer] HTML Pass ${pass} score: ${candReport.score}% (bans=${candReport.foundBans.length}, emDash=${candReport.emDashCount}, stdDev=${candReport.burstinessStdDev}, contractions=${candReport.contractions})`);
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
