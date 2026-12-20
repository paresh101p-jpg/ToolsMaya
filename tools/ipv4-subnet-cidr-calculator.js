export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:1fr 140px;gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const ipInp = document.createElement('input');
  ipInp.type = 'text';
  ipInp.value = '192.168.1.10';
  ipInp.style.cssText = inputStyle;

  const cidrInp = document.createElement('input');
  cidrInp.type = 'number';
  cidrInp.value = '24';
  cidrInp.min = '0';
  cidrInp.max = '32';
  cidrInp.style.cssText = inputStyle;

  inCard.appendChild(makeField('IPv4 Address', ipInp));
  inCard.appendChild(makeField('CIDR Prefix (/0–/32)', cidrInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.05rem;font-weight:700;font-family:monospace;color:#86efac;';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const netStat = makeStat('Network Address');
  const bcastStat = makeStat('Broadcast Address');
  const maskStat = makeStat('Subnet Mask');
  const hostsStat = makeStat('Usable Hosts');

  [netStat, bcastStat, maskStat, hostsStat].forEach((s) => grid.appendChild(s.box));
  outCard.appendChild(grid);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function intToIp(n) {
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  }

  function calculate() {
    const parts = ipInp.value.trim().split('.').map(Number);
    if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) {
      netStat.valEl.textContent = 'Invalid IPv4';
      return;
    }
    const prefix = Math.min(32, Math.max(0, Math.floor(Number(cidrInp.value) || 24)));
    const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);

    netStat.valEl.textContent = intToIp(network);
    bcastStat.valEl.textContent = intToIp(broadcast);
    maskStat.valEl.textContent = intToIp(mask);
    hostsStat.valEl.textContent = usable.toLocaleString('en-US');
  }

  ipInp.addEventListener('input', calculate);
  cidrInp.addEventListener('input', calculate);
  calculate();
}
