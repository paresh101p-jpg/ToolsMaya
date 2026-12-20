export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:680px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';
  const btnStyle = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const minInp = document.createElement('input');
  minInp.type = 'number';
  minInp.value = '1';
  minInp.style.cssText = inputStyle;

  const maxInp = document.createElement('input');
  maxInp.type = 'number';
  maxInp.value = '100';
  maxInp.style.cssText = inputStyle;

  const randBtn = document.createElement('button');
  randBtn.type = 'button';
  randBtn.textContent = 'Generate Number';
  randBtn.style.cssText = btnStyle + 'height:42px;';

  ctrlCard.appendChild(makeField('Min', minInp));
  ctrlCard.appendChild(makeField('Max', maxInp));
  ctrlCard.appendChild(randBtn);

  const quickCard = document.createElement('div');
  quickCard.style.cssText = cardStyle + 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center;';

  const diceBtn = document.createElement('button');
  diceBtn.type = 'button';
  diceBtn.textContent = 'Roll D6 Dice';
  diceBtn.style.cssText = btnStyle;

  const d20Btn = document.createElement('button');
  d20Btn.type = 'button';
  d20Btn.textContent = 'Roll D20 Dice';
  d20Btn.style.cssText = btnStyle;

  const coinBtn = document.createElement('button');
  coinBtn.type = 'button';
  coinBtn.textContent = 'Flip Coin';
  coinBtn.style.cssText = btnStyle;

  quickCard.appendChild(diceBtn);
  quickCard.appendChild(d20Btn);
  quickCard.appendChild(coinBtn);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'text-align:center;';

  const resEl = document.createElement('div');
  resEl.style.cssText = 'font-size:3rem;font-weight:800;color:#86efac;';
  resEl.textContent = '42';
  outCard.appendChild(resEl);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(quickCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function cryptoInt(min, max) {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    const range = hi - lo + 1;
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return lo + (arr[0] % range);
  }

  randBtn.addEventListener('click', () => {
    resEl.textContent = String(cryptoInt(Number(minInp.value) || 1, Number(maxInp.value) || 100));
  });
  diceBtn.addEventListener('click', () => { resEl.textContent = `D6: ${cryptoInt(1, 6)}`; });
  d20Btn.addEventListener('click', () => { resEl.textContent = `D20: ${cryptoInt(1, 20)}`; });
  coinBtn.addEventListener('click', () => { resEl.textContent = cryptoInt(0, 1) === 0 ? 'HEADS' : 'TAILS'; });
}
