/*
 * Texas Hold'em Poker Odds Calculator — 100% client-side.
 * Monte Carlo simulation for win/tie/lose/equity vs 1-9 opponents.
 * No uploads, no sign-up, no ads, no eval, no innerHTML with untrusted input.
 */

const STORAGE_KEY = 'toolsmaya-texas-holdem-poker-odds-calculator';

const RANKS = ['2','3','4','5','6','7','8','9','T','J','Q','K','A'];
const RANK_VAL = { '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'T':10,'J':11,'Q':12,'K':13,'A':14 };
const SUITS = ['s','h','d','c'];
const SUIT_SYMBOL = { s:'♠', h:'♥', d:'♦', c:'♣' };
const SUIT_NAME = { s:'Spades', h:'Hearts', d:'Diamonds', c:'Clubs' };

function cardId(r,s){ return r + s; }
function parseCard(id){
  if (!id || id.length < 2) return null;
  const r = id[0].toUpperCase();
  const s = id[1].toLowerCase();
  if (!RANK_VAL[r] || !SUIT_SYMBOL[s]) return null;
  return { r, s, v: RANK_VAL[r], id: r + s };
}
function cardLabel(id){
  const c = parseCard(id);
  if (!c) return '—';
  return c.r + SUIT_SYMBOL[c.s];
}

function makeDeck(excludeIds){
  const ex = new Set(excludeIds.filter(Boolean));
  const deck = [];
  for (const r of RANKS) for (const s of SUITS) {
    const id = cardId(r,s);
    if (!ex.has(id)) deck.push(id);
  }
  return deck;
}

function shuffle(arr){
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}

// Evaluate best 5-card hand from 7 cards. Returns a comparable score array.
// Categories: 8 SF,7 Quads,6 FH,5 Flush,4 Straight,3 Trips,2 TwoPair,1 Pair,0 High
function eval5(cards){
  // cards: array of {r,s,v}
  const vals = cards.map(c=>c.v).sort((a,b)=>b-a);
  const suits = {};
  for (const c of cards) (suits[c.s] || (suits[c.s]=[])).push(c.v);
  let flushSuit = null;
  for (const s in suits) if (suits[s].length === 5) { flushSuit = s; break; }

  // straight check on unique values
  const uniq = Array.from(new Set(vals)).sort((a,b)=>b-a);
  function straightHigh(u){
    // wheel A-5
    const wheel = [14,5,4,3,2];
    const hasWheel = wheel.every(x=>u.includes(x));
    if (hasWheel) return 5;
    for (let i=0;i<=u.length-5;i++){
      let ok=true;
      for(let k=1;k<5;k++){ if (u[i+k] !== u[i]-k) { ok=false; break; } }
      if (ok) return u[i];
    }
    return 0;
  }

  if (flushSuit) {
    const fv = suits[flushSuit].slice().sort((a,b)=>b-a);
    const fu = Array.from(new Set(fv)).sort((a,b)=>b-a);
    const sf = straightHigh(fu);
    if (sf) return [8, sf];
  }

  // counts
  const counts = {};
  for (const v of vals) counts[v] = (counts[v]||0)+1;
  const groups = Object.keys(counts).map(k=>({v:Number(k), c:counts[k]}));
  groups.sort((a,b)=> (b.c-a.c) || (b.v-a.v));
  const countsArr = groups.map(g=>g.c);
  const byCount = groups.map(g=>g.v);

  if (countsArr[0] === 4) {
    const quad = groups[0].v;
    const kicker = groups.find(g=>g.v!==quad).v;
    return [7, quad, kicker];
  }
  if (countsArr[0] === 3 && countsArr[1] >= 2) {
    return [6, groups[0].v, groups[1].v];
  }
  if (flushSuit) {
    const fv = suits[flushSuit].slice().sort((a,b)=>b-a);
    return [5, fv[0], fv[1], fv[2], fv[3], fv[4]];
  }
  const sh = straightHigh(uniq);
  if (sh) return [4, sh];
  if (countsArr[0] === 3) {
    const trip = groups[0].v;
    const kickers = groups.filter(g=>g.c===1).map(g=>g.v).sort((a,b)=>b-a);
    return [3, trip, kickers[0], kickers[1]];
  }
  if (countsArr[0] === 2 && countsArr[1] === 2) {
    const pairs = groups.filter(g=>g.c===2).map(g=>g.v).sort((a,b)=>b-a);
    const kicker = groups.find(g=>g.c===1).v;
    return [2, pairs[0], pairs[1], kicker];
  }
  if (countsArr[0] === 2) {
    const pair = groups[0].v;
    const kickers = groups.filter(g=>g.c===1).map(g=>g.v).sort((a,b)=>b-a);
    return [1, pair, kickers[0], kickers[1], kickers[2]];
  }
  return [0, vals[0], vals[1], vals[2], vals[3], vals[4]];
}

function compareScore(a,b){
  const len = Math.max(a.length,b.length);
  for(let i=0;i<len;i++){
    const av=a[i]||0, bv=b[i]||0;
    if (av!==bv) return av>bv ? 1 : -1;
  }
  return 0;
}

function bestOf7(sevenIds){
  // sevenIds length 7
  const cards = sevenIds.map(parseCard);
  let best = null;
  // choose 5 of 7 (21 combos)
  for (let a=0;a<7;a++){
    for (let b=a+1;b<7;b++){
      // exclude a,b
      const hand = [];
      for (let i=0;i<7;i++) if (i!==a && i!==b) hand.push(cards[i]);
      const score = eval5(hand);
      if (!best || compareScore(score,best)>0) best = score;
    }
  }
  return best || [0,0,0,0,0,0];
}

function handName(score){
  const cat = score[0];
  const names = ['High Card','One Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush'];
  return names[cat] || 'Hand';
}

const CAT_NAMES = ['High Card','One Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush'];

function simulate(holeIds, boardIds, opponents, iterations, onProgress, onDone) {
  // holeIds: 2, boardIds: 0-5
  const known = holeIds.concat(boardIds).filter(Boolean);
  const baseDeck = makeDeck(known);
  const needBoard = 5 - boardIds.length;
  const needOpp = opponents * 2;
  const totalNeed = needBoard + needOpp;

  let wins = 0, ties = 0, losses = 0;
  const catCounts = Array(9).fill(0);
  const batch = 2000;
  let done = 0;

  function runBatch() {
    const limit = Math.min(batch, iterations - done);
    for (let i = 0; i < limit; i++) {
      // partial shuffle: pick totalNeed cards
      const deck = baseDeck.slice();
      // Fisher-Yates partial
      for (let j = 0; j < totalNeed; j++) {
        const r = j + Math.floor(Math.random() * (deck.length - j));
        const t = deck[j]; deck[j] = deck[r]; deck[r] = t;
      }
      const drawn = deck.slice(0, totalNeed);
      const simBoard = boardIds.slice();
      for (let k = 0; k < needBoard; k++) simBoard.push(drawn[k]);
      // hero
      const hero7 = holeIds.concat(simBoard);
      const heroScore = bestOf7(hero7);
      catCounts[heroScore[0]]++;

      let heroBest = true;
      let tie = false;
      let heroLost = false;
      let offset = needBoard;
      for (let o = 0; o < opponents; o++) {
        const opp7 = [drawn[offset], drawn[offset+1]].concat(simBoard);
        offset += 2;
        const oppScore = bestOf7(opp7);
        const cmp = compareScore(oppScore, heroScore);
        if (cmp > 0) { heroLost = true; heroBest = false; break; }
        if (cmp === 0) { tie = true; }
      }
      if (heroLost) losses++;
      else if (tie) ties++;
      else wins++;
    }
    done += limit;
    const pct = Math.round((done / iterations) * 100);
    onProgress(pct, done, iterations);
    if (done < iterations) {
      setTimeout(runBatch, 0);
    } else {
      onDone({ wins, ties, losses, iterations, catCounts });
    }
  }
  setTimeout(runBatch, 0);
}

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

function loadState(){
  try { const r=localStorage.getItem(STORAGE_KEY); return r?JSON.parse(r):null; } catch(e){ return null; }
}
function saveState(s){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }catch(e){} }

function makeCardSelect(id, value, allowEmpty, label) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.htmlFor = id; lab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
  lab.textContent = label;
  const sel = document.createElement('select');
  sel.id = id; sel.style.cssText = inputStyle;
  const empty = document.createElement('option');
  empty.value = ''; empty.textContent = allowEmpty ? '— (none)' : 'Select card';
  sel.appendChild(empty);
  for (const s of SUITS) {
    const og = document.createElement('optgroup');
    og.label = SUIT_NAME[s] + ' ' + SUIT_SYMBOL[s];
    for (const r of RANKS) {
      const opt = document.createElement('option');
      opt.value = r + s;
      opt.textContent = r + SUIT_SYMBOL[s] + ' (' + r + ' of ' + SUIT_NAME[s] + ')';
      if (value === r+s) opt.selected = true;
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
  wrap.appendChild(lab); wrap.appendChild(sel);
  return { wrap, sel };
}

export function mount(container){
  container.textContent = '';
  const saved = loadState() || {};

  const root = document.createElement('div');

  const intro = document.createElement('div'); intro.style.cssText = cardStyle;
  const t = document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent = "Texas Hold'em Poker Odds Calculator";
  const d = document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent = 'Pick your two hole cards, add the board (flop/turn/river), set opponents, and see your win, tie, and equity odds using fast Monte Carlo simulation. 100% private — runs in your browser.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const form = document.createElement('div'); form.style.cssText = cardStyle;
  const head = document.createElement('div'); head.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; head.textContent='Your hand & board';
  form.appendChild(head);

  const holeGrid = document.createElement('div'); holeGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';
  const h1 = makeCardSelect('ph1', saved.h1||'A'+'s', false, 'Hole card 1');
  const h2 = makeCardSelect('ph2', saved.h2||'K'+'s', false, 'Hole card 2');
  holeGrid.appendChild(h1.wrap); holeGrid.appendChild(h2.wrap);
  form.appendChild(holeGrid);

  const boardLabel = document.createElement('div'); boardLabel.style.cssText='font-size:0.9rem;font-weight:700;color:var(--text);margin:14px 0 8px;'; boardLabel.textContent='Board cards (optional)';
  form.appendChild(boardLabel);
  const boardGrid = document.createElement('div'); boardGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';
  const b1 = makeCardSelect('pb1', saved.b1||'', true, 'Flop 1');
  const b2 = makeCardSelect('pb2', saved.b2||'', true, 'Flop 2');
  const b3 = makeCardSelect('pb3', saved.b3||'', true, 'Flop 3');
  const b4 = makeCardSelect('pb4', saved.b4||'', true, 'Turn');
  const b5 = makeCardSelect('pb5', saved.b5||'', true, 'River');
  [b1,b2,b3,b4,b5].forEach(b=>boardGrid.appendChild(b.wrap));
  form.appendChild(boardGrid);

  const optsGrid = document.createElement('div'); optsGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:14px;';
  const oppWrap = document.createElement('div');
  const oppLab = document.createElement('label'); oppLab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; oppLab.textContent='Number of opponents';
  const oppSel = document.createElement('select'); oppSel.style.cssText=inputStyle;
  for(let i=1;i<=9;i++){ const o=document.createElement('option'); o.value=String(i); o.textContent=String(i)+' opponent'+(i>1?'s':''); if (Number(saved.opponents||1)===i) o.selected=true; oppSel.appendChild(o); }
  oppWrap.appendChild(oppLab); oppWrap.appendChild(oppSel);
  const simWrap = document.createElement('div');
  const simLab = document.createElement('label'); simLab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; simLab.textContent='Simulation accuracy';
  const simSel = document.createElement('select'); simSel.style.cssText=inputStyle;
  [['5000','Fast (5,000 runs)'],['20000','Balanced (20,000 runs)'],['50000','High (50,000 runs)']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; if(String(saved.sims||20000)===v) o.selected=true; simSel.appendChild(o); });
  simWrap.appendChild(simLab); simWrap.appendChild(simSel);
  optsGrid.appendChild(oppWrap); optsGrid.appendChild(simWrap);
  form.appendChild(optsGrid);

  const actions = document.createElement('div'); actions.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate odds'; calcBtn.style.cssText=btnPrimary;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnSecondary;
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy summary'; copyBtn.style.cssText=btnSecondary;
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(copyBtn);
  form.appendChild(actions);

  const progWrap = document.createElement('div'); progWrap.style.cssText='margin-top:10px;display:none;';
  const progTrack = document.createElement('div'); progTrack.style.cssText='width:100%;height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#2563eb,#22c55e);border-radius:999px;transition:width 0.1s linear;';
  progTrack.appendChild(progFill);
  const progText = document.createElement('div'); progText.style.cssText='font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;'; progText.textContent='0%';
  progWrap.appendChild(progTrack); progWrap.appendChild(progText);
  form.appendChild(progWrap);

  const err = document.createElement('div'); err.style.cssText='margin-top:10px;font-size:0.84rem;color:#dc2626;display:none;line-height:1.5;';
  form.appendChild(err);
  root.appendChild(form);

  const resultCard = document.createElement('div'); resultCard.style.cssText=cardStyle;
  const resHead = document.createElement('div'); resHead.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; resHead.textContent='Results';
  resultCard.appendChild(resHead);
  const resGrid = document.createElement('div'); resGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  resultCard.appendChild(resGrid);
  const breakdown = document.createElement('div'); breakdown.style.cssText='margin-top:14px;';
  resultCard.appendChild(breakdown);
  const summary = document.createElement('div'); summary.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);line-height:1.6;';
  resultCard.appendChild(summary);
  root.appendChild(resultCard);
  container.appendChild(root);

  function statCard(label, value, color){
    const card=document.createElement('div'); card.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
    const l=document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label;
    const v=document.createElement('div'); v.style.cssText='font-size:1.3rem;font-weight:800;color:'+(color||'var(--text)')+';'; v.textContent=value;
    card.appendChild(l); card.appendChild(v); return card;
  }

  let lastSummary = '';

  function getSelected(){
    return {
      h1: h1.sel.value, h2: h2.sel.value,
      b1: b1.sel.value, b2: b2.sel.value, b3: b3.sel.value, b4: b4.sel.value, b5: b5.sel.value,
      opponents: Number(oppSel.value), sims: Number(simSel.value)
    };
  }

  function validate(s){
    const holes = [s.h1, s.h2];
    if (!holes[0] || !holes[1]) return 'Please select both hole cards.';
    const board = [s.b1,s.b2,s.b3,s.b4,s.b5].filter(Boolean);
    // no board gaps? allow but warn by auto-ignoring later? better enforce simple rule
    if (s.b4 && (!s.b1 || !s.b2 || !s.b3)) return 'Please fill the flop (3 cards) before adding the turn.';
    if (s.b5 && (!s.b4)) return 'Please add the turn before the river.';
    const all = holes.concat(board);
    const set = new Set(all);
    if (set.size !== all.length) return 'Duplicate cards detected. Each card can be used only once.';
    return '';
  }

  function renderResult(res, s){
    resGrid.textContent=''; breakdown.textContent=''; summary.textContent='';
    const winPct = (res.wins / res.iterations) * 100;
    const tiePct = (res.ties / res.iterations) * 100;
    const losePct = (res.losses / res.iterations) * 100;
    const equity = winPct + (tiePct / 2);
    resGrid.appendChild(statCard('Win', winPct.toFixed(2)+'%', '#16a34a'));
    resGrid.appendChild(statCard('Tie', tiePct.toFixed(2)+'%', '#f59e0b'));
    resGrid.appendChild(statCard('Lose', losePct.toFixed(2)+'%', '#dc2626'));
    resGrid.appendChild(statCard('Equity', equity.toFixed(2)+'%', '#2563eb'));

    const bHead = document.createElement('div'); bHead.style.cssText='font-size:0.9rem;font-weight:700;color:var(--text);margin-bottom:8px;'; bHead.textContent='Hand strength breakdown (your final hand)';
    breakdown.appendChild(bHead);
    for (let i=8;i>=0;i--){
      const count = res.catCounts[i];
      const pct = (count / res.iterations) * 100;
      const row = document.createElement('div'); row.style.cssText='display:grid;grid-template-columns:130px 1fr 58px;gap:8px;align-items:center;margin-bottom:6px;font-size:0.8rem;';
      const name = document.createElement('div'); name.style.cssText='color:var(--text);'; name.textContent=CAT_NAMES[i];
      const barWrap = document.createElement('div'); barWrap.style.cssText='height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
      const bar = document.createElement('div'); bar.style.cssText='height:100%;width:'+Math.max(0,Math.min(100,pct))+'%;background:#6366f1;border-radius:999px;';
      barWrap.appendChild(bar);
      const pctEl = document.createElement('div'); pctEl.style.cssText='text-align:right;color:var(--muted);'; pctEl.textContent=pct.toFixed(1)+'%';
      row.appendChild(name); row.appendChild(barWrap); row.appendChild(pctEl);
      breakdown.appendChild(row);
    }

    const board = [s.b1,s.b2,s.b3,s.b4,s.b5].filter(Boolean).map(cardLabel).join(' ') || 'none';
    lastSummary = "Texas Hold'em Poker Odds (Tools Maya)\n" +
      'Hole cards: ' + cardLabel(s.h1) + ' ' + cardLabel(s.h2) + '\n' +
      'Board: ' + board + '\n' +
      'Opponents: ' + s.opponents + '\n' +
      'Simulations: ' + res.iterations.toLocaleString('en-US') + '\n' +
      'Win: ' + winPct.toFixed(2) + '%\n' +
      'Tie: ' + tiePct.toFixed(2) + '%\n' +
      'Lose: ' + losePct.toFixed(2) + '%\n' +
      'Equity: ' + equity.toFixed(2) + '%';
    summary.textContent = 'Simulated ' + res.iterations.toLocaleString('en-US') + ' hands vs ' + s.opponents + ' opponent' + (s.opponents>1?'s':'') + '. Equity = win% + tie%/2.';
  }

  calcBtn.addEventListener('click', () => {
    const s = getSelected();
    const msg = validate(s);
    if (msg) { err.style.display='block'; err.textContent=msg; return; }
    err.style.display='none';
    saveState(s);
    calcBtn.disabled = true; resetBtn.disabled = true;
    progWrap.style.display='block'; progFill.style.width='0%'; progText.textContent='0%';
    const holes = [s.h1, s.h2];
    const board = [s.b1,s.b2,s.b3,s.b4,s.b5].filter(Boolean);
    simulate(holes, board, s.opponents, s.sims, (pct, done, total) => {
      progFill.style.width = pct + '%';
      progText.textContent = pct + '% (' + done.toLocaleString('en-US') + ' / ' + total.toLocaleString('en-US') + ')';
    }, (res) => {
      renderResult(res, s);
      calcBtn.disabled=false; resetBtn.disabled=false;
      setTimeout(()=>{ progText.textContent='100% — Done'; }, 50);
    });
  });

  resetBtn.addEventListener('click', () => {
    h1.sel.value='As'; h2.sel.value='Ks';
    [b1,b2,b3,b4,b5].forEach(b=>b.sel.value='');
    oppSel.value='1'; simSel.value='20000';
    err.style.display='none'; resGrid.textContent=''; breakdown.textContent=''; summary.textContent='';
    progWrap.style.display='none'; progFill.style.width='0%'; progText.textContent='0%';
    lastSummary=''; saveState(getSelected());
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastSummary) { err.style.display='block'; err.textContent='Calculate odds first, then copy the summary.'; return; }
    try { await navigator.clipboard.writeText(lastSummary); err.style.display='block'; err.style.color='#16a34a'; err.textContent='Summary copied to clipboard.'; setTimeout(()=>{ err.style.display='none'; err.style.color='#dc2626'; }, 1500); }
    catch(e){ err.style.display='block'; err.textContent='Could not copy automatically. Please copy manually.'; }
  });

  // initial render
  renderResult({wins:0,ties:0,losses:0,iterations:1,catCounts:[1,0,0,0,0,0,0,0,0]}, {h1:h1.sel.value,h2:h2.sel.value,b1:b1.sel.value,b2:b2.sel.value,b3:b3.sel.value,b4:b4.sel.value,b5:b5.sel.value,opponents:Number(oppSel.value),sims:Number(simSel.value)});
  summary.textContent = 'Select your cards and press “Calculate odds” to run a Monte Carlo simulation.';
}
