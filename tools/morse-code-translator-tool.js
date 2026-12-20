export function mount(container) {
  const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
    I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
    Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
    Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
    '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  };
  const REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Enter Text or Morse Code (. - /)';
  lbl.style.cssText = labelStyle;

  const inArea = document.createElement('textarea');
  inArea.rows = 4;
  inArea.value = 'SOS TOOLS MAYA';
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';

  const toMorseBtn = document.createElement('button');
  toMorseBtn.type = 'button';
  toMorseBtn.textContent = 'Text → Morse';
  toMorseBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const toTextBtn = document.createElement('button');
  toTextBtn.type = 'button';
  toTextBtn.textContent = 'Morse → Text';
  toTextBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  btnRow.appendChild(toMorseBtn);
  btnRow.appendChild(toTextBtn);

  inCard.appendChild(lbl);
  inCard.appendChild(inArea);
  inCard.appendChild(btnRow);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 4;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Output';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';

  outCard.appendChild(outArea);
  outCard.appendChild(copyBtn);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function textToMorse(str) {
    return str
      .toUpperCase()
      .split(/\s+/)
      .map((word) => word.split('').map((ch) => MORSE[ch] || '').filter(Boolean).join(' '))
      .filter(Boolean)
      .join(' / ');
  }

  function morseToText(str) {
    return str
      .trim()
      .split(/\s*\/\s*/)
      .map((word) => word.trim().split(/\s+/).map((code) => REV[code] || '').join(''))
      .join(' ');
  }

  toMorseBtn.addEventListener('click', () => { outArea.value = textToMorse(inArea.value); });
  toTextBtn.addEventListener('click', () => { outArea.value = morseToText(inArea.value); });
  copyBtn.addEventListener('click', () => navigator.clipboard.writeText(outArea.value).catch(() => {}));

  outArea.value = textToMorse(inArea.value);
}
