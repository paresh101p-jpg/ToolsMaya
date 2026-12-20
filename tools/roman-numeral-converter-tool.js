export function mount(container) {
  const MAP = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:1rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const numInp = document.createElement('input');
  numInp.type = 'number';
  numInp.value = '2026';
  numInp.min = '1';
  numInp.max = '3999';
  numInp.style.cssText = inputStyle;

  const romInp = document.createElement('input');
  romInp.type = 'text';
  romInp.value = 'MMXXVI';
  romInp.style.cssText = inputStyle + 'color:#86efac;';

  inCard.appendChild(makeField('Integer (1–3999)', numInp));
  inCard.appendChild(makeField('Roman Numeral', romInp));

  wrap.appendChild(inCard);
  container.replaceChildren(wrap);

  function toRoman(n) {
    if (!Number.isInteger(n) || n < 1 || n > 3999) return 'Out of range (1-3999)';
    let rem = n;
    let res = '';
    for (const [val, sym] of MAP) {
      while (rem >= val) {
        res += sym;
        rem -= val;
      }
    }
    return res;
  }

  function fromRoman(str) {
    const s = str.trim().toUpperCase();
    const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = vals[s[i]];
      const next = vals[s[i + 1]];
      if (!cur) return '';
      if (next && cur < next) total -= cur;
      else total += cur;
    }
    return String(total);
  }

  numInp.addEventListener('input', () => {
    romInp.value = toRoman(Number(numInp.value));
  });

  romInp.addEventListener('input', () => {
    const res = fromRoman(romInp.value);
    if (res) numInp.value = res;
  });
}
