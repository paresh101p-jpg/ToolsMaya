import {freeAI,hasFreeAI} from './free-ai.mjs';
// Shared Blog Humanizer, Unified LLM Caller & 5-Pill Anti-AI Scorer for ToolsMaya
// Used across:
//   1. Trending blog pipeline (daily_trending_blog.mjs -> humanizeArticleJson)
//   2. Editorial guides (humanize_editorial.mjs -> humanizeEditorialJson)
//   3. General tool guides (generate_blogs.mjs -> humanizeHtmlFile, preserving all <figure> screenshots)

const GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite'];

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
  // High-phrase-predictability SaaS/tool stock blocks (#high-phrase-predictability)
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

export const CORE_WRITING_RULES = `5-PILL ANTI-AI & CLEVERHUMANIZER RULES:
1. PERSONAL VOICE (#lack-of-personal-voice): Write in Maya's natural active editorial first-person ("we", "our", "we noticed", "honestly") — never cold authorless third-person.
2. LOPSIDED PARAGRAPH SHAPES (#overly-consistent-structure): Mix 1-sentence punchy paragraphs (6-14 words) with 3-4 sentence blocks; NEVER write uniform [2, 2, 2] paragraph counts across sections.
3. BREAK RHYTHMS & ENDINGS (#similar-sentence-rhythms / #predictable-sentence-endings):
   - Keep EVERY sentence <= 26 words and include >= 2 ultra-short <= 6-word sentences ("Sounds minor. Tell a registrar that.").
   - NEVER echo heading words inside a section's very first sentence.
   - NEVER stack ", so " / ", yet " / "instead of" or consecutive comma-intro clauses ("For X, ... / Instead of Y, ..."). Stop sentences abruptly on concrete nouns.
4. ZERO KEYWORD/STEM SPAM (#repetitive-keyword-usage / #high-phrase-predictability):
   - Never repeat the top topic stem (like day/days/weekday or month/monthly) more than 3-4 times; replace repeats with natural pronouns ("it", "that span", "the form"). ALWAYS keep ordinary domain terms ("working days", "30 days", "date of birth") — NEVER swap in awkward phrases like "office sessions" or "30 nights".
   - Rewrite stock blocks from scratch (no synonym swaps): ban "with zero uploads", "runs locally in your browser", "that means you can", "peace of mind", "step-by-step", "in real time".
5. NATURAL CONTRACTIONS & CLEAN PUNCTUATION: Use don't, it's, won't, you'll, aren't; ZERO "—" em-dashes; ZERO "Question? Answer." hooks; ZERO "Yes./No./Nope." FAQ starters.`;

export function sanitizeDashes(text = '') {
  return String(text).replace(/\s*—\s*/g, ', ').replace(/,\s*,/g, ',').trim();
}

export async function callHumanizerModel(prompt, responseMimeType = 'application/json') {
  if(hasFreeAI()) return freeAI(prompt,{json:responseMimeType==='application/json'});
  const geminiKey = process.env.GEMINI_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || '';

  if (geminiKey) {
    for (const model of GEMINI_MODELS) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'User-Agent': 'ToolsMaya-Humanizer/1.0' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType, temperature: 0.7 }
              })
            }
          );
          if (res.ok) {
            const j = await res.json();
            const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (txt) return txt;
          }
          if (res.status === 503 || res.status === 429) {
            await new Promise((r) => setTimeout(r, attempt * 2000));
            continue;
          }
          if (res.status === 404) break;
        } catch {}
      }
    }
  }

  if (groqKey) {
    let groqModel = 'llama-3.3-70b-versatile';
    try {
      const mRes = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${groqKey}`, 'User-Agent': 'ToolsMaya-Humanizer/1.0' }
      });
      if (mRes.ok) {
        const mData = await mRes.json();
        const available = (mData.data || []).map((m) => m.id).filter((id) => !id.includes('whisper') && !id.includes('guard'));
        const preferred = available.find((id) => id.includes('70b')) || available.find((id) => id.includes('llama')) || available[0];
        if (preferred) groqModel = preferred;
      }
    } catch {}

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ToolsMaya-Humanizer/1.0',
        Authorization: `Bearer ${groqKey}`
      },
      body: JSON.stringify({
        model: groqModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        ...(responseMimeType === 'application/json' ? { response_format: { type: 'json_object' } } : {})
      })
    });
    if (res.ok) {
      const j = await res.json();
      const txt = j?.choices?.[0]?.message?.content;
      if (txt) return txt;
    }
  }

  throw new Error('Missing GEMINI_API_KEY and GROQ_API_KEY (or all AI providers failed)');
}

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

  const foundBans = BANNED_AI_PHRASES.filter((phrase) => lower.includes(phrase));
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

  const long30 = lengths.filter((n) => n >= 30).length;
  const long40 = lengths.filter((n) => n >= 40).length;
  const shortFragments = lengths.filter((n) => n <= 6).length;

  const tokens = lower.match(/[a-z]{3,}/g) || [];
  const words = text.split(/\s+/).filter(Boolean).length || 1;
  const ttr = tokens.length ? new Set(tokens).size / tokens.length : 1;

  const freq = {};
  const stemFreq = {};
  for (const tok of tokens) {
    if (tok.length >= 4 && !STOPWORDS.has(tok)) {
      freq[tok] = (freq[tok] || 0) + 1;
      const stem = tok.slice(0, 4);
      stemFreq[stem] = (stemFreq[stem] || 0) + 1;
    }
  }
  let topTerm = '', topTermCount = 0;
  for (const [k, v] of Object.entries(freq)) if (v > topTermCount) { topTerm = k; topTermCount = v; }
  let topStem = '', topStemCount = 0;
  for (const [k, v] of Object.entries(stemFreq)) if (v > topStemCount) { topStem = k; topStemCount = v; }

  const topTermPct = tokens.length ? (topTermCount / tokens.length) * 100 : 0;
  const topStemPct = tokens.length ? (topStemCount / tokens.length) * 100 : 0;

  const openers = sentences.map((s) => (s.toLowerCase().match(/^[a-z]+/) || [''])[0]).filter(Boolean);
  let consecSameOpener = 0;
  for (let i = 2; i < openers.length; i++) {
    if (openers[i] === openers[i - 1] && openers[i - 1] === openers[i - 2]) consecSameOpener++;
  }

  const soClauses = (lower.match(/,\s+(?:so|yet)\s+/g) || []).length;
  const insteadClauses = (lower.match(/\b(?:instead of|rather than)\b/g) || []).length;
  const rhythmClones = Math.max(0, soClauses - 1) + Math.max(0, insteadClauses - 1);

  let summaryEndings = 0;
  for (const p of rawParagraphs) {
    const pSents = p.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (SUMMARY_END_RE.test((pSents[pSents.length - 1] || '').trim())) summaryEndings++;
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
  if (topStemCount >= 8 && topStemPct > 5.0) score -= Math.min(10, Math.round((topStemPct - 4.5) * 3));
  if (tokens.length >= 120 && ttr < 0.42) score -= 8;
  if (consecSameOpener > 0) score -= Math.min(10, consecSameOpener * 5);
  if (rhythmClones > 0) score -= Math.min(8, rhythmClones * 3);
  if (words >= 250 && shortFragments < 2) score -= 5;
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
    topStem,
    topStemPct: Number(topStemPct.toFixed(1)),
    ttr: Number(ttr.toFixed(2)),
    consecSameOpener,
    rhythmClones,
    shortFragments,
    summaryEndings,
    firstPersonCount,
    uniformParas,
    contractions,
    questions,
    words
  };
}

function formatDiagnosticIssues(report) {
  if (!report) return '';
  return `\nFix these detected tells: bans=[${report.foundBans.join(', ') || 'none'}], long30+=${report.longSentences30Plus} (MUST BE 0), topStem="${report.topStem}" (${report.topStemPct}% - cut repeats in half using pronouns), emDash=${report.emDashCount} (MUST BE 0), firstPerson=${report.firstPersonCount} (need >=3), shortFragments=${report.shortFragments} (need >=2), rhythmClones=${report.rhythmClones} (need 0), contractions=${report.contractions}.`;
}

function isCleanPass(report) {
  return (
    report.score >= 95 &&
    report.foundBans.length === 0 &&
    report.emDashCount === 0 &&
    report.longSentences30Plus === 0
  );
}

export async function humanizeArticleJson(article, callModelFn = callHumanizerModel) {
  let bestArticle = article;
  let bestReport = scoreHumanization(article);
  console.log(`[Humanizer] Initial score: ${bestReport.score}% (long30=${bestReport.longSentences30Plus}, topStem=${bestReport.topStem}:${bestReport.topStemPct}%, firstPerson=${bestReport.firstPersonCount})`);

  for (let pass = 1; pass <= 2; pass++) {
    if (isCleanPass(bestReport)) break;
    const prompt = `You are Maya, founder of Tools Maya (toolsmaya.com), rewriting this trending article from scratch so it reads naturally human.
${CORE_WRITING_RULES}
6. PRESERVE ALL LINKS & FACTS: Keep every <a href="https://toolsmaya.com/?tool=...">...</a> link intact and keep exact numeric/technical accuracy.${formatDiagnosticIssues(bestReport)}

Return ONLY valid JSON with keys "intro", "sections", and "faqs":
${JSON.stringify({ intro: bestArticle.intro, sections: bestArticle.sections, faqs: bestArticle.faqs })}`;

    try {
      const rewritten = JSON.parse(await callModelFn(prompt, 'application/json'));
      if (
        rewritten &&
        typeof rewritten.intro === 'string' &&
        Array.isArray(rewritten.sections) &&
        rewritten.sections.length >= Math.max(1, (bestArticle.sections || []).length - 1) &&
        Array.isArray(rewritten.faqs)
      ) {
        const candidate = {
          ...bestArticle,
          intro: sanitizeDashes(rewritten.intro),
          sections: rewritten.sections.map((s) => ({
            ...s,
            heading: sanitizeDashes(s.heading),
            paragraphs: (s.paragraphs || []).map(sanitizeDashes)
          })),
          faqs: rewritten.faqs.map((f) =>
            Array.isArray(f) ? [sanitizeDashes(f[0]), sanitizeDashes(f[1])] : { ...f, q: sanitizeDashes(f.q), a: sanitizeDashes(f.a) }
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

export async function humanizeEditorialJson(editorial, callModelFn = callHumanizerModel) {
  let bestEd = editorial;
  let bestReport = scoreHumanization(editorial);
  console.log(`[Humanizer-Editorial] Initial score: ${bestReport.score}% (long30=${bestReport.longSentences30Plus}, topStem=${bestReport.topStem}:${bestReport.topStemPct}%)`);

  for (let pass = 1; pass <= 2; pass++) {
    if (isCleanPass(bestReport)) break;
    const prompt = `You are Maya editing this Tools Maya guide from scratch so it reads naturally human and passes strict detectors.
${CORE_WRITING_RULES}
6. PRESERVE EVERY FACT, NUMBER, FORMULA, DATE, AND WORKED EXAMPLE ACCURACY. Keep >= ${bestEd.sections.length} distinct sections and exact same FAQ pair count.${formatDiagnosticIssues(bestReport)}

Return ONLY valid JSON with keys "sections" (array of {heading, paragraphs}) and "faqs" (array of [question, answer]):
${JSON.stringify({ sections: bestEd.sections, faqs: bestEd.faqs })}`;

    try {
      const parsed = JSON.parse(await callModelFn(prompt, 'application/json'));
      if (
        parsed &&
        Array.isArray(parsed.sections) &&
        parsed.sections.length >= Math.max(3, bestEd.sections.length) &&
        parsed.sections.every((s) => s?.heading && Array.isArray(s.paragraphs) && s.paragraphs.length > 0 && s.paragraphs.every((p) => typeof p === 'string' && p.trim())) &&
        Array.isArray(parsed.faqs) &&
        parsed.faqs.every((f) => Array.isArray(f) && f.length === 2 && f[0]?.trim() && f[1]?.trim())
      ) {
        const candidate = {
          ...bestEd,
          sections: parsed.sections.map((s) => ({
            heading: sanitizeDashes(s.heading),
            paragraphs: s.paragraphs.map(sanitizeDashes)
          })),
          faqs: parsed.faqs.map(([q, a]) => [sanitizeDashes(q), sanitizeDashes(a)])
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

export async function humanizeHtmlFile(html, callModelFn = callHumanizerModel) {
  const match = html.match(/(<article[\s\S]*?>)([\s\S]*?)(<\/article>)/i);
  if (!match) return { html, report: scoreHumanization(html), changed: false };

  const [fullMatch, openTag, , closeTag] = match;
  const preservedFigures = [];
  const workingInner = match[2].replace(/<figure\b[\s\S]*?<\/figure>/gi, (fig) => {
    const token = `[[PRESERVE_FIGURE_${preservedFigures.length}]]`;
    preservedFigures.push(fig);
    return `\n${token}\n`;
  });

  const restoreFigures = (txt) => {
    let out = txt;
    preservedFigures.forEach((fig, i) => {
      const token = `[[PRESERVE_FIGURE_${i}]]`;
      out = out.includes(token) ? out.replace(token, fig) : `${out}\n${fig}`;
    });
    return out;
  };

  let bestInner = workingInner;
  let bestReport = scoreHumanization(workingInner);
  let changed = false;

  for (let pass = 1; pass <= 2; pass++) {
    if (isCleanPass(bestReport)) break;
    const prompt = `You are Maya editing this HTML <article> from scratch so it passes strict AI detectors cleanly.
${CORE_WRITING_RULES}
CRITICAL: Preserve ALL HTML tags, classes, tables, headings, <a href="..."> links, [[PRESERVE_FIGURE_...]] tokens in exact positions, and technical accuracy. Return ONLY raw rewritten inner HTML (no markdown fences).${formatDiagnosticIssues(bestReport)}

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
