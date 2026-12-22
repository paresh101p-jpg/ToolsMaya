export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const selectStyle = inputStyle;
  const btnPrimary = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnGhost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  const title = document.createElement('div');
  title.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);';
  title.textContent = 'URL Slug Generator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Convert page titles, headings, or any text into clean SEO-friendly URL slugs — 100% in your browser.';

  const textInp = document.createElement('textarea');
  textInp.rows = '3';
  textInp.placeholder = 'How to Make the Perfect Coffee at Home';
  textInp.style.cssText = inputStyle + 'resize:vertical;font-family:inherit;';

  const sepSel = document.createElement('select');
  sepSel.style.cssText = selectStyle;
  ['-', '_', 'none'].forEach(v => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = v === '-' ? 'Hyphen (my-title)' : v === '_' ? 'Underscore (my_title)' : 'None (mytitle)';
    if (v === '-') o.selected = true;
    sepSel.appendChild(o);
  });

  const slugOut = document.createElement('div');
  slugOut.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);font-family:monospace;background:rgba(255,255,255,0.04);border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:6px;padding:10px 12px;word-break:break-all;';
  slugOut.textContent = '';

  const counts = document.createElement('div');
  counts.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  counts.textContent = 'Characters: 0 | Words: 0';

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy slug';
  copyBtn.disabled = true;
  copyBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(copyBtn);
  actionRow.appendChild(clearBtn);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'SEO best practice: use hyphens, keep slugs short and descriptive, avoid stop words like a, an, the, of, and. Nothing is stored or sent.';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Text or title', textInp));
  inCard.appendChild(makeField('Separator', sepSel));
  inCard.appendChild(makeField('Slug', slugOut));
  inCard.appendChild(counts);
  inCard.appendChild(actionRow);
  inCard.appendChild(note);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Example URL';

  const example = document.createElement('div');
  example.style.cssText = 'font-size:0.85rem;color:#3b82f6;font-family:monospace;background:rgba(255,255,255,0.04);border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:6px;padding:8px 10px;word-break:break-all;';
  example.textContent = 'https://example.com/slug-here';

  outCard.appendChild(outTitle);
  outCard.appendChild(example);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function slugify(text, sep) {
    let s = text.toString().toLowerCase().trim();
    s = s.replace(/[^\w\s-]/g, '');
    s = s.replace(/[\s_-]+/g, ' ');
    s = s.trim();
    if (sep === '-') return s.replace(/\s+/g, '-');
    if (sep === '_') return s.replace(/\s+/g, '_');
    return s.replace(/\s+/g, '');
  }

  function update() {
    const text = textInp.value;
    const sep = sepSel.value;
    const slug = slugify(text, sep);
    slugOut.textContent = slug;

    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    counts.textContent = 'Characters: ' + chars + ' | Words: ' + words;

    example.textContent = 'https://example.com/' + slug;

    copyBtn.disabled = !slug;
  }

  textInp.addEventListener('input', update);
  sepSel.addEventListener('change', update);

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(slugOut.textContent).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy slug'; }, 1500);
    });
  });

  clearBtn.addEventListener('click', () => {
    textInp.value = '';
    slugOut.textContent = '';
    counts.textContent = 'Characters: 0 | Words: 0';
    example.textContent = 'https://example.com/slug-here';
    copyBtn.disabled = true;
  });
}
