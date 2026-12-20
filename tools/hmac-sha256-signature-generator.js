export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const algoSel = document.createElement('select');
  algoSel.style.cssText = inputStyle;
  ['SHA-256', 'SHA-512', 'SHA-1'].forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a;
    opt.textContent = `HMAC-${a}`;
    algoSel.appendChild(opt);
  });

  const secretInp = document.createElement('input');
  secretInp.type = 'text';
  secretInp.value = 'whsec_test_secret_key_123';
  secretInp.style.cssText = inputStyle;

  const payloadInp = document.createElement('textarea');
  payloadInp.rows = 5;
  payloadInp.value = '{"event":"invoice.paid","amount":4900,"currency":"USD"}';
  payloadInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(makeField('Algorithm', algoSel));
  inCard.appendChild(makeField('Secret Key', secretInp));
  inCard.appendChild(makeField('Message / Webhook Payload', payloadInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const hexOut = document.createElement('input');
  hexOut.type = 'text';
  hexOut.readOnly = true;
  hexOut.style.cssText = inputStyle + 'color:#86efac;';

  const b64Out = document.createElement('input');
  b64Out.type = 'text';
  b64Out.readOnly = true;
  b64Out.style.cssText = inputStyle + 'color:#93c5fd;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Hex Signature';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(makeField('Hex Signature', hexOut));
  outCard.appendChild(makeField('Base64 Signature', b64Out));
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  async function compute() {
    try {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(secretInp.value),
        { name: 'HMAC', hash: { name: algoSel.value } },
        false,
        ['sign']
      );
      const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadInp.value));
      const bytes = new Uint8Array(sig);
      hexOut.value = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      let bin = '';
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      b64Out.value = btoa(bin);
    } catch (err) {
      hexOut.value = `Error: ${err.message}`;
      b64Out.value = '';
    }
  }

  [algoSel, secretInp, payloadInp].forEach((el) => {
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(hexOut.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  compute();
}
