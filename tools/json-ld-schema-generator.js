export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const typeSel = document.createElement('select');
  typeSel.style.cssText = inputStyle;
  [
    { v: 'Article', t: 'Article / BlogPosting' },
    { v: 'SoftwareApplication', t: 'SoftwareApplication' },
    { v: 'FAQPage', t: 'FAQPage (Single Q&A)' },
  ].forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.v;
    opt.textContent = o.t;
    typeSel.appendChild(opt);
  });

  function makeInp(val) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = val;
    inp.style.cssText = inputStyle;
    return inp;
  }

  const titleInp = makeInp('How to Speed Up Your Website');
  const urlInp = makeInp('https://example.com/blog/speed-guide');
  const authorInp = makeInp('Tools Maya Editorial');

  inCard.appendChild(makeField('Schema Type', typeSel));
  inCard.appendChild(makeField('Title / Question / App Name', titleInp));
  inCard.appendChild(makeField('Canonical URL', urlInp));
  inCard.appendChild(makeField('Author / Answer / OS', authorInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 10;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy JSON-LD Script';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(outArea);
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function update() {
    const t = typeSel.value;
    const title = titleInp.value.trim();
    const url = urlInp.value.trim();
    const extra = authorInp.value.trim();

    let obj;
    if (t === 'Article') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        url,
        author: { '@type': 'Person', name: extra },
      };
    } else if (t === 'SoftwareApplication') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: title,
        url,
        operatingSystem: extra || 'Web',
        applicationCategory: 'UtilitiesApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      };
    } else {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: title,
            acceptedAnswer: { '@type': 'Answer', text: extra },
          },
        ],
      };
    }

    outArea.value = `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
  }

  [typeSel, titleInp, urlInp, authorInp].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  update();
}
