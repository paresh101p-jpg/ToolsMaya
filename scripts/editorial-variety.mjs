// Deterministic editorial safeguards for the selected guide only. These flag
// concrete repetition risks, not AI authorship or an invented quality score.
import assert from 'node:assert/strict';

const words = s => String(s ?? '').normalize('NFKC').toLowerCase()
  .replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [];
const norm = s => words(s).join(' ');
const body = a => (a.sections ?? []).flatMap(s => s.paragraphs ?? []);
const passages = a => [...body(a), ...(a.faqs ?? []).map(f => f[1])];
const grams = (tokens, n = 4) => new Set(tokens.slice(0, -(n - 1))
  .map((_, i) => tokens.slice(i, i + n).join(' ')));
function nearCopy(a, b, minimum = 16, threshold = 0.72) {
  const x = words(a), y = words(b);
  if (Math.min(x.length, y.length) < minimum) return false;
  const A = grams(x), B = grams(y);
  let shared = 0;
  for (const g of A) if (B.has(g)) shared++;
  return shared / A.size >= threshold && shared / B.size >= threshold;
}

// Deliberately exclude common single-digit defaults and count distinct
// meaningful figures, not the number of times a number is printed.
const figures = s => new Set((String(s ?? '').match(/\d[\d,]*(?:\.\d+)?/g) ?? [])
  .map(n => n.replace(/,/g, '')).map(Number).filter(n => Number.isFinite(n) && Math.abs(n) >= 10));
const sharedCount = (a, b) => [...a].filter(x => b.has(x)).length;

export function checkEditorialVariety(a) {
  const sections = a.sections ?? [];
  const counts = sections.map(s => s.paragraphs.length);
  assert.ok(counts.length < 5 || counts[0] < 2 || !counts.every(n => n === counts[0]),
    'Uniform article rhythm: every section has the same paragraph count; organize around actual reader questions instead');
  const all = passages(a);
  for (let i = 0; i < all.length; i++) {
    const p = norm(all[i]);
    assert.ok(!/^(in todays fast paced world|in the ever evolving landscape|in this comprehensive guide|whether youre a beginner or a seasoned professional)\b/.test(p),
      'Generic opening in passage ' + (i + 1) + '; replace with a tool-specific fact or question');
    for (let j = i + 1; j < all.length; j++) {
      assert.ok(!(p === norm(all[j]) && words(p).length >= 8) && !nearCopy(all[i], all[j], 12),
        'Repeated explanation in passages ' + (i + 1) + ' and ' + (j + 1) + '; FAQs must answer a different question');
    }
  }
  const input = figures(a.example?.input);
  if (input.size >= 3) for (const s of sections) {
    const used = figures(s.paragraphs.join(' '));
    const matching = sharedCount(input, used);
    assert.ok(matching < 3 || matching / input.size < 0.6,
      'Worked example inputs repeated in section "' + s.heading + '"; the dedicated illustrated example already shows them. Explain the result or a different useful scenario instead');
  }
}

// Compare the selected draft against approved editorial source records, not
// the common HTML chrome, screenshot captions, legal language or SEO schema.
export function checkEditorialSimilarity(a, other, filename) {
  const first = words(body(a)[0]), prior = words(body(other)[0]);
  assert.ok(first.length < 12 || prior.length < 12 ||
    first.slice(0, 12).join(' ') !== prior.slice(0, 12).join(' '),
    'Reused article opening: ' + filename + '; write the lead for this tool');
  const headings = new Set((a.sections ?? []).map(s => norm(s.heading)));
  const oldHeadings = new Set((other.sections ?? []).map(s => norm(s.heading)));
  const shared = sharedCount(headings, oldHeadings);
  assert.ok(shared < 3 || shared / Math.min(headings.size, oldHeadings.size) < 0.75,
    'Reused article headings: ' + filename + '; choose a tool-specific outline');
  for (const p of body(a)) for (const previous of body(other)) {
    assert.ok(!nearCopy(p, previous, 20, 0.78),
      'Near-copy of an editorial paragraph in ' + filename + '; rewrite for this tool');
  }
}
