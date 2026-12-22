export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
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
  title.textContent = 'DNS Propagation & Record Checker';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Check DNS records (A, AAAA, CNAME, MX, TXT, NS) across multiple public resolvers — 100% in your browser, no limits.';

  const domainInp = document.createElement('input');
  domainInp.type = 'text';
  domainInp.placeholder = 'example.com';
  domainInp.style.cssText = inputStyle;

  const typeSel = document.createElement('select');
  typeSel.style.cssText = inputStyle;
  ['A','AAAA','CNAME','MX','TXT','NS','SOA'].forEach(t => {
    const opt = document.createElement('option');
    opt.value = t; opt.textContent = t;
    if (t === 'A') opt.selected = true;
    typeSel.appendChild(opt);
  });

  const allSel = document.createElement('select');
  allSel.style.cssText = inputStyle;
  [
    { v: 'A', t: 'A record only' },
    { v: 'AAAA', t: 'AAAA record only' },
    { v: 'CNAME', t: 'CNAME record only' },
    { v: 'MX', t: 'MX record only' },
    { v: 'TXT', t: 'TXT record only' },
    { v: 'NS', t: 'NS record only' },
    { v: 'SOA', t: 'SOA record only' },
    { v: 'ALL', t: 'All common types (A, AAAA, CNAME, MX, TXT, NS)' },
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    if (o.v === 'ALL') opt.selected = true;
    allSel.appendChild(opt);
  });

  const modeNote = document.createElement('div');
  modeNote.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);';
  modeNote.textContent = 'Tip: "All common types" queries A, AAAA, CNAME, MX, TXT and NS per resolver.';

  const resolvers = [
    { name: 'Cloudflare (1.1.1.1)', url: 'https://cloudflare-dns.com/dns-query' },
    { name: 'Google (8.8.8.8)', url: 'https://dns.google/resolve' },
    { name: 'Quad9 (9.9.9.9)', url: 'https://dns.quad9.net/dns-query' },
  ];

  const resolverBoxes = document.createElement('div');
  resolverBoxes.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;';
  const resolverChecks = {};
  resolvers.forEach(r => {
    const box = document.createElement('label');
    box.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--border,rgba(255,255,255,0.14));border-radius:10px;background:var(--bg,#0d1117);cursor:pointer;';
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = true;
    cb.style.cssText = 'width:16px;height:16px;accent-color:#6366f1;';
    const span = document.createElement('span');
    span.textContent = r.name;
    span.style.cssText = 'font-size:0.85rem;color:var(--text,#f3f4f6);';
    box.appendChild(cb); box.appendChild(span);
    resolverBoxes.appendChild(box);
    resolverChecks[r.url] = cb;
  });

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.textContent = 'Check DNS';
  checkBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(checkBtn);
  actionRow.appendChild(clearBtn);

  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'display:none;gap:8px;align-items:center;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'flex:1;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar = document.createElement('div');
  progBar.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s ease;';
  progTrack.appendChild(progBar);
  const progText = document.createElement('span');
  progText.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:42px;text-align:right;';
  progText.textContent = '0%';
  progWrap.appendChild(progTrack);
  progWrap.appendChild(progText);

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Domain / Hostname', domainInp));
  inCard.appendChild(makeField('Record Types', allSel));
  inCard.appendChild(modeNote);
  inCard.appendChild(makeField('Resolvers', resolverBoxes));
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Results';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '0 records';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const outArea = document.createElement('div');
  outArea.style.cssText = inputStyle + 'overflow:auto;max-height:340px;display:none;';
  outArea.setAttribute('role','log');

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Results';
  copyBtn.style.cssText = btnPrimary;

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download JSON';
  dlBtn.style.cssText = btnGhost;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(copyBtn);
  outActions.appendChild(dlBtn);
  outActions.appendChild(copyMsg);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Results come from public DNS-over-HTTPS resolvers. Different resolvers may return different records due to caching and propagation — that is normal. MX records include priority.';

  outCard.appendChild(outHeader);
  outCard.appendChild(outArea);
  outCard.appendChild(outActions);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function setProgress(pct, show) {
    progWrap.style.display = show ? 'flex' : 'none';
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    progBar.style.width = v + '%';
    progText.textContent = v + '%';
  }

  function queryDoh(resolverUrl, name, type, signal) {
    let url;
    if (resolverUrl.includes('dns.google')) {
      url = resolverUrl + '?name=' + encodeURIComponent(name) + '&type=' + type;
    } else {
      url = resolverUrl + '?name=' + encodeURIComponent(name) + '&type=' + type;
    }
    return fetch(url, {
      signal,
      headers: { Accept: 'application/dns-json' },
    }).then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function parseAnswer(answer) {
    if (!answer || !answer.Answer) return [];
    return answer.Answer.map(a => {
      const data = a.data || '';
      return {
        type: a.type || '',
        ttl: a.TTL != null ? a.TTL : '',
        data: String(data),
      };
    });
  }

  const TYPE_ORDER = { A:1, AAAA:2, CNAME:3, MX:4, TXT:5, NS:6, SOA:7 };

  async function runCheck() {
    const name = domainInp.value.trim();
    if (!name) { statusMsg.textContent = 'Please enter a domain.'; return; }
    if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(name)) { statusMsg.textContent = 'Enter a valid domain (e.g. example.com).'; return; }

    const mode = allSel.value;
    const types = mode === 'ALL' ? ['A','AAAA','CNAME','MX','TXT','NS'] : [mode];
    const chosenResolvers = Object.entries(resolverChecks).filter(([,cb]) => cb.checked).map(([url]) => url);
    if (chosenResolvers.length === 0) { statusMsg.textContent = 'Select at least one resolver.'; return; }

    const totalJobs = chosenResolvers.length * types.length;
    let done = 0;
    const results = {}; // resolverUrl -> { type -> answers[] or error }
    setProgress(0, true);
    statusMsg.textContent = 'Querying resolvers...';
    checkBtn.disabled = true;
    checkBtn.style.opacity = '0.7';
    outArea.style.display = 'none';
    outArea.textContent = '';
    stats.textContent = '0 records';
    copyMsg.textContent = '';

    const controller = new AbortController();
    let aborted = false;

    try {
      for (const rUrl of chosenResolvers) {
        results[rUrl] = {};
        for (const t of types) {
          if (aborted) break;
          try {
            const ans = await queryDoh(rUrl, name, t, controller.signal);
            results[rUrl][t] = parseAnswer(ans);
          } catch (e) {
            results[rUrl][t] = { error: e.message || String(e) };
          }
          done++;
          const pct = (done / totalJobs) * 100;
          setProgress(pct, true);
          statusMsg.textContent = 'Queried ' + done + '/' + totalJobs + '...';
          await new Promise(r => setTimeout(r, 0));
        }
      }
    } catch {
      aborted = true;
    }

    setProgress(100, true);

    // render
    const lines = [];
    let totalRecords = 0;
    lines.push('DNS Propagation Check for: ' + name);
    lines.push('Generated: ' + new Date().toISOString());
    lines.push('');

    const rNames = {};
    resolvers.forEach(r => { rNames[r.url] = r.name; });

    for (const rUrl of chosenResolvers) {
      lines.push('### ' + rNames[rUrl]);
      let any = false;
      const ordered = [...types].sort((a,b) => (TYPE_ORDER[a]||99) - (TYPE_ORDER[b]||99));
      for (const t of ordered) {
        const entry = results[rUrl][t];
        if (!entry) continue;
        if (entry.error) {
          lines.push('- ' + t + ': ERROR — ' + entry.error);
          continue;
        }
        any = true;
        totalRecords += entry.length;
        for (const a of entry) {
          lines.push('- ' + t + ' | TTL ' + a.ttl + ' | ' + a.data);
        }
      }
      if (!any) lines.push('- No records returned.');
      lines.push('');
    }

    outArea.style.display = 'block';
    outArea.textContent = lines.join('\n');
    stats.textContent = totalRecords + ' record' + (totalRecords === 1 ? '' : 's');
    statusMsg.textContent = 'Done. ' + chosenResolvers.length + ' resolver' + (chosenResolvers.length === 1 ? '' : 's') + ' × ' + types.length + ' type' + (types.length === 1 ? '' : 's') + ' = ' + totalJobs + ' queries.';
    copyMsg.textContent = '';

    checkBtn.disabled = false;
    checkBtn.style.opacity = '1';
  }

  checkBtn.addEventListener('click', runCheck);

  clearBtn.addEventListener('click', () => {
    domainInp.value = '';
    outArea.style.display = 'none';
    outArea.textContent = '';
    stats.textContent = '0 records';
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
    setProgress(0, false);
  });

  copyBtn.addEventListener('click', async () => {
    if (!outArea.textContent.trim()) { copyMsg.textContent = 'Nothing to copy yet.'; return; }
    try {
      await navigator.clipboard.writeText(outArea.textContent);
      copyMsg.textContent = 'Copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch {
      copyMsg.textContent = 'Copy blocked — select and copy manually.';
    }
  });

  dlBtn.addEventListener('click', () => {
    if (!outArea.textContent.trim()) { copyMsg.textContent = 'Run a check first.'; return; }
    const blob = new Blob([outArea.textContent], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'dns-check-' + (domainInp.value.trim() || 'domain') + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    copyMsg.textContent = 'Downloaded';
    setTimeout(() => { copyMsg.textContent = ''; }, 2000);
  });
}
