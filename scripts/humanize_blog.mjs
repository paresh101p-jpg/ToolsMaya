// Shared Blog Humanizer & CleverHumanizer-Aligned Quality Scorer for ToolsMaya
// Covers:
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
  'crucial role',
  // High-phrase-predictability SaaS/tool stock blocks (CleverHumanizer)
  'with zero uploads',
  'runs locally in your browser',
  'everything runs inside your browser',
  'everything runs locally',
  'that means you can',
  'that keeps every',
  'without leaving your device',
  'never leave your device',
  'never leaves your device',
  'whether you want to',
  'designed to help you',
  'peace of mind',
  'step-by-step',
  'no sign-up required',
  'in real time',
  'with a single click',
  'at a glance',
  'without any hassle',
  'save time and effort',
  'this ensures',
  'this makes it easy',
  'overall, this'
];

const STOPWORDS = new Set([
  'that','this','with','from','your','have','will','what','when','where','which','while',
  'about','into','than','then','them','they','their','there','these','those','only','also',
  'more','most','some','such','just','even','each','other','very','much','make','like',
  'over','work','does','both','here','used','using','between','under','after','before',
  'every','could','should','would','because','instead','rather','without','never','always',
  'tool','tools','maya','free','browser','local','page','value','values','numbers','number'
]);

const FIRST_PERSON_RE = /\b(we|we're|we've|we'll|our|us|honestly|frankly|personally|funny enough|i've)\b/gi;
const CONTRACTION_RE = /\b(don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|it's|that's|there's|here's|what's|who's|you're|we're|they're|i'm|you'll|we'll|i'll|you've|we've|i've|nope|they've|we'd|you'd)\b/gi;
const SUMMARY_END_RE = /^(overall|in short|in summary|ultimately|to sum up|in essence|this ensures|this keeps|this makes)\b/i;

export function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<figcaption[\s\S]*?<\/figcaption>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<section[^>]*>\s*<h2[^>]*>\s*References\s*<\/h2>[\s\S]*?<\/section>/gi, ' ')
    .replace(/<section[^>]*>\s*<div>\s*<strong[^>]*>[^<]*View Interactive Web Story[\s\S]*?<\/section>/gi, ' ')
    .replace(/<section[^>]*>\s*<h2[^>]*>\s*Related tools\s*<\/h2>[\s\S]*?<\/section>/gi, ' ')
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
  const rawParagraphs = typeof input === 'string'
    ? [...input.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => stripHtml(m[1])).filter(Boolean)
    : [
        ...(input.intro ? [stripHtml(input.intro)] : []),
        ...(input.sections || []).flatMap((s) => (s.paragraphs || []).map(stripHtml)),
        ...(input.faqs || []).map((f) => stripHtml(Array.isArray(f) ? f[1] : f?.a || ''))
      ].filter(Boolean);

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
      return wc >= 2 && wc <= 90;
    });

  const lengths = sentences.map((s) => s.split(/\s+/).length);
  const mean = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const variance = lengths.length
    ? lengths.reduce((acc, n) => acc + (n - mean) ** 2, 0) / lengths.length
    : 0;
  const stdDev = Math.sqrt(variance);

  // Detect 30+ and 40+ word sentences (major AI-detector trigger)
  const long30 = lengths.filter((n) => n >= 30).length;
  const long40 = lengths.filter((n) => n >= 40).length;

  const tokens = (lower.match(/[a-z]{3,}/g) || []);
  const words = text.split(/\s+/).filter(Boolean).length || 1;
  const uniqueTokens = new Set(tokens).size;
  const ttr = tokens.length ? uniqueTokens / tokens.length : 1;

  // Repetitive keyword usage (#repetitive-keyword-usage)
  const freq = {};
  for (const tok of tokens) {
    if (tok.length >= 4 && !STOPWORDS.has(tok)) {
      freq[tok] = (freq[tok] || 0) + 1;
    }
  }
  let topTerm = '';
  let topTermCount = 0;
  for (const [k, v] of Object.entries(freq)) {
    if (v > topTermCount) {
      topTerm = k;
      topTermCount = v;
    }
  }
  const topTermPct = tokens.length ? (topTermCount / tokens.length) * 100 : 0;

  // Repeated sentence openers
  const openers = sentences.map((s) => (s.toLowerCase().match(/^[a-z]+/) || [''])[0]).filter(Boolean);
  let consecSameOpener = 0;
  for (let i = 2; i < openers.length; i++) {
    if (openers[i] === openers[i - 1] && openers[i - 1] === openers[i - 2]) {
      consecSameOpener++;
    }
  }

  // Summary wrap-up endings
  let summaryEndings = 0;
  for (const p of rawParagraphs) {
    const pSents = p.split(/(?<=[.!?])\s+/).filter(Boolean);
    const lastSent = pSents[pSents.length - 1] || '';
    if (SUMMARY_END_RE.test(lastSent.trim())) summaryEndings++;
  }

  const firstPersonCount = (text.match(FIRST_PERSON_RE) || []).length;
  const paraSentCounts = rawParagraphs.map((p) => p.split(/(?<=[.!?])\s+/).filter(Boolean).length);
  const uniformParas = paraSentCounts.length >= 4 && new Set(paraSentCounts).size === 1 ? 1 : 0;
  const commaLeadSents = sentences.filter((s) => /^[^.!?]{6,35},\s/.test(s)).length;
  const contractions = (text.match(CONTRACTION_RE) || []).length;
  const contractionPer200 = (contractions / words) * 200;
  const questions = (text.match(/\?/g) || []).length;

  let score = 100;
  score -= foundBans.length * 7;
  if (emDashCount > 0) score -= Math.min(20, emDashCount * 4);
  if (stdDev < 5.0) score -= Math.round((5.0 - stdDev) * 4);
  if (long30 > 0) score -= Math.min(18, long30 * 4 + long40 * 4);
  if (topTermCount >= 6 && topTermPct > 4.2) score -= Math.min(12, Math.round((topTermPct - 4.0) * 3));
  if (tokens.length >= 120 && ttr < 0.42) score -= 8;
  if (consecSameOpener > 0) score -= Math.min(10, consecSameOpener * 5);
  if (summaryEndings > 0) score -= Math.min(10, summaryEndings * 5);
  if (words >= 200 && firstPersonCount < 2) score -= 8;
  if (uniformParas) score -= 6;
  if (sentences.length >= 8 && commaLeadSents / sentences.length > 0.45) score -= 6;
  if (words >= 200 && contractions === 0) score -= 18;
  else if (contractionPer200 < 1.2) score -= 8;
  if (questions < 2) score -= 4;

  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    foundBans,
    emDashCount,
    burstinessStdDev: Number(stdDev.toFixed(2)),
    longSentences30Plus: long30,
    topTerm,
    topTermPct: Number(topTermPct.toFixed(1)),
    ttr: Number(ttr.toFixed(2)),
    consecSameOpener,
    summaryEndings,
    firstPersonCount,
    uniformParas,
    contractions,
    questions,
    words
  };
}

function buildHumanizerPrompt(article, previousReport) {
  const issuesLine = previousReport
    ? `\nFix these exact tells found in the draft: bans=[${previousReport.foundBans.join(', ') || 'none'}], longSentences30Plus=${previousReport.longSentences30Plus} (MUST BE 0 - keep every sentence <=26 words), topRepeatedWord="${previousReport.topTerm}" (${previousReport.topTermPct}% - cut repeats in half using pronouns like it/this/that), emDashes=${previousReport.emDashCount} (MUST BE 0), summaryEndings=${previousReport.summaryEndings} (MUST BE 0), contractions=${previousReport.contractions}.`
    : '';

  return `You are Maya, the human founder of Tools Maya (toolsmaya.com), rewriting your own blog post so it passes strict AI detectors cleanly.

STRICT CLEVERHUMANIZER-ALIGNED RULES:
1. ZERO 30+ WORD SENTENCES: Keep EVERY single sentence <= 26 words. Mix short punchy sentences (4-9 words) with medium ones (12-22 words). Split long multi-clause sentences into two clean sentences.
2. BREAK MULTI-WORD STOCK BLOCKS (#high-phrase-predictability): Do NOT just swap single synonyms inside the old phrasing. Rewrite whole sentences from scratch so common SaaS/AI phrases ("with zero uploads", "runs locally in your browser", "that means you can", "without leaving your device", "peace of mind", "step-by-step", "in real time", "this ensures") NEVER appear.
3. CUT REPETITIVE TOPIC KEYWORDS (#repetitive-keyword-usage): If the main topic noun appears in most sentences, replace half of them with natural pronouns or everyday shorthand ("it", "the form", "that readout", "the file").
4. PERSONAL VOICE + LOPSIDED PARAGRAPHS + RHYTHM (CLEVER AI DETECTOR):
   - Use natural editorial first-person voice ("we", "our", "we noticed", "honestly") so the text doesn't sound authorless.
   - LOPSIDED PARAGRAPH SHAPES: Mix 1-sentence paragraphs (8-14 words) with 3-4 sentence blocks; NEVER write uniform 2-sentence paragraphs across every section.
   - BREAK SENTENCE RHYTHM & ENDINGS: Don't start repeated sentences with comma-separated intro phrases ("For X, ... / Instead of Y, ..."). Split one clause at a comma, stop some sentences abruptly on the concrete noun, and mix short direct questions.
5. ANTI-LLM COPYWRITING PATTERNS:
   - No rhetorical "Question? Answer." paragraph openers ("Need X? Do Y.").
   - No consecutive imperative openers ("Pick...", "Check...", "Switch...") or 3 sentences starting with the same word.
   - Mix paragraph sizes (e.g. 1 sentence, 3 sentences, 4 sentences) and include natural parenthetical asides.
   - Never start FAQ answers with stiff "Yes." / "No." / "Nope." and never end paragraphs with wrap-up summaries ("Overall...", "This keeps...", "This ensures...").
5. NATURAL VOICE: Use everyday contractions (don't, it's, won't, you'll, aren't, that's) and ZERO "—" em-dashes.
6. PRESERVE ALL LINKS & FACTS: Keep every <a href="https://toolsmaya.com/?tool=...">...</a> link intact and keep exact numeric/technical accuracy.${issuesLine}

Return ONLY valid JSON with keys "intro", "sections", and "faqs":
${JSON.stringify({
  intro: article.intro,
  sections: article.sections,
  faqs: article.faqs
})}`;
}

function isCleanPass(report) {
  return (
    report.score >= 95 &&
    report.foundBans.length === 0 &&
    report.emDashCount === 0 &&
    report.longSentences30Plus === 0
  );
}

export async function humanizeArticleJson(article, callModelFn) {
  const initialReport = scoreHumanization(article);
  console.log(`[Humanizer] Initial score: ${initialReport.score}% (bans=${initialReport.foundBans.length}, long30=${initialReport.longSentences30Plus}, topTerm=${initialReport.topTerm}:${initialReport.topTermPct}%)`);

  let bestArticle = article;
  let bestReport = initialReport;

  for (let pass = 1; pass <= 2; pass++) {
    if (isCleanPass(bestReport)) break;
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
        const cleanDash = (t) => String(t).replace(/\s*—\s*/g, ', ').replace(/,\s*,/g, ',');
        const candidate = {
          ...bestArticle,
          intro: cleanDash(rewritten.intro),
          sections: rewritten.sections.map((s) => ({
            ...s,
            heading: cleanDash(s.heading),
            paragraphs: (s.paragraphs || []).map(cleanDash)
          })),
          faqs: rewritten.faqs.map((f) =>
            Array.isArray(f) ? [cleanDash(f[0]), cleanDash(f[1])] : { ...f, q: cleanDash(f.q), a: cleanDash(f.a) }
          )
        };
        const candReport = scoreHumanization(candidate);
        console.log(`[Humanizer] Pass ${pass} score: ${candReport.score}% (long30=${candReport.longSentences30Plus}, bans=${candReport.foundBans.length})`);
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
  console.log(`[Humanizer-Editorial] Initial score: ${initialReport.score}% (long30=${initialReport.longSentences30Plus}, topTerm=${initialReport.topTerm}:${initialReport.topTermPct}%)`);

  let bestEd = editorial;
  let bestReport = initialReport;

  for (let pass = 1; pass <= 2; pass++) {
    if (isCleanPass(bestReport)) break;
    const issues = `Fix: bans=[${bestReport.foundBans.join(', ') || 'none'}], longSentences30Plus=${bestReport.longSentences30Plus} (MUST BE 0 - every sentence <=26 words), topRepeatedWord="${bestReport.topTerm}" (${bestReport.topTermPct}% - cut repeats in half using natural pronouns), emDashes=${bestReport.emDashCount} (MUST BE 0), contractions=${bestReport.contractions}.`;
    const prompt = `You are a practical US editor rewriting this tool guide from scratch so it passes CleverHumanizer, Grammarly, and GPTZero cleanly.
${issues}
STRICT RULES:
1. EVERY SENTENCE <= 26 WORDS: Split any 28+ word sentence into two crisp sentences. Mix 5-9 word punchy lines with 13-22 word explanations.
2. REWRITE PREDICTIVE BLOCKS FROM SCRATCH: Never leave stock phrases ("with zero uploads", "runs locally in your browser", "that means you can", "without leaving your device", "peace of mind", "step-by-step", "in real time", "this ensures") or synonym-swapped skeletons.
3. CUT REPEATED TOPIC WORDS: Stop repeating the tool name/topic noun in every sentence — use natural pronouns ("it", "the form", "that check", "your file").
4. NO LLM PATTERNS: Zero "—" em-dashes; zero "Question? Answer." hooks; zero consecutive imperative openers; zero "Yes./No./Nope." FAQ starters; zero wrap-up conclusions ("Overall...", "This keeps...").
5. PRESERVE EVERY FACT, NUMBER, FORMULA, DATE, AND WORKED EXAMPLE ACCURACY. Keep >= ${bestEd.sections.length} distinct sections and exact same FAQ pair count.

Return ONLY valid JSON with keys "sections" (array of {heading, paragraphs}) and "faqs" (array of [question, answer]):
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
        console.log(`[Humanizer-Editorial] Pass ${pass} score: ${candReport.score}% (long30=${candReport.longSentences30Plus}, bans=${candReport.foundBans.length})`);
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
  let bestReport = scoreHumanization(workingInner);
  let changed = false;

  for (let pass = 1; pass <= 2; pass++) {
    if (isCleanPass(bestReport)) break;
    const issuesLine = `Fix: bans=[${bestReport.foundBans.join(', ') || 'none'}], longSentences30Plus=${bestReport.longSentences30Plus} (MUST BE 0 - keep every sentence <=26 words), topRepeatedWord="${bestReport.topTerm}" (${bestReport.topTermPct}% - cut repeats in half using pronouns), emDashes=${bestReport.emDashCount} (MUST BE 0), contractions=${bestReport.contractions}, questions=${bestReport.questions}.`;
    const prompt = `You are Maya, the human founder of Tools Maya (toolsmaya.com). Rewrite the prose inside this HTML <article> from scratch so it passes strict AI detectors cleanly (no synonym swapping on old templates).
${issuesLine}
RULES: Keep EVERY sentence <= 26 words, vary paragraph lengths, zero "—" em-dashes, zero "Question? Answer." hooks, zero "Yes./No." FAQ starters, zero stock blocks ("with zero uploads", "runs locally in your browser", "that means you can", "peace of mind"), and replace repeated topic nouns with natural pronouns.
CRITICAL: Preserve ALL HTML tags, classes, tables, headings, <a href="..."> links, [[PRESERVE_FIGURE_...]] placeholders in their exact positions, and technical accuracy. Return ONLY the rewritten inner HTML (no markdown fences).

${bestInner}`;

    try {
      const rewrittenInner = (await callModelFn(prompt, 'text/plain'))
        .replace(/^```html\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      if (!rewrittenInner || rewrittenInner.length < bestInner.length * 0.55) break;
      const candReport = scoreHumanization(rewrittenInner);
      console.log(`[Humanizer] HTML Pass ${pass} score: ${candReport.score}% (long30=${candReport.longSentences30Plus}, bans=${candReport.foundBans.length})`);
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
