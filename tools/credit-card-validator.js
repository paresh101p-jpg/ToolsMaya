export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';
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
  title.textContent = 'Credit Card Validator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Validate card numbers with the Luhn algorithm, detect the card brand, and check the IIN/BIN range — 100% in your browser.';

  const cardInp = document.createElement('input');
  cardInp.type = 'text';
  cardInp.placeholder = '4242 4242 4242 4242';
  cardInp.maxLength = '19';
  cardInp.style.cssText = inputStyle;

  const brandOut = document.createElement('div');
  brandOut.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  brandOut.textContent = 'Card brand: —';

  const validOut = document.createElement('div');
  validOut.style.cssText = 'font-size:1rem;font-weight:700;min-height:1.2em;';
  validOut.textContent = 'Status: —';

  const lenOut = document.createElement('div');
  lenOut.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  lenOut.textContent = 'Digits: 0';

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy number';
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
  note.textContent = 'Structural check only (Luhn / Mod-10). Verifies format and checksum — not whether the card is active or has funds. Nothing is stored or sent.';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Card number', cardInp));
  inCard.appendChild(makeField('Card brand', brandOut));
  inCard.appendChild(validOut);
  inCard.appendChild(lenOut);
  inCard.appendChild(actionRow);
  inCard.appendChild(note);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Result';

  const detail = document.createElement('div');
  detail.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.5;background:rgba(255,255,255,0.04);border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:6px;padding:8px 10px;';
  detail.textContent = 'Enter a card number above to see validation details.';

  outCard.appendChild(outTitle);
  outCard.appendChild(detail);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  const BRANDS = [
    { name: 'Visa', pattern: /^4/, lengths: [13, 16] },
    { name: 'Mastercard', pattern: /^(5[1-5]|2[2-7])/, lengths: [16] },
    { name: 'American Express', pattern: /^3[47]/, lengths: [15] },
    { name: 'Discover', pattern: /^(6011|622|64[4-9]|65)/, lengths: [16, 19] },
    { name: 'Diners Club', pattern: /^3(0[0-5]|[68])/, lengths: [14, 16, 19] },
    { name: 'JCB', pattern: /^(35[2-8])/, lengths: [16] },
    { name: 'UnionPay', pattern: /^(62|81)/, lengths: [16, 19] }
  ];

  function luhnValid(digits) {
    let sum = 0;
    let alternate = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = parseInt(digits[i], 10);
      if (alternate) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alternate = !alternate;
    }
    return sum % 10 === 0;
  }

  function detectBrand(digits) {
    for (const b of BRANDS) {
      if (b.pattern.test(digits)) return b.name;
    }
    return 'Unknown';
  }

  function formatNumber(raw) {
    const d = raw.replace(/\D/g, '');
    const groups = [];
    for (let i = 0; i < d.length; i += 4) groups.push(d.slice(i, i + 4));
    return groups.join(' ');
  }

  function update() {
    const raw = cardInp.value;
    const digits = raw.replace(/\D/g, '');
    lenOut.textContent = 'Digits: ' + digits.length;

    if (digits.length === 0) {
      brandOut.textContent = 'Card brand: —';
      validOut.textContent = 'Status: —';
      validOut.style.color = 'var(--text-muted,#9aa4b2)';
      detail.textContent = 'Enter a card number above to see validation details.';
      copyBtn.disabled = true;
      return;
    }

    const brand = detectBrand(digits);
    const valid = luhnValid(digits);
    const lengthOk = digits.length >= 13 && digits.length <= 19;

    brandOut.textContent = 'Card brand: ' + brand;
    if (valid && lengthOk) {
      validOut.textContent = 'Status: Valid format';
      validOut.style.color = '#22c55e';
    } else {
      validOut.textContent = 'Status: Invalid';
      validOut.style.color = '#ef4444';
    }

    let msg = 'Luhn checksum: ' + (valid ? 'passes' : 'fails') + '. ';
    msg += 'Length: ' + digits.length + ' digits (' + (lengthOk ? 'ok' : 'outside 13–19') + '). ';
    msg += 'Brand matched: ' + brand + '.';
    detail.textContent = msg;

    copyBtn.disabled = false;
  }

  cardInp.addEventListener('input', (e) => {
    let v = cardInp.value.replace(/\D/g, '');
    if (v.length > 19) v = v.slice(0, 19);
    cardInp.value = formatNumber(v);
    update();
  });

  copyBtn.addEventListener('click', () => {
    const digits = cardInp.value.replace(/\D/g, '');
    if (!digits) return;
    navigator.clipboard.writeText(digits).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy number'; }, 1500);
    });
  });

  clearBtn.addEventListener('click', () => {
    cardInp.value = '';
    brandOut.textContent = 'Card brand: —';
    validOut.textContent = 'Status: —';
    validOut.style.color = 'var(--text-muted,#9aa4b2)';
    lenOut.textContent = 'Digits: 0';
    detail.textContent = 'Enter a card number above to see validation details.';
    copyBtn.disabled = true;
  });
}
