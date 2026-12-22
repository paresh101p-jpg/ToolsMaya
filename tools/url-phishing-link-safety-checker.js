export function mount(container) {
  container.innerHTML = `
  <div class="tm-urlsafe" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-urlsafe *{box-sizing:border-box}
      .tm-urlsafe .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .tm-urlsafe h2{margin:0 0 6px;font-size:1.35rem}.tm-urlsafe p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-urlsafe label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-urlsafe input[type=text]{width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff;color:#0f172a}
      .tm-urlsafe input[type=text]:focus{outline:2px solid #bfdbfe;border-color:#60a5fa}
      .tm-urlsafe .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-urlsafe .btn:hover{background:#f8fafc}.tm-urlsafe .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}
      .tm-urlsafe .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-urlsafe .score{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:12px}
      .tm-urlsafe .badge{padding:8px 14px;border-radius:999px;font-weight:800;font-size:.9rem}
      .tm-urlsafe .badge.good{background:#dcfce7;color:#166534}.tm-urlsafe .badge.warn{background:#fef3c7;color:#92400e}.tm-urlsafe .badge.bad{background:#fee2e2;color:#991b1b}
      .tm-urlsafe .meter{flex:1;min-width:180px;height:12px;background:#e2e8f0;border-radius:999px;overflow:hidden}
      .tm-urlsafe .meter > div{height:100%;width:0%;transition:width .2s}
      .tm-urlsafe .list{margin-top:12px;display:grid;gap:8px}
      .tm-urlsafe .item{padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;font-size:.9rem;line-height:1.45}
      .tm-urlsafe .item.bad{border-color:#fecaca;background:#fef2f2}.tm-urlsafe .item.warn{border-color:#fde68a;background:#fffbeb}.tm-urlsafe .item.good{border-color:#bbf7d0;background:#f0fdf4}
      .tm-urlsafe .muted{color:#64748b;font-size:.82rem;line-height:1.5;margin-top:10px}
      .tm-urlsafe .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
      .tm-urlsafe .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px}
      .tm-urlsafe .stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em}.tm-urlsafe .stat .v{font-size:1rem;font-weight:700;color:#0f172a;margin-top:2px;word-break:break-word}
      @media(max-width:800px){.tm-urlsafe .grid{grid-template-columns:1fr}}
    </style>
    <div class="card">
      <h2>URL Phishing & Link Safety Checker</h2>
      <p class="sub">Paste a link to spot common phishing red flags like punycode, @ tricks, IP hosts, and misleading domains. This is a client-side heuristic check — not a guarantee of safety.</p>
      <label for="urlsafe-input">URL to check</label>
      <input id="urlsafe-input" type="text" placeholder="https://example.com/login" value="https://secure-paypaI.com.account-login.example.co/verify?user=you" />
      <div class="btn-row">
        <button class="btn primary" id="urlsafe-check" type="button">Check Link</button>
        <button class="btn" id="urlsafe-clear" type="button">Clear</button>
        <button class="btn" id="urlsafe-copy" type="button">Copy Report</button>
      </div>
      <div class="score">
        <div class="badge warn" id="urlsafe-badge">Not checked</div>
        <div class="meter"><div id="urlsafe-meter"></div></div>
        <div style="font-size:.85rem;color:#475569;" id="urlsafe-score-text">Risk score: 0/100</div>
      </div>
      <div class="grid">
        <div class="stat"><div class="k">Host</div><div class="v" id="urlsafe-host">—</div></div>
        <div class="stat"><div class="k">Protocol</div><div class="v" id="urlsafe-proto">—</div></div>
        <div class="stat"><div class="k">Registered-style Domain</div><div class="v" id="urlsafe-domain">—</div></div>
      </div>
      <div class="list" id="urlsafe-list"></div>
      <div class="muted">Important: This tool checks common red flags in your browser only. A "Low risk" result does <strong>not</strong> prove a link is safe, and a "High risk" result does not prove it is malicious. When in doubt, do not enter passwords and open the site by typing the official address yourself.</div>
    </div>
  </div>`;
  const $ = (id) => container.querySelector('#' + id);
  const input = $('urlsafe-input');
  const list = $('urlsafe-list');
  const badge = $('urlsafe-badge');
  const meter = $('urlsafe-meter');
  const scoreText = $('urlsafe-score-text');

  function addItem(level, text) {
    const div = document.createElement('div');
    div.className = 'item ' + level;
    div.textContent = text;
    list.appendChild(div);
  }
  function setBadge(score) {
    let label='Low risk signals', cls='good', color='#22c55e';
    if (score >= 60) { label='High risk'; cls='bad'; color='#ef4444'; }
    else if (score >= 25) { label='Caution'; cls='warn'; color='#f59e0b'; }
    badge.className = 'badge ' + cls;
    badge.textContent = label;
    meter.style.width = Math.min(100, score) + '%';
    meter.style.background = color;
    scoreText.textContent = `Risk score: ${Math.min(100, score)}/100`;
  }
  function getDomain(host) {
    // naive: last 2 labels, but keep ccTLD-ish simple (co.uk etc) basic
    const parts = host.split('.').filter(Boolean);
    if (parts.length <= 2) return host;
    const last2 = parts.slice(-2).join('.');
    const last3 = parts.slice(-3).join('.');
    const slds = ['co.uk','org.uk','ac.uk','gov.uk','com.au','net.au','org.au','co.in','com.br','co.jp'];
    if (slds.includes(parts.slice(-2).join('.').toLowerCase()) && parts.length >= 3) return parts.slice(-3).join('.');
    if (slds.includes(last2.toLowerCase())) return last3;
    return last2;
  }
  function analyze() {
    list.textContent = '';
    const raw = (input.value || '').trim();
    if (!raw) { setBadge(0); $('urlsafe-host').textContent='—'; $('urlsafe-proto').textContent='—'; $('urlsafe-domain').textContent='—'; addItem('warn','Paste a URL to check.'); return; }
    let url;
    let normalized = raw;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized)) normalized = 'https://' + normalized;
    try { url = new URL(normalized); } catch { setBadge(80); $('urlsafe-host').textContent='—'; $('urlsafe-proto').textContent='—'; $('urlsafe-domain').textContent='—'; addItem('bad','This does not look like a valid URL. Be careful before opening it.'); return; }
    const host = url.hostname.toLowerCase();
    const proto = url.protocol.replace(':','');
    $('urlsafe-host').textContent = host || '—';
    $('urlsafe-proto').textContent = proto || '—';
    $('urlsafe-domain').textContent = host ? getDomain(host) : '—';

    let score = 0;
    const findings = [];
    const add = (level, pts, msg) => { score += pts; findings.push({level, msg, pts}); };

    if (proto === 'http') add('warn', 12, 'Uses HTTP (not HTTPS). Login or payment pages should use HTTPS.');
    else if (proto === 'https') findings.push({level:'good', msg:'Uses HTTPS.', pts:0});
    else add('warn', 10, `Uses unusual protocol (${proto}).`);

    if (url.username || url.password) add('bad', 25, 'Contains a username/password in the URL (user@host). This is a common phishing trick.');
    if (raw.includes('@')) add('bad', 10, 'Contains "@". Attackers sometimes use this to hide the real destination.');

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add('bad', 25, 'Host is a raw IP address instead of a domain name.');
    if (/^[0-9a-f:]+$/.test(host) && host.includes(':')) add('warn', 15, 'Host looks like an IPv6 address.');

    if (host.startsWith('xn--') || host.includes('.xn--')) add('bad', 25, 'Contains punycode (xn--). This can be used for look-alike/homograph domains.');
    if (/[^\x00-\x7F]/.test(raw)) add('bad', 20, 'Contains non-ASCII/international characters. Check for look-alike letters.');

    const labels = host.split('.').filter(Boolean);
    if (labels.length >= 4) add('warn', 10, `Has many subdomains (${labels.length} labels). Attackers use long subdomains to hide the real domain.`);
    if (host.length > 60) add('warn', 8, 'Very long hostname. Long URLs can hide the real destination.');

    const suspiciousTlds = ['zip','mov','click','country','gq','tk','ml','cf','work','top','xyz','cam','rest'];
    const tld = labels[labels.length-1] || '';
    if (suspiciousTlds.includes(tld)) add('warn', 8, `Uses a TLD (.${tld}) that is often abused. Not proof of phishing, but worth extra caution.`);

    const shorteners = ['bit.ly','tinyurl.com','t.co','goo.gl','ow.ly','is.gd','buff.ly','rebrand.ly','cutt.ly','rb.gy'];
    if (shorteners.includes(host)) add('warn', 15, 'This is a URL shortener. The real destination is hidden until expanded.');

    const brands = ['paypal','apple','microsoft','google','amazon','facebook','instagram','netflix','bank','secure','login','verify','account','wallet'];
    const domain = getDomain(host);
    const domainMain = domain.split('.')[0] || '';
    for (const b of brands) {
      if (host.includes(b) && !domainMain.includes(b)) { add('bad', 18, `Contains "${b}" in the URL but it is not the main domain (${domain}). This is a common impersonation pattern.`); break; }
    }
    if (/[0-9]/.test(domainMain) && brands.some(b=>domainMain.replace(/[0-9]/g,'').includes(b.slice(0,4)))) add('warn', 8, 'Domain name mixes brand-like text with numbers (look-alike pattern).');

    if (url.port && !['80','443'].includes(url.port)) add('warn', 8, `Uses unusual port (:${url.port}).`);
    if ((url.pathname + url.search).length > 120) add('warn', 5, 'Very long path/query. Can be used to hide intent.');
    if (/login|verify|secure|update|password|wallet|signin|bank/i.test(raw) && domainMain.length > 0) add('warn', 6, 'Contains sensitive keywords (login/verify/secure/etc.). Normal for real sites too — but double-check the domain.');

    if (findings.length === 0) add('good', 0, 'No common red flags detected by this basic heuristic check.');
    // ensure at least one good note if only low warnings
    const hasBadOrWarn = findings.some(f=>f.level!=='good');
    if (!hasBadOrWarn) findings.push({level:'good', msg:'Domain structure looks simple and readable.', pts:0});

    // render
    findings.sort((a,b)=> (a.level==='bad'?0:a.level==='warn'?1:2) - (b.level==='bad'?0:b.level==='warn'?1:2));
    findings.forEach(f => addItem(f.level, f.msg));
    setBadge(score);
    return { score, findings, host, proto, domain };
  }

  let lastReport = null;
  $('urlsafe-check').addEventListener('click', () => { lastReport = analyze(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { lastReport = analyze(); } });
  $('urlsafe-clear').addEventListener('click', () => { input.value=''; lastReport = analyze(); input.focus(); });
  $('urlsafe-copy').addEventListener('click', async () => {
    const r = analyze();
    const lines = [`URL Safety Report`, `URL: ${(input.value||'').trim()}`, `Host: ${$('urlsafe-host').textContent}`, `Protocol: ${$('urlsafe-proto').textContent}`, `Risk score: ${Math.min(100,r.score)}/100`, '', 'Findings:'];
    r.findings.forEach(f => lines.push(`- [${f.level.toUpperCase()}] ${f.msg}`));
    lines.push('', 'Note: Heuristic check only. Not a guarantee of safety.');
    try { await navigator.clipboard.writeText(lines.join('\n')); const b=$('urlsafe-copy'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1200); } catch {}
  });

  analyze();
}
