export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;align-items:end;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const tsInp = document.createElement('input');
  tsInp.type = 'number';
  tsInp.value = String(Math.floor(Date.now() / 1000));
  tsInp.style.cssText = inputStyle;

  const nowBtn = document.createElement('button');
  nowBtn.type = 'button';
  nowBtn.textContent = 'Use Current Time';
  nowBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;height:42px;';

  inCard.appendChild(makeField('Unix Timestamp (seconds or ms)', tsInp));
  inCard.appendChild(nowBtn);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  function makeOutRow(label) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.readOnly = true;
    inp.style.cssText = inputStyle + 'color:#86efac;';
    return { box: makeField(label, inp), inp };
  }

  const utcRow = makeOutRow('UTC / GMT Time');
  const isoRow = makeOutRow('ISO 8601 String');
  const localRow = makeOutRow('Your Local Time');

  outCard.appendChild(utcRow.box);
  outCard.appendChild(isoRow.box);
  outCard.appendChild(localRow.box);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function update() {
    const raw = Number(tsInp.value);
    if (!Number.isFinite(raw)) {
      utcRow.inp.value = 'Invalid timestamp';
      isoRow.inp.value = '';
      localRow.inp.value = '';
      return;
    }
    const ms = Math.abs(raw) > 1e11 ? raw : raw * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) {
      utcRow.inp.value = 'Invalid date';
      return;
    }
    utcRow.inp.value = d.toUTCString();
    isoRow.inp.value = d.toISOString();
    localRow.inp.value = d.toLocaleString();
  }

  nowBtn.addEventListener('click', () => {
    tsInp.value = String(Math.floor(Date.now() / 1000));
    update();
  });

  tsInp.addEventListener('input', update);
  update();
}
