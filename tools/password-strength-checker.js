/*
 * Password Strength Checker — 100% client-side.
 * Entropy, length, charset mix, common patterns, an offline time-to-crack
 * estimate, a privacy-preserving HIBP breach check (k-anonymity), a
 * passphrase generator and custom word exclusions.
 *
 * Nothing is sent to a Tools Maya server. The optional breach check talks
 * straight from your browser to api.pwnedpasswords.com and only reveals the
 * first 5 characters of a SHA-1 hash (the standard k-anonymity model).
 */

const inputStyle = 'width:100%;padding:12px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.85rem;font-weight:700;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';
const barTrack = 'height:6px;background:var(--bg);border:1px solid var(--border-outer);border-radius:4px;overflow:hidden;margin-top:6px;';
const barFill = 'height:100%;width:0%;transition:width .25s,background .25s;';
const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const muted = 'font-size:0.8rem;color:var(--muted);line-height:1.6;';

const LEVELS = [
  { label: 'Very weak', color: 'var(--danger)' },
  { label: 'Weak', color: '#e8944a' },
  { label: 'Moderate', color: 'var(--warning)' },
  { label: 'Strong', color: '#4caf74' },
  { label: 'Very strong', color: 'var(--success)' },
];

const COMMON = [
  'password','123456','123456789','qwerty','abc123','monkey','dragon',
  'master','login','welcome','admin','letmein','football','iloveyou',
  'starwars','access','hello','charlie','robert','thomas','hockey',
  'ranger','daniel','buster','soccer','harley','batman','andrew','tigger',
  'sunshine','jordan','harry','matthew','india','delhi','mumbai',
  'password123','admin123','12345678','1234567890','qwertyuiop',
  'asdfghjkl','zxcvbnm','1q2w3e4r',
];

// Small, memorable word list for local passphrase generation.
const WORDS = ('apple amber anchor animal arbor arrow artist autumn balcony banana basic beacon berry ' +
  'bicycle blanket blossom breeze bridge bronze cabin cactus candle canyon cedar citrus cloud cobalt ' +
  'comet coral cotton crane crystal curve dawn delta dove dragon ember engine feather field flame ' +
  'forest garden galaxy glacier golden grain harbor harvest hazel heritage horizon island ivory ' +
  'jacket jasper jewel journey jungle kettle kitten lagoon lantern latitude lemon liberty maple ' +
  'marble meadow melody mirror mountain muffin nectar nickel night north ocean olive onion orbit ' +
  'orchid otter paddle panda paper pebble pepper planet pocket prairie pulse quartz quiet raft ' +
  'rainbow raven rhythm river robin rocket ruby saddle safari sailor sandal saturday shadow ' +
  'silver sketch sky lantern smooth sunset sunday sunflower sweet swift tangerine temple tender ' +
  'thistle thunder tiger timber travel tulip valley velvet violet walnut wander water whale ' +
  'willow winter wonder yellow zebra zenith').split(/\s+/);

const HIBP_CACHE = new Map();

function hasLower(p){ return /[a-z]/.test(p); }
function hasUpper(p){ return /[A-Z]/.test(p); }
function hasDigit(p){ return /[0-9]/.test(p); }
function hasSymbol(p){ return /[^a-zA-Z0-9]/.test(p); }

function entropyBits(p) {
  let pool = 0;
  if (hasLower(p)) pool += 26;
  if (hasUpper(p)) pool += 26;
  if (hasDigit(p)) pool += 10;
  if (hasSymbol(p)) pool += 32;
  if (pool === 0) return 0;
  return p.length * Math.log2(pool);
}

function isSequential(p) {
  const pl = p.toLowerCase();
  for (let i = 0; i < pl.length - 2; i++) {
    const a = pl.charCodeAt(i), b = pl.charCodeAt(i+1), c = pl.charCodeAt(i+2);
    if (Math.abs(b - a) === 1 && Math.abs(c - b) === 1) return true;
  }
  const kbRows = ['qwertyuiop','asdfghjkl','zxcvbnm'];
  for (const row of kbRows) {
    const rev = row.split('').reverse().join('');
    for (let i = 0; i < pl.length - 2; i++) {
      const sub = pl.slice(i, i+3);
      if (row.includes(sub) || rev.includes(sub)) return true;
    }
  }
  return false;
}

function repeatedCount(p) {
  let max = 1, cur = 1;
  for (let i = 1; i < p.length; i++) {
    if (p[i] === p[i-1]) { cur++; max = Math.max(max, cur); } else cur = 1;
  }
  return max;
}

function commonMatch(p) {
  const pl = p.toLowerCase();
  for (const c of COMMON) if (pl.includes(c) || c.includes(pl)) return c;
  return null;
}

function parseExcluded(raw) {
  return (raw || '').split(',').map(s => s.trim().toLowerCase()).filter(s => s.length >= 2);
}

function excludedMatch(p, excluded) {
  const pl = p.toLowerCase();
  for (const w of excluded) if (pl.includes(w)) return w;
  return null;
}

// Offline GPU-style estimate: 10 billion guesses per second, half the keyspace
// searched on average. Deliberately conservative and clearly labelled as an estimate.
function timeToCrack(bits) {
  if (bits <= 1) return { text: 'instantly', tone: 'var(--danger)' };
  const seconds = Math.pow(2, bits - 1) / 1e10;
  if (seconds < 1) return { text: 'less than a second', tone: 'var(--danger)' };
  if (seconds < 60) return { text: `${Math.round(seconds)} seconds`, tone: 'var(--danger)' };
  if (seconds < 3600) return { text: `${Math.round(seconds / 60)} minutes`, tone: '#e8944a' };
  if (seconds < 86400) return { text: `${Math.round(seconds / 3600)} hours`, tone: '#e8944a' };
  if (seconds < 2592000) return { text: `${Math.round(seconds / 86400)} days`, tone: 'var(--warning)' };
  if (seconds < 31536000) return { text: `${Math.round(seconds / 2592000)} months`, tone: '#4caf74' };
  if (seconds < 31536000 * 100) return { text: `${Math.round(seconds / 31536000)} years`, tone: '#4caf74' };
  if (seconds < 31536000 * 1e6) return { text: `${Math.round(seconds / (31536000 * 100))} centuries`, tone: 'var(--success)' };
  return { text: 'longer than the universe has existed', tone: 'var(--success)' };
}

function analyze(p, excluded) {
  if (!p || p.length === 0) return null;
  const checks = [];
  const push = (ok, txt) => checks.push({ ok, txt });

  push(p.length >= 8, p.length >= 8 ? 'At least 8 characters' : 'Add at least 8 characters');
  push(hasLower(p), hasLower(p) ? 'Lowercase letters' : 'Add lowercase letters');
  push(hasUpper(p), hasUpper(p) ? 'Uppercase letters' : 'Add uppercase letters');
  push(hasDigit(p), hasDigit(p) ? 'Digits' : 'Add digits');
  push(hasSymbol(p), hasSymbol(p) ? 'Special characters' : 'Add special characters');
  push(!isSequential(p), isSequential(p) ? 'Avoid sequences and keyboard walks' : 'No sequential pattern');
  push(repeatedCount(p) < 3, repeatedCount(p) < 3 ? 'No heavily repeated characters' : 'Avoid repeating the same character');

  const common = commonMatch(p);
  push(!common, common ? `Avoid common passwords like "${common}"` : 'Not a common password');

  const ex = excludedMatch(p, excluded);
  push(!ex, ex ? `Avoid personal words like "${ex}"` : 'No excluded personal words');

  const bits = entropyBits(p);
  let score = 0;
  if (p.length >= 8) score += 1;
  if (hasLower(p) && hasUpper(p)) score += 1;
  if (hasDigit(p)) score += 1;
  if (hasSymbol(p)) score += 1;
  if (p.length >= 12) score += 1;
  if (!isSequential(p) && repeatedCount(p) < 3 && !common && !ex) score += 1;
  score = Math.min(5, Math.max(0, score));
  const level = LEVELS[Math.min(4, score)];

  const tips = [];
  if (p.length < 8) tips.push('Use at least 8 characters.');
  if (!hasLower(p)) tips.push('Include lowercase letters.');
  if (!hasUpper(p)) tips.push('Include uppercase letters.');
  if (!hasDigit(p)) tips.push('Include digits.');
  if (!hasSymbol(p)) tips.push('Include a special character (!@#$%…).');
  if (isSequential(p)) tips.push('Avoid sequences such as abc, 123 or qwerty.');
  if (repeatedCount(p) >= 3) tips.push('Do not repeat the same character.');
  if (common) tips.push('Do not use common passwords such as password or 123456.');
  if (ex) tips.push(`Your excluded word "${ex}" appears in this password.`);
  if (tips.length === 0) tips.push('This password looks strong. Never share it with anyone.');

  return { checks, score, level, ent: bits, tips, crack: timeToCrack(bits) };
}

async function sha1Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-1', data);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="${card}">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Password Strength Checker</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">Type a password to see its strength instantly. It never leaves this page.</p>
        <div style="position:relative;">
          <input type="password" id="psw-password" placeholder="Enter a password…" style="${inputStyle}"/>
          <button type="button" id="psw-toggle" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);${smallBtn}">Show</button>
        </div>
        <div style="${toggleRow}">
          <input type="checkbox" id="psw-entropy" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label for="psw-entropy" style="margin:0;cursor:pointer;">Show entropy score</label>
        </div>
        <div style="margin-top:14px;">
          <label for="psw-exclude" style="display:block;font-size:0.85rem;font-weight:700;">Excluded words (comma separated)</label>
          <input type="text" id="psw-exclude" placeholder="e.g. your name, company, city" style="${inputStyle}"/>
          <div style="${muted}">Passwords containing these words are flagged as guessable.</div>
        </div>
      </section>

      <section style="${card}">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Strength meter</h3>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <div style="font-size:0.85rem;color:var(--muted);width:70px;">Strength</div>
          <div style="${barTrack}"><div id="psw-bar" style="${barFill}"></div></div>
          <span id="psw-level" style="font-weight:800;">—</span>
        </div>
        <div id="psw-score" style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;"></div>
        <div id="psw-checks" style="font-size:0.78rem;color:var(--muted);line-height:1.6;"></div>
      </section>

      <section style="${card}">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Time to crack (offline estimate)</h3>
        <div id="psw-crack" style="font-weight:800;font-size:1.05rem;">—</div>
        <div style="${muted}">Estimated at 10 billion guesses/second with half the keyspace searched. A rough guide, not a guarantee.</div>
      </section>

      <section style="${card}">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Breach check (Have I Been Pwned)</h3>
        <div style="${toggleRow}">
          <input type="checkbox" id="psw-breach-optin" style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label for="psw-breach-optin" style="margin:0;cursor:pointer;">Enable breach check</label>
        </div>
        <div style="${muted}">Sends only the first 5 characters of a SHA-1 hash to pwnedpasswords.com. Your full password is never transmitted.</div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:8px;flex-wrap:wrap;">
          <button type="button" id="psw-breach-check" style="${primaryBtn}">Check breach database</button>
          <span id="psw-breach-status" style="font-size:0.82rem;color:var(--muted);">Opt in to check.</span>
        </div>
        <div style="${barTrack}"><div id="psw-breach-bar" style="${barFill}"></div></div>
        <div id="psw-breach-result" style="margin-top:8px;font-weight:700;"></div>
      </section>

      <section style="${card}">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Passphrase generator</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;">
          <div style="flex:1;min-width:120px;">
            <label for="psw-pp-words" style="font-size:0.8rem;font-weight:700;">Words</label>
            <select id="psw-pp-words" style="${inputStyle}">
              <option value="4">4 words</option>
              <option value="5" selected>5 words</option>
              <option value="6">6 words</option>
            </select>
          </div>
          <div style="flex:1;min-width:120px;">
            <label for="psw-pp-sep" style="font-size:0.8rem;font-weight:700;">Separator</label>
            <select id="psw-pp-sep" style="${inputStyle}">
              <option value="-">Hyphen (-)</option>
              <option value=" ">Space</option>
              <option value="_">Underscore (_)</option>
            </select>
          </div>
          <button type="button" id="psw-pp-generate" style="${primaryBtn}">Generate</button>
        </div>
        <div style="${barTrack}"><div id="psw-pp-bar" style="${barFill}"></div></div>
        <input type="text" id="psw-pp-out" readonly placeholder="Your passphrase appears here" style="${inputStyle}"/>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" id="psw-pp-copy" style="${smallBtn}">Copy</button>
          <button type="button" id="psw-pp-use" style="${smallBtn}">Use as password</button>
        </div>
      </section>

      <section style="${card}">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Improvement tips</h3>
        <div id="psw-tips" style="${muted}"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  const pwd = $('psw-password');
  const toggle = $('psw-toggle');
  const exclude = $('psw-exclude');
  const breachOptin = $('psw-breach-optin');
  const breachBtn = $('psw-breach-check');
  const breachStatus = $('psw-breach-status');
  const breachBar = $('psw-breach-bar');
  const breachResult = $('psw-breach-result');
  const ppOut = $('psw-pp-out');

  let showing = false;
  toggle.addEventListener('click', () => {
    showing = !showing;
    pwd.type = showing ? 'text' : 'password';
    toggle.textContent = showing ? 'Hide' : 'Show';
  });

  function fillList(node, items) {
    node.textContent = '';
    for (const item of items) {
      const row = document.createElement('div');
      row.style.margin = '2px 0';
      const mark = document.createElement('span');
      mark.style.color = item.ok ? 'var(--success)' : 'var(--danger)';
      mark.textContent = item.ok ? '✔' : '✖';
      row.appendChild(mark);
      row.appendChild(document.createTextNode(' ' + item.txt));
      node.appendChild(row);
    }
  }

  function render() {
    const res = analyze(pwd.value, parseExcluded(exclude.value));
    const bar = $('psw-bar');
    const level = $('psw-level');
    if (!res) {
      bar.style.width = '0%';
      bar.style.background = 'var(--bg)';
      level.textContent = '—';
      level.style.color = '';
      $('psw-score').textContent = '';
      $('psw-checks').textContent = '';
      $('psw-crack').textContent = '—';
      $('psw-crack').style.color = '';
      $('psw-tips').textContent = '';
      return;
    }
    bar.style.width = (res.score / 5) * 100 + '%';
    bar.style.background = res.level.color;
    level.textContent = res.level.label;
    level.style.color = res.level.color;
    const entTxt = $('psw-entropy').checked ? ` • Entropy: ${Math.round(res.ent)} bits` : '';
    $('psw-score').textContent = `Score ${res.score}/5${entTxt}`;
    fillList($('psw-checks'), res.checks);
    $('psw-crack').textContent = res.crack.text;
    $('psw-crack').style.color = res.crack.tone;
    fillList($('psw-tips'), res.tips.map(t => ({ ok: true, txt: t })));
  }

  function setProgress(node, pct) {
    node.style.width = pct + '%';
  }

  // --- Breach check via k-anonymity ---
  let breachDebounce = null;
  async function runBreachCheck() {
    const value = pwd.value;
    breachResult.textContent = '';
    if (!value) {
      breachStatus.textContent = 'Enter a password first.';
      return;
    }
    if (!breachOptin.checked) {
      breachStatus.textContent = 'Opt in to check.';
      return;
    }
    if (!window.crypto || !crypto.subtle) {
      breachStatus.textContent = 'Secure hashing unavailable (use https).';
      return;
    }
    try {
      setProgress(breachBar, 0);
      breachStatus.textContent = 'Hashing locally… 0%';
      const hash = await sha1Hex(value);
      setProgress(breachBar, 40);
      breachStatus.textContent = 'Requesting hash prefix… 40%';
      const prefix = hash.slice(0, 5).toUpperCase();
      const suffix = hash.slice(5).toUpperCase();
      let count = HIBP_CACHE.get(prefix);
      if (count === undefined) {
        const resp = await fetch('https://api.pwnedpasswords.com/range/' + prefix, { mode: 'cors' });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const text = await resp.text();
        setProgress(breachBar, 80);
        breachStatus.textContent = 'Comparing results… 80%';
        const lines = text.split(/\r?\n/);
        count = 0;
        for (const line of lines) {
          const [s, c] = line.split(':');
          if (s && s.trim().toUpperCase() === suffix) { count = parseInt(c, 10) || 0; break; }
        }
        HIBP_CACHE.set(prefix, count);
      }
      setProgress(breachBar, 100);
      breachStatus.textContent = 'Done — 100%';
      if (count > 0) {
        breachResult.textContent = `⚠ Found ${count.toLocaleString()} time${count === 1 ? '' : 's'} in known breaches.`;
        breachResult.style.color = 'var(--danger)';
      } else {
        breachResult.textContent = '✔ No match found in the breach database.';
        breachResult.style.color = 'var(--success)';
      }
    } catch (e) {
      setProgress(breachBar, 0);
      breachStatus.textContent = 'Could not reach the breach database (offline or blocked).';
      breachResult.textContent = '';
    }
  }

  breachOptin.addEventListener('change', () => {
    if (breachOptin.checked && pwd.value.length >= 8) runBreachCheck();
    else { breachStatus.textContent = breachOptin.checked ? 'Ready to check.' : 'Opt in to check.'; }
  });
  breachBtn.addEventListener('click', runBreachCheck);

  // --- Passphrase generator ---
  function randomIndex(max) {
    if (window.crypto && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function animateProgress(node, done) {
    let pct = 0;
    const timer = setInterval(() => {
      pct += 20;
      setProgress(node, pct);
      if (pct >= 100) { clearInterval(timer); if (done) done(); }
    }, 45);
  }

  $('psw-pp-generate').addEventListener('click', () => {
    const count = parseInt($('psw-pp-words').value, 10) || 5;
    const sep = $('psw-pp-sep').value;
    const words = [];
    for (let i = 0; i < count; i++) words.push(WORDS[randomIndex(WORDS.length)]);
    const phrase = words.join(sep);
    setProgress($('psw-pp-bar'), 0);
    animateProgress($('psw-pp-bar'), () => { ppOut.value = phrase; });
  });

  $('psw-pp-copy').addEventListener('click', async () => {
    if (!ppOut.value) return;
    try {
      await navigator.clipboard.writeText(ppOut.value);
      $('psw-pp-copy').textContent = 'Copied!';
      setTimeout(() => { $('psw-pp-copy').textContent = 'Copy'; }, 1500);
    } catch (e) {
      ppOut.select();
      $('psw-pp-copy').textContent = 'Select + copy';
    }
  });

  $('psw-pp-use').addEventListener('click', () => {
    if (!ppOut.value) return;
    pwd.value = ppOut.value;
    render();
    runBreachCheck();
  });

  pwd.addEventListener('input', () => {
    render();
    if (breachDebounce) clearTimeout(breachDebounce);
    breachResult.textContent = '';
    if (breachOptin.checked && pwd.value.length >= 8) {
      breachDebounce = setTimeout(runBreachCheck, 500);
    }
  });
  $('psw-entropy').addEventListener('change', render);
  exclude.addEventListener('input', render);

  render();
}
