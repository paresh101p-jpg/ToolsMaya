#!/usr/bin/env python3
"""
Real ML AI-Text Detector & Auto-Rewrite Gate for ToolsMaya
Uses Hugging Face CPU-friendly RoBERTa (`Hello-SimpleAI/chatgpt-detector-roberta`)
+ CleverHumanizer stylometric checks (predictable phrase blocks, 30+ word sentences, TTR)
to verify and iteratively rewrite flagged blog paragraphs until Human score >= target (default 95%).

Usage:
  python3 scripts/ml_human_gate.py --slug=age-calculator
  python3 scripts/ml_human_gate.py --slug=mortgage-calculator --fix --threshold=0.95
  python3 scripts/ml_human_gate.py --files blog/a.html blog/b.html --fix
"""

import argparse
import html as html_mod
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

MODEL_ID = "Hello-SimpleAI/chatgpt-detector-roberta"
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
GROQ_KEY = os.environ.get("GROQ_API_KEY", "")

_DETECTOR = None


def get_detector():
    global _DETECTOR
    if _DETECTOR is None:
        from transformers import pipeline
        print(f"[ML-Gate] Loading CPU detector: {MODEL_ID} ...")
        _DETECTOR = pipeline(
            "text-classification",
            model=MODEL_ID,
            tokenizer=MODEL_ID,
            device=-1,
        )
    return _DETECTOR


def strip_ignored_sections(inner: str) -> str:
    inner = re.sub(r"<script[\s\S]*?</script>", " ", inner, flags=re.I)
    inner = re.sub(r"<style[\s\S]*?</style>", " ", inner, flags=re.I)
    inner = re.sub(r"<figure[\s\S]*?</figure>", " ", inner, flags=re.I)
    inner = re.sub(r"<table[\s\S]*?</table>", " ", inner, flags=re.I)
    inner = re.sub(r"<section[^>]*>\s*<h2[^>]*>\s*References\s*</h2>[\s\S]*?</section>", " ", inner, flags=re.I)
    inner = re.sub(r"<section[^>]*>\s*<h2[^>]*>\s*Worked example\s*</h2>[\s\S]*?</section>", " ", inner, flags=re.I)
    inner = re.sub(r"<section[^>]*>\s*<div>\s*<strong[^>]*>[^<]*View Interactive Web Story[\s\S]*?</section>", " ", inner, flags=re.I)
    return inner


def clean_p_text(raw_p: str) -> str:
    clean = re.sub(r"<[^>]+>", " ", raw_p)
    clean = html_mod.unescape(clean)
    return re.sub(r"\s+", " ", clean).strip()


def extract_prose_paragraphs(html_text: str) -> list[str]:
    """Extract clean article prose paragraphs (excluding figures, tables, worked examples, references, promo card)."""
    m = re.search(r"<article\b[^>]*>([\s\S]*?)</article>", html_text, re.IGNORECASE)
    inner = strip_ignored_sections(m.group(1) if m else html_text)
    paras = []
    for raw_p in re.findall(r"<p\b[^>]*>([\s\S]*?)</p>", inner, flags=re.I):
        clean = clean_p_text(raw_p)
        if len(clean.split()) >= 10:
            paras.append(clean)
    return paras


def human_prob_for_text(detector, text: str) -> float:
    res = detector(text, truncation=True, max_length=512)[0]
    label = str(res.get("label", "")).lower()
    score = float(res.get("score", 0.0))
    if "human" in label or label == "real" or label == "label_0":
        return score
    return 1.0 - score


def evaluate_paragraphs(detector, paras: list[str], threshold: float):
    if not paras:
        return 1.0, []
    scores = []
    flagged = []
    for i, p in enumerate(paras):
        hp = human_prob_for_text(detector, p)
        long_sents = [
            s.strip()
            for s in re.split(r"(?<=[.!?])\s+", p)
            if len(s.split()) >= 30
        ]
        scores.append(hp)
        if hp < threshold or long_sents:
            flagged.append({
                "index": i,
                "text": p,
                "human_pct": round(hp * 100, 1),
                "long_sentences": [len(s.split()) for s in long_sents],
            })
    avg_human = sum(scores) / len(scores)
    return avg_human, flagged


def call_llm_json(prompt: str) -> str:
    ua = {"Content-Type": "application/json", "User-Agent": "ToolsMaya-Humanizer/1.0"}
    if GEMINI_KEY:
        for model in ("gemini-3.1-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-3.5-flash-lite"):
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GEMINI_KEY}"
                payload = json.dumps({
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.72},
                }).encode("utf-8")
                req = urllib.request.Request(url, data=payload, headers=ua)
                with urllib.request.urlopen(req, timeout=60) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    txt = data["candidates"][0]["content"]["parts"][0]["text"]
                    if txt:
                        return txt
            except Exception as exc:
                print(f"[ML-Gate] Gemini ({model}) note: {exc}")
    if GROQ_KEY:
        url = "https://api.groq.com/openai/v1/chat/completions"
        payload = json.dumps({
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.72,
            "response_format": {"type": "json_object"},
        }).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            headers={**ua, "Authorization": f"Bearer {GROQ_KEY}"},
        )
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["choices"][0]["message"]["content"]
    raise RuntimeError("Missing GEMINI_API_KEY and GROQ_API_KEY (or API calls failed)")


RULES_BLOCK = """WHY DETECTORS FLAGGED THEM & HOW TO FIX FROM SCRATCH:
1. HIGH PHRASE PREDICTABILITY: Do NOT swap single words or synonyms inside the old sentence skeleton. Rewrite flagged clauses completely from scratch in natural spoken US English.
2. ZERO LONG RUN-ON SENTENCES: Every sentence MUST be <= 26 words. Break any 28+ word explanation cleanly into two varied sentences (mix short 5-9 word punchy lines with 13-22 word explanations).
3. BAN MULTI-WORD STOCK BLOCKS: Never write "with zero uploads", "runs locally in your browser", "that means you can", "that keeps every", "without leaving your device", "peace of mind", "step-by-step", "in real time", "whether you want to", "this ensures", or "Yes./No./Nope." FAQ starters.
4. CUT TOPIC WORD & STEM REPETITION (#repetitive-keyword-usage): Never repeat the same root stem (day/days/weekday, month/monthly) more than 3 times; swap repeats for natural pronouns ("it", "that span", "the form", "that check"). Keep exact ordinary domain words ("working days", "30 days", "date of birth") cleanly.
4b. PERSONAL VOICE & LOPSIDED PARAGRAPHS (#lack-of-personal-voice / #overly-consistent-structure): Write in Maya's first-person editorial voice ("we", "our", "honestly", "we noticed"). Mix 1-sentence paragraphs with 3-4 sentence blocks; NEVER write uniform [2, 2, 2] paragraphs.
4c. BREAK RHYTHMS & ENDINGS (#similar-sentence-rhythms / #predictable-sentence-endings): Include >=2 crisp <=6-word punchy sentences, NEVER echo heading words in Sentence 1, never stack ", so " or "instead of" templates, and stop sentences abruptly on concrete nouns.
5. NATURAL CONTRACTIONS & ASIDES: Use don't, it's, won't, you'll, aren't, that's; ZERO "—" em-dashes; avoid 3 sentences starting with the same word or symmetrical "X does A, while Y does B" balance."""


def rewrite_editorial_flagged(slug: str, ed_path: Path, flagged: list[dict], round_num: int) -> bool:
    ed = json.loads(ed_path.read_text(encoding="utf-8"))
    flagged_summary = "\n".join(
        f"- Paragraph {f['index']+1} (ML Human={f['human_pct']}%, long_30w={f['long_sentences']}): {f['text'][:240]}"
        for f in flagged[:8]
    )
    prompt = f"""You are editing {slug} for Tools Maya so every paragraph passes strict AI-content detectors (RoBERTa / GPTZero / WriteHuman) at 95%+ Human.
In round {round_num}, these paragraphs were flagged:
{flagged_summary}

{RULES_BLOCK}
6. PRESERVE EVERY NUMBER, FORMULA, DATE, FEATURE NAME, AND FACT ACCURATELY. Keep same section count ({len(ed['sections'])}) and exact FAQ count ({len(ed['faqs'])}).

Return ONLY valid JSON with keys "sections" (array of {{heading, paragraphs}}) and "faqs" (array of [question, answer]):
{json.dumps({"sections": ed["sections"], "faqs": ed["faqs"]}, ensure_ascii=False)}"""

    raw = call_llm_json(prompt)
    parsed = json.loads(raw)
    clean_dash = lambda t: re.sub(r",\s*,", ",", re.sub(r"\s*—\s*", ", ", str(t))).strip()
    if (
        isinstance(parsed.get("sections"), list)
        and len(parsed["sections"]) >= len(ed["sections"])
        and all(isinstance(s.get("paragraphs"), list) and len(s["paragraphs"]) > 0 for s in parsed["sections"])
        and isinstance(parsed.get("faqs"), list)
        and len(parsed["faqs"]) == len(ed["faqs"])
    ):
        ed["sections"] = [
            {"heading": clean_dash(s["heading"]), "paragraphs": [clean_dash(p) for p in s["paragraphs"]]}
            for s in parsed["sections"]
        ]
        ed["faqs"] = [[clean_dash(q), clean_dash(a)] for q, a in parsed["faqs"]]
        ed_path.write_text(json.dumps(ed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        subprocess.run(["node", "scripts/humanize_editorial.mjs", f"--slug={slug}", "--sync-only"], check=True)
        return True
    return False


def rewrite_html_flagged(slug: str, blog_path: Path, detector, threshold: float, round_num: int) -> bool:
    """Safely rewrite ONLY flagged prose <p> inner HTML blocks in a non-editorial article without touching figures/tables/card."""
    full_html = blog_path.read_text(encoding="utf-8")
    art_m = re.search(r"(<article\b[^>]*>)([\s\S]*?)(</article>)", full_html, flags=re.I)
    if not art_m:
        return False

    art_inner = art_m.group(2)
    # Identify offsets inside art_inner that belong to excluded regions so we never mutate them
    excluded_spans = []
    for pat in (
        r"<script[\s\S]*?</script>",
        r"<style[\s\S]*?</style>",
        r"<figure[\s\S]*?</figure>",
        r"<table[\s\S]*?</table>",
        r"<section[^>]*>\s*<h2[^>]*>\s*References\s*</h2>[\s\S]*?</section>",
        r"<section[^>]*>\s*<h2[^>]*>\s*Worked example\s*</h2>[\s\S]*?</section>",
        r"<section[^>]*>\s*<div>\s*<strong[^>]*>[^<]*View Interactive Web Story[\s\S]*?</section>",
    ):
        for rm in re.finditer(pat, art_inner, flags=re.I):
            excluded_spans.append((rm.start(), rm.end()))

    def in_excluded(pos: int) -> bool:
        return any(s <= pos < e for s, e in excluded_spans)

    editable = []
    for pm in re.finditer(r"(<p\b[^>]*>)([\s\S]*?)(</p>)", art_inner, flags=re.I):
        if in_excluded(pm.start()):
            continue
        plain = clean_p_text(pm.group(2))
        if len(plain.split()) < 10:
            continue
        hp = human_prob_for_text(detector, plain)
        has_long = any(len(s.split()) >= 30 for s in re.split(r"(?<=[.!?])\s+", plain))
        if hp < threshold or has_long:
            editable.append((pm.start(2), pm.end(2), pm.group(2), round(hp * 100, 1)))

    if not editable:
        return False

    batch = editable[:10]
    items = [{"id": idx, "human_pct": item[3], "html": item[2]} for idx, item in enumerate(batch)]
    prompt = f"""Rewrite ONLY these {len(items)} flagged <p> inner HTML snippets from blog/{slug}.html (Round {round_num}) so they score 95%+ Human on RoBERTa / GPTZero / WriteHuman.

{RULES_BLOCK}
6. Preserve any inline <a href="...">...</a> links, <strong>, <code> tags inside each snippet verbatim. Return ONLY valid JSON: {{"items": [{{"id": 0, "html": "..."}}, ...]}}.

INPUT SNIPPETS:
{json.dumps(items, ensure_ascii=False)}"""

    raw = call_llm_json(prompt)
    parsed = json.loads(raw)
    by_id = {int(x["id"]): str(x["html"]).strip() for x in parsed.get("items", []) if isinstance(x, dict) and "id" in x and x.get("html")}
    if not by_id:
        return False

    clean_dash = lambda t: re.sub(r"\s*—\s*", ", ", t)
    rebuilt = []
    cursor = 0
    changed = False
    for idx, (s_pos, e_pos, orig_inner, _) in enumerate(batch):
        rebuilt.append(art_inner[cursor:s_pos])
        cand = clean_dash(by_id.get(idx, orig_inner))
        # Ensure original anchors survive if any were present
        orig_links = re.findall(r'<a\b[^>]*href="[^"]+"[^>]*>', orig_inner, flags=re.I)
        if orig_links and not all(lnk.split('href="')[1].split('"')[0] in cand for lnk in orig_links):
            rebuilt.append(orig_inner)
        elif cand:
            rebuilt.append(cand)
            changed = True
        else:
            rebuilt.append(orig_inner)
        cursor = e_pos
    rebuilt.append(art_inner[cursor:])

    if not changed:
        return False

    new_html = full_html[:art_m.start(2)] + "".join(rebuilt) + full_html[art_m.end(2):]
    blog_path.write_text(new_html, encoding="utf-8")
    return True


def process_blog(detector, blog_path: Path, threshold: float, fix: bool, max_rounds: int) -> tuple[bool, float]:
    slug = blog_path.stem
    ed_path = Path("scripts/editorial") / f"{slug}.json"
    html_text = blog_path.read_text(encoding="utf-8")
    paras = extract_prose_paragraphs(html_text)
    avg_human, flagged = evaluate_paragraphs(detector, paras, threshold)
    print(f"[ML-Gate] {slug}: initial ML Human={avg_human*100:.1f}% (flagged={len(flagged)}/{len(paras)} paragraphs)")

    if not flagged and avg_human >= threshold:
        return True, avg_human * 100

    if not fix:
        return False, avg_human * 100

    if not (GEMINI_KEY or GROQ_KEY):
        print(f"[ML-Gate] {slug}: --fix requested but no GEMINI_API_KEY/GROQ_API_KEY set; skipping rewrite.")
        return avg_human >= threshold, avg_human * 100

    best_human = avg_human
    best_ed_backup = ed_path.read_text(encoding="utf-8") if ed_path.exists() else None
    best_html_backup = html_text

    for r in range(1, max_rounds + 1):
        try:
            if ed_path.exists():
                ok = rewrite_editorial_flagged(slug, ed_path, flagged, r)
            else:
                ok = rewrite_html_flagged(slug, blog_path, detector, threshold, r)
        except Exception as exc:
            print(f"[ML-Gate] {slug} round {r} rewrite note: {exc}")
            break
        if not ok:
            break

        new_html = blog_path.read_text(encoding="utf-8")
        new_paras = extract_prose_paragraphs(new_html)
        new_avg, new_flagged = evaluate_paragraphs(detector, new_paras, threshold)
        print(f"[ML-Gate] {slug}: round {r} ML Human={new_avg*100:.1f}% (flagged={len(new_flagged)}/{len(new_paras)})")

        if new_avg >= best_human:
            best_human = new_avg
            best_html_backup = new_html
            if ed_path.exists():
                best_ed_backup = ed_path.read_text(encoding="utf-8")
        else:
            blog_path.write_text(best_html_backup, encoding="utf-8")
            if ed_path.exists() and best_ed_backup is not None:
                ed_path.write_text(best_ed_backup, encoding="utf-8")

        flagged = new_flagged
        if not flagged and new_avg >= threshold:
            return True, new_avg * 100

    return best_human >= threshold, best_human * 100


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--slug", default="")
    parser.add_argument("--files", nargs="*", default=[])
    parser.add_argument("--threshold", type=float, default=0.95)
    parser.add_argument("--fix", action="store_true")
    parser.add_argument("--strict", action="store_true")
    parser.add_argument("--max-rounds", type=int, default=3)
    args = parser.parse_args()

    paths = []
    if args.slug:
        paths.append(Path("blog") / f"{args.slug}.html")
    for f in args.files:
        p = Path(f)
        if p.exists() and p.suffix == ".html" and p.name != "index.html":
            paths.append(p)

    if not paths:
        print("[ML-Gate] No target blog files provided; nothing to scan.")
        return

    detector = get_detector()
    failures = []
    for p in paths:
        if not p.exists():
            print(f"[ML-Gate] Missing file: {p}")
            continue
        passed, pct = process_blog(detector, p, args.threshold, args.fix, args.max_rounds)
        if not passed:
            failures.append((str(p), round(pct, 1)))

    if failures:
        print(f"[ML-Gate] Completed with items below {args.threshold*100:.0f}%: {failures}")
        if args.strict:
            sys.exit(1)
    else:
        print(f"[ML-Gate] ALL {len(paths)} blog(s) passed >= {args.threshold*100:.0f}% Human threshold.")


if __name__ == "__main__":
    main()
