/*
 * Classroom Seating Chart Maker — 100% client-side.
 *
 * Teachers build a room layout (rows, groups, U-shape), add students, drag
 * them into seats, randomize, apply simple keep-apart/together rules, and
 * export/print the chart. Nothing is uploaded.
 */

const STORAGE_KEY = 'mayaSeatingChartV1';
const PALETTES = ['#4f46e5','#0891b2','#059669','#d97706','#dc2626','#7c3aed','#0f766e','#be185d'];

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const areaStyle = 'width:100%;min-height:140px;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;';
const btnStyle = 'padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.88rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn = 'padding:10px 14px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.88rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
function esc(s='') { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function uid() { return 's' + Math.random().toString(36).slice(2,9); }
function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

const DEFAULT_NAMES = ['Ava','Liam','Noah','Mia','Ethan','Sophia','Lucas','Olivia','Mason','Isla','Leo','Zoe','James','Emma','Aria','Kai'];

function defaultState(){
  return {
    className: 'Period 3 — Grade 6',
    layout: 'rows', // rows | groups | ushape
    rows: 4,
    cols: 5,
    groupSize: 4,
    namesText: DEFAULT_NAMES.join('\n'),
    seats: [], // {id, label, blocked:false, student:null}
    rules: { apart: '', together: '' },
    showFront: true,
  };
}

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return defaultState();
    const p = JSON.parse(raw);
    const d = defaultState();
    return {
      className: typeof p.className==='string'?p.className.slice(0,60):d.className,
      layout: ['rows','groups','ushape'].includes(p.layout)?p.layout:d.layout,
      rows: Math.max(1, Math.min(10, parseInt(p.rows,10)||d.rows)),
      cols: Math.max(1, Math.min(10, parseInt(p.cols,10)||d.cols)),
      groupSize: Math.max(2, Math.min(8, parseInt(p.groupSize,10)||d.groupSize)),
      namesText: typeof p.namesText==='string'?p.namesText.slice(0,10000):d.namesText,
      seats: Array.isArray(p.seats)?p.seats.slice(0,120).map(s=>({id:String(s.id||uid()), label:String(s.label||''), blocked:!!s.blocked, student: s.student?String(s.student).slice(0,40):null})):[],
      rules: { apart: String(p.rules?.apart||'').slice(0,200), together: String(p.rules?.together||'').slice(0,200) },
      showFront: p.showFront !== false,
    };
  }catch(e){ return defaultState(); }
}

function saveState(state){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){}
}

function parseNames(text){
  const seen = new Set();
  const out = [];
  String(text||'').split(/[\n,]+/).forEach(n=>{
    const name = n.trim().replace(/\s+/g,' ').slice(0,40);
    if(!name) return;
    const key = name.toLowerCase();
    if(seen.has(key)) return;
    seen.add(key);
    out.push(name);
  });
  return out.slice(0,120);
}

function parseRulePairs(text){
  // each line: "Ava, Liam" means pair
  const pairs = [];
  String(text||'').split(/\n+/).forEach(line=>{
    const parts = line.split(/[,|]+/).map(s=>s.trim().toLowerCase()).filter(Boolean);
    if(parts.length >= 2) pairs.push([parts[0], parts[1]]);
  });
  return pairs;
}

function seatPosition(index, layout, rows, cols, groupSize){
  if(layout==='rows'){
    return { r: Math.floor(index/cols), c: index%cols };
  }
  if(layout==='groups'){
    const perGroup = groupSize;
    const groupsPerRow = Math.max(1, Math.ceil(cols*1.0 / Math.max(2, Math.ceil(Math.sqrt(perGroup)))));
    // arrange as blocks: compute group index and position inside group
    const g = Math.floor(index / perGroup);
    const within = index % perGroup;
    const gCols = Math.max(2, Math.ceil(Math.sqrt(perGroup)));
    const gRows = Math.max(1, Math.ceil(perGroup / gCols));
    const blockCols = Math.max(1, Math.floor(cols / (gCols))); // rough
    const gr = Math.floor(g / Math.max(1, groupsPerRow));
    const gc = g % Math.max(1, groupsPerRow);
    const wr = Math.floor(within / gCols);
    const wc = within % gCols;
    return { r: gr * (gRows + 1) + wr, c: gc * (gCols + 1) + wc, g };
  }
  // ushape: perimeter seats
  const total = rows * cols;
  // map index into perimeter order; fallback grid pos
  return { r: Math.floor(index/cols), c: index%cols };
}

function buildSeats(state){
  const {layout, rows, cols, groupSize} = state;
  const total = layout==='groups' ? rows * cols * groupSize : rows * cols;
  const seats = [];
  for(let i=0;i<total;i++){
    const existing = (state.seats||[])[i];
    seats.push({
      id: existing?.id || uid(),
      label: String(i+1),
      blocked: !!existing?.blocked,
      student: existing?.student || null,
    });
  }
  // ushape: block inner cells leaving border
  if(layout==='ushape'){
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const idx = r*cols + c;
        const isBorder = r===0 || r===rows-1 || c===0 || c===cols-1;
        const isOpening = (r===rows-1 && c===Math.floor(cols/2)); // front opening
        if(!isBorder || isOpening){
          if(seats[idx]) { seats[idx].blocked = true; seats[idx].student = null; }
        } else {
          // keep student if was there
        }
      }
    }
  }
  return seats.slice(0,120);
}

function seatNeighbors(seats, layout, rows, cols, groupSize){
  // return map id -> neighbor ids (adjacent in grid)
  const pos = new Map();
  const byRC = new Map();
  seats.forEach((s, i)=>{
    let r,c;
    if(layout==='ushape' || layout==='rows'){
      r = Math.floor(i/cols); c = i%cols;
    } else { // groups
      r = Math.floor(i/cols); c = i%cols; // approximate by grid for simplicity
    }
    pos.set(s.id,{r,c,i});
    byRC.set(r+','+c, s.id);
  });
  const neigh = new Map();
  seats.forEach(s=>{
    const p = pos.get(s.id);
    const ids = [];
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{
      const k=(p.r+dr)+','+(p.c+dc);
      if(byRC.has(k)) ids.push(byRC.get(k));
    });
    neigh.set(s.id, ids);
  });
  return neigh;
}

function violatesRules(assignment, seats, rules, layout, rows, cols, groupSize){
  // assignment: seatId -> student name
  const nameToSeat = new Map();
  for(const [sid,name] of assignment.entries()) nameToSeat.set(String(name).toLowerCase(), sid);
  const neigh = seatNeighbors(seats, layout, rows, cols, groupSize);
  const aparts = parseRulePairs(rules.apart);
  for(const [a,b] of aparts){
    const sa = nameToSeat.get(a), sb = nameToSeat.get(b);
    if(sa && sb){
      const n = neigh.get(sa)||[];
      if(n.includes(sb)) return true;
      // also same group proximity: in groups layout, block same group handled by neighbor approx; ok
    }
  }
  const togethers = parseRulePairs(rules.together);
  for(const [a,b] of togethers){
    const sa = nameToSeat.get(a), sb = nameToSeat.get(b);
    if(sa && sb){
      const n = neigh.get(sa)||[];
      if(!n.includes(sb)) return true;
    }
  }
  return false;
}

function assignRandom(state){
  const seats = buildSeats(state);
  const names = parseNames(state.namesText);
  const openSeats = seats.filter(s=>!s.blocked);
  const pool = shuffle(names);
  // try to satisfy rules a few times
  let best = null;
  for(let attempt=0; attempt<60; attempt++){
    const p = shuffle(names);
    const assignment = new Map();
    openSeats.forEach((s,i)=>{ if(p[i]) assignment.set(s.id, p[i]); });
    if(!violatesRules(assignment, seats, state.rules, state.layout, state.rows, state.cols, state.groupSize)){
      best = assignment; break;
    }
    if(!best) best = assignment;
  }
  seats.forEach(s=>{ s.student = best && best.get(s.id) ? best.get(s.id) : null; });
  // if more names than seats, remaining ignored (shown as unseated)
  state.seats = seats;
  return state;
}

export function mount(container){
  container.innerHTML = '';
  const state = loadState();
  // ensure seats exist
  state.seats = buildSeats(state);
  // keep existing assignments that still fit
  const namesNow = new Set(parseNames(state.namesText).map(n=>n.toLowerCase()));
  state.seats.forEach(s=>{ if(s.student && !namesNow.has(s.student.toLowerCase())) s.student = null; });

  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  const top = el('div');
  top.style.cssText = panelStyle + 'display:grid;gap:12px;';
  wrap.appendChild(top);

  const titleRow = el('div');
  titleRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;';
  top.appendChild(titleRow);

  const titleLeft = el('div');
  titleLeft.style.cssText = 'min-width:0;flex:1 1 220px;';
  titleLeft.innerHTML = '<div style="font-size:1.1rem;font-weight:800;color:var(--text);">Classroom Seating Chart Maker</div><div style="color:var(--text-muted);font-size:0.86rem;margin-top:4px;">Build a layout, add students, drag to arrange, randomize, and print — 100% private in your browser.</div>';
  titleRow.appendChild(titleLeft);

  const classField = el('label');
  classField.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:0.8rem;color:var(--text-muted);flex:0 1 260px;min-width:0;';
  classField.innerHTML = '<span>Class / Period label</span>';
  const classInput = el('input');
  classInput.type='text'; classInput.value = state.className; classInput.maxLength=60; classInput.style.cssText = inputStyle;
  classInput.placeholder = 'e.g. Period 3 — Grade 6';
  classField.appendChild(classInput);
  titleRow.appendChild(classField);

  const controls = el('div');
  controls.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  top.appendChild(controls);

  function makeSelect(label, options, value){
    const w = el('label');
    w.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:0.8rem;color:var(--text-muted);min-width:0;';
    w.innerHTML = '<span>'+esc(label)+'</span>';
    const s = el('select'); s.style.cssText=inputStyle;
    options.forEach(([v,l])=>{ const o=el('option'); o.value=v; o.textContent=l; if(v===value) o.selected=true; s.appendChild(o); });
    w.appendChild(s); controls.appendChild(w); return s;
  }
  function makeNum(label, value, min, max){
    const w=el('label'); w.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:0.8rem;color:var(--text-muted);min-width:0;';
    w.innerHTML='<span>'+esc(label)+'</span>';
    const i=el('input'); i.type='number'; i.min=String(min); i.max=String(max); i.value=String(value); i.style.cssText=inputStyle;
    w.appendChild(i); controls.appendChild(w); return i;
  }

  const layoutSel = makeSelect('Room layout', [['rows','Rows & columns'],['groups','Group tables'],['ushape','U-shape']], state.layout);
  const rowsInp = makeNum('Rows', state.rows, 1, 10);
  const colsInp = makeNum('Seats across / columns', state.cols, 1, 10);
  const groupInp = makeNum('Seats per group (groups layout)', state.groupSize, 2, 8);

  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start;';
  wrap.appendChild(grid);

  const left = el('div');
  left.style.cssText = panelStyle + 'display:grid;gap:10px;';
  grid.appendChild(left);

  const namesLabel = el('label');
  namesLabel.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:0.8rem;color:var(--text-muted);';
  namesLabel.innerHTML = '<span>Student names (one per line or comma-separated)</span>';
  const namesArea = el('textarea'); namesArea.style.cssText = areaStyle; namesArea.value = state.namesText; namesArea.placeholder='Ava\nLiam\nNoah';
  namesLabel.appendChild(namesArea);
  left.appendChild(namesLabel);

  const rulesWrap = el('div');
  rulesWrap.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;';
  left.appendChild(rulesWrap);
  function ruleField(label, value, ph){
    const w=el('label'); w.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:0.8rem;color:var(--text-muted);min-width:0;';
    w.innerHTML='<span>'+esc(label)+'</span>';
    const t=el('textarea'); t.style.cssText=areaStyle+'min-height:72px;'; t.value=value; t.placeholder=ph; w.appendChild(t); rulesWrap.appendChild(w); return t;
  }
  const apartArea = ruleField('Keep apart (one pair per line: Ava, Liam)', state.rules.apart, 'Ava, Liam');
  const togetherArea = ruleField('Sit together (one pair per line: Mia, Noah)', state.rules.together, 'Mia, Noah');

  const btnRow = el('div');
  btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:8px;';
  left.appendChild(btnRow);
  function mkBtn(label, primary){ const b=el('button'); b.type='button'; b.style.cssText=primary?primaryBtn:btnStyle; b.textContent=label; btnRow.appendChild(b); return b; }
  const applyBtn = mkBtn('Apply layout / names', true);
  const randomBtn = mkBtn('Randomize seats', false);
  const clearAssignBtn = mkBtn('Clear assignments', false);
  const resetBtn = mkBtn('Reset sample', false);

  const stats = el('div');
  stats.style.cssText='display:flex;flex-wrap:wrap;gap:8px;font-size:0.82rem;color:var(--text-muted);';
  left.appendChild(stats);

  const unseated = el('div');
  unseated.style.cssText='font-size:0.82rem;color:var(--text-muted);line-height:1.5;';
  left.appendChild(unseated);

  const right = el('div');
  right.style.cssText = panelStyle + 'display:grid;gap:10px;min-width:0;';
  grid.appendChild(right);

  const chartHeader = el('div');
  chartHeader.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;';
  chartHeader.innerHTML = '<div style="font-weight:700;color:var(--text);">Seating chart</div>';
  const chartActions = el('div'); chartActions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;';
  const printBtn = mkBtn2('Print', false);
  const exportBtn = mkBtn2('Export PNG', false);
  chartActions.appendChild(printBtn); chartActions.appendChild(exportBtn);
  chartHeader.appendChild(chartActions);
  right.appendChild(chartHeader);
  function mkBtn2(label, primary){ const b=el('button'); b.type='button'; b.style.cssText=primary?primaryBtn:btnStyle; b.textContent=label; return b; }

  const frontBar = el('div');
  frontBar.style.cssText='text-align:center;padding:8px 10px;border-radius:8px;background:rgba(99,102,241,0.12);color:var(--text);font-size:0.8rem;font-weight:700;letter-spacing:0.04em;';
  frontBar.textContent = 'FRONT OF CLASS / BOARD';
  right.appendChild(frontBar);

  const chartArea = el('div');
  chartArea.style.cssText='overflow:auto;-webkit-overflow-scrolling:touch;min-width:0;padding-bottom:4px;';
  right.appendChild(chartArea);

  const chartInner = el('div');
  chartInner.style.cssText='min-width:min(100%,520px);display:grid;gap:10px;justify-content:center;';
  chartArea.appendChild(chartInner);

  const hint = el('div');
  hint.style.cssText='font-size:0.78rem;color:var(--text-muted);';
  hint.textContent='Tip: Drag a student name onto another seat to swap. Click a seat to block/unblock it (blocked seats are skipped during randomize).';
  right.appendChild(hint);

  let dragSeatId = null;

  function currentNames(){ return parseNames(namesArea.value); }

  function syncFromInputs(){
    state.className = classInput.value.slice(0,60);
    state.layout = layoutSel.value;
    state.rows = Math.max(1, Math.min(10, parseInt(rowsInp.value,10)||4));
    state.cols = Math.max(1, Math.min(10, parseInt(colsInp.value,10)||5));
    state.groupSize = Math.max(2, Math.min(8, parseInt(groupInp.value,10)||4));
    state.namesText = namesArea.value.slice(0,10000);
    state.rules.apart = apartArea.value.slice(0,200);
    state.rules.together = togetherArea.value.slice(0,200);
  }

  function rebuildSeatsPreserving(){
    const old = state.seats || [];
    const rebuilt = buildSeats(state);
    // preserve by index
    rebuilt.forEach((s,i)=>{ if(old[i]){ s.student = old[i].student; if(state.layout!=='ushape') s.blocked = old[i].blocked; } });
    // drop students not in names
    const valid = new Set(currentNames().map(n=>n.toLowerCase()));
    rebuilt.forEach(s=>{ if(s.student && !valid.has(s.student.toLowerCase())) s.student=null; });
    state.seats = rebuilt;
  }

  function renderStats(){
    const names = currentNames();
    const open = state.seats.filter(s=>!s.blocked).length;
    const assigned = state.seats.filter(s=>s.student && !s.blocked).length;
    const blocked = state.seats.filter(s=>s.blocked).length;
    stats.textContent = '';
    [['Students', names.length], ['Open seats', open], ['Assigned', assigned], ['Blocked', blocked]].forEach(([k,v])=>{
      const pill = el('span');
      pill.style.cssText='padding:5px 9px;border-radius:999px;background:rgba(99,102,241,0.08);border:1px solid var(--border);color:var(--text);';
      pill.textContent = k+': '+v;
      stats.appendChild(pill);
    });
    const assignedSet = new Set(state.seats.filter(s=>s.student).map(s=>s.student.toLowerCase()));
    const leftOver = names.filter(n=>!assignedSet.has(n.toLowerCase()));
    unseated.textContent = leftOver.length ? ('Unseated (no seat / extra students): ' + leftOver.join(', ')) : 'All listed students are seated (or you have empty seats).';
  }

  function renderChart(){
    chartInner.innerHTML = '';
    const {layout, rows, cols, groupSize} = state;
    if(layout==='groups'){
      // Build groups: rows (number of group rows) x cols (groups per row)
      const groupsPerRow = Math.max(1, cols);
      const gRows = Math.max(1, rows);
      const perGroup = Math.max(2, groupSize);
      const gColsInner = Math.max(2, Math.ceil(Math.sqrt(perGroup)));
      const gRowsInner = Math.max(1, Math.ceil(perGroup / gColsInner));
      let seatIndex = 0;
      for(let gr=0; gr<gRows; gr++){
        const rowEl = el('div');
        rowEl.style.cssText='display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:flex-start;';
        for(let gc=0; gc<groupsPerRow; gc++){
          const groupBox = el('div');
          groupBox.style.cssText='border:1px solid var(--border);border-radius:12px;padding:10px;background:var(--bg);min-width:0;';
          const gLabel = el('div');
          gLabel.style.cssText='font-size:0.72rem;color:var(--text-muted);margin-bottom:8px;text-align:center;font-weight:700;';
          gLabel.textContent = 'Table ' + (gr*groupsPerRow + gc + 1);
          groupBox.appendChild(gLabel);
          const gGrid = el('div');
          gGrid.style.cssText='display:grid;grid-template-columns:repeat('+gColsInner+', minmax(64px, 1fr));gap:8px;';
          for(let i=0;i<perGroup;i++){
            const seat = state.seats[seatIndex] || {id:uid(), label:String(seatIndex+1), blocked:false, student:null};
            gGrid.appendChild(renderSeat(seat, seatIndex));
            seatIndex++;
          }
          groupBox.appendChild(gGrid);
          rowEl.appendChild(groupBox);
        }
        chartInner.appendChild(rowEl);
      }
      // if seats length differs (shouldn't), ignore
    } else {
      // rows layout or ushape
      const g = el('div');
      g.style.cssText='display:grid;grid-template-columns:repeat('+cols+', minmax(72px, 1fr));gap:8px;min-width:'+(cols*80)+'px;';
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          const idx = r*cols + c;
          const seat = state.seats[idx] || {id:uid(), label:String(idx+1), blocked:false, student:null};
          g.appendChild(renderSeat(seat, idx));
        }
      }
      chartInner.appendChild(g);
    }
  }

  function renderSeat(seat, idx){
    const d = el('div');
    const isBlocked = !!seat.blocked;
    const hasStudent = !!seat.student;
    d.setAttribute('draggable', hasStudent && !isBlocked ? 'true' : 'false');
    d.dataset.seatId = seat.id;
    d.dataset.index = String(idx);
    d.style.cssText = 'min-height:64px;border-radius:10px;border:1px solid '+(isBlocked?'#94a3b8':'var(--border)')+';background:'+(isBlocked?'repeating-linear-gradient(45deg, rgba(148,163,184,0.15), rgba(148,163,184,0.15) 6px, transparent 6px, transparent 12px)':(hasStudent?'rgba(99,102,241,0.10)':'var(--surface)'))+';padding:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:4px;cursor:'+(isBlocked?'not-allowed':(hasStudent?'grab':'pointer'))+';user-select:none;min-width:0;box-sizing:border-box;';
    const num = el('div'); num.style.cssText='font-size:0.65rem;color:var(--text-muted);line-height:1;'; num.textContent = '#'+(idx+1);
    const name = el('div'); name.style.cssText='font-size:0.8rem;font-weight:700;color:'+(isBlocked?'var(--text-muted)':'var(--text)')+';word-break:break-word;line-height:1.25;';
    name.textContent = isBlocked ? 'Blocked' : (seat.student || 'Empty seat');
    d.appendChild(num); d.appendChild(name);

    d.addEventListener('click', (e)=>{
      // toggle block if empty or always allow toggle; if has student, don't block on click
      if(dragSeatId) return;
      if(seat.student) return; // don't block occupied
      seat.blocked = !seat.blocked;
      saveState(state); renderStats(); renderChart();
    });

    d.addEventListener('dragstart', (e)=>{
      if(!seat.student || seat.blocked) { e.preventDefault(); return; }
      dragSeatId = seat.id;
      try{ e.dataTransfer.setData('text/plain', seat.id); e.dataTransfer.effectAllowed='move'; }catch(err){}
    });
    d.addEventListener('dragend', ()=>{ dragSeatId=null; });
    d.addEventListener('dragover', (e)=>{ if(seat.blocked) return; e.preventDefault(); d.style.outline='2px solid var(--primary,#6366f1)'; });
    d.addEventListener('dragleave', ()=>{ d.style.outline='none'; });
    d.addEventListener('drop', (e)=>{
      e.preventDefault(); d.style.outline='none';
      if(seat.blocked) return;
      const fromId = dragSeatId || (()=>{ try{return e.dataTransfer.getData('text/plain');}catch(err){return null;} })();
      if(!fromId || fromId===seat.id) return;
      const from = state.seats.find(s=>s.id===fromId);
      const to = state.seats.find(s=>s.id===seat.id);
      if(!from || !to || to.blocked) return;
      const tmp = to.student; to.student = from.student; from.student = tmp;
      dragSeatId=null;
      saveState(state); renderStats(); renderChart();
    });
    return d;
  }

  function fullRender(){
    syncFromInputs();
    rebuildSeatsPreserving();
    saveState(state);
    renderStats();
    renderChart();
  }

  applyBtn.addEventListener('click', ()=>{ fullRender(); });
  randomBtn.addEventListener('click', ()=>{
    syncFromInputs();
    state.seats = buildSeats(state);
    assignRandom(state);
    saveState(state);
    renderStats();
    renderChart();
  });
  clearAssignBtn.addEventListener('click', ()=>{
    syncFromInputs();
    rebuildSeatsPreserving();
    state.seats.forEach(s=>{ s.student=null; });
    saveState(state); renderStats(); renderChart();
  });
  resetBtn.addEventListener('click', ()=>{
    const fresh = defaultState();
    Object.keys(fresh).forEach(k=>state[k]=fresh[k]);
    state.seats = buildSeats(state);
    classInput.value=state.className; layoutSel.value=state.layout; rowsInp.value=state.rows; colsInp.value=state.cols; groupInp.value=state.groupSize;
    namesArea.value=state.namesText; apartArea.value=''; togetherArea.value='';
    saveState(state); renderStats(); renderChart();
  });

  [classInput, layoutSel, rowsInp, colsInp, groupInp, namesArea, apartArea, togetherArea].forEach(inp=>{
    inp.addEventListener('change', ()=>{ fullRender(); });
  });

  printBtn.addEventListener('click', ()=>{
    syncFromInputs();
    const title = esc(state.className || 'Classroom Seating Chart');
    const names = currentNames();
    const assigned = state.seats.filter(s=>s.student && !s.blocked).length;
    const open = state.seats.filter(s=>!s.blocked).length;
    // build simple printable table
    let body = '';
    if(state.layout==='groups'){
      const groupsPerRow = Math.max(1, state.cols);
      const gRows = Math.max(1, state.rows);
      const perGroup = Math.max(2, state.groupSize);
      const gColsInner = Math.max(2, Math.ceil(Math.sqrt(perGroup)));
      let seatIndex=0;
      for(let gr=0; gr<gRows; gr++){
        body += '<div style="display:flex;flex-wrap:wrap;gap:16px;margin-bottom:16px;justify-content:center;">';
        for(let gc=0; gc<groupsPerRow; gc++){
          body += '<div style="border:1px solid #94a3b8;border-radius:10px;padding:10px;min-width:160px;"><div style="font-size:12px;font-weight:700;margin-bottom:8px;text-align:center;color:#334155;">Table '+(gr*groupsPerRow+gc+1)+'</div>';
          body += '<div style="display:grid;grid-template-columns:repeat('+gColsInner+',1fr);gap:6px;">';
          for(let i=0;i<perGroup;i++){
            const seat = state.seats[seatIndex++] || {};
            const label = seat.blocked ? '—' : (esc(seat.student||'Empty'));
            body += '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:8px;font-size:12px;text-align:center;min-height:34px;">'+label+'</div>';
          }
          body += '</div></div>';
        }
        body += '</div>';
      }
    } else {
      body += '<table style="border-collapse:collapse;margin:0 auto;min-width:60%;">';
      for(let r=0;r<state.rows;r++){
        body += '<tr>';
        for(let c=0;c<state.cols;c++){
          const seat = state.seats[r*state.cols+c] || {};
          const label = seat.blocked ? '' : (esc(seat.student||'Empty'));
          const bg = seat.blocked ? '#e2e8f0' : (seat.student ? '#eef2ff' : '#ffffff');
          body += '<td style="border:1px solid #94a3b8;padding:12px 10px;text-align:center;font-size:13px;min-width:90px;background:'+bg+';">'+label+'</td>';
        }
        body += '</tr>';
      }
      body += '</table>';
    }
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>'+title+'</title>'+
      '<style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a;} h1{font-size:22px;margin:0 0 6px;} .meta{color:#475569;margin-bottom:16px;font-size:13px;} .front{background:#e0e7ff;padding:10px;border-radius:8px;text-align:center;font-weight:700;margin:14px 0;font-size:13px;} @media print{body{padding:8px;}}</style></head><body>'+
      '<h1>'+title+'</h1><div class="meta">Students: '+names.length+' | Assigned: '+assigned+' | Open seats: '+open+' | Generated with ToolsMaya</div>'+
      '<div class="front">FRONT OF CLASS / BOARD</div>'+body+
      '<script>window.onload=function(){window.print();};<\/script></body></html>';
    const w = window.open('', '_blank');
    if(!w){ alert('Popup blocked. Please allow popups to print.'); return; }
    const blob = new Blob([html], { type: 'text/html' });
    w.location = URL.createObjectURL(blob);
  });

  exportBtn.addEventListener('click', async ()=>{
    // Export as PNG using canvas rendering (no external libs)
    syncFromInputs();
    try{
      const scale = 2;
      const padding = 32;
      const colsCount = state.layout==='groups' ? Math.max(1,state.cols) : state.rows ? state.cols : 1;
      const rowsCount = state.layout==='groups' ? Math.max(1,state.rows) : state.rows;
      // compute layout sizes
      let width = 1000;
      let height = 700;
      const titleH = 70;
      const frontH = 40;
      const cellW = 140, cellH = 64, gap = 10;
      if(state.layout==='groups'){
        const groupsPerRow = Math.max(1,state.cols);
        const perGroup = Math.max(2,state.groupSize);
        const gColsInner = Math.max(2, Math.ceil(Math.sqrt(perGroup)));
        const gRowsInner = Math.max(1, Math.ceil(perGroup/gColsInner));
        const groupW = gColsInner*cellW + (gColsInner-1)*8 + 24;
        const groupH = gRowsInner*cellH + (gRowsInner-1)*8 + 44;
        width = padding*2 + groupsPerRow*groupW + (groupsPerRow-1)*16;
        height = padding*2 + titleH + frontH + rowsCount*groupH + (rowsCount-1)*16 + 30;
      } else {
        width = padding*2 + colsCount*cellW + (colsCount-1)*gap;
        height = padding*2 + titleH + frontH + rowsCount*cellH + (rowsCount-1)*gap + 30;
      }
      width = Math.max(640, Math.min(2200, width));
      height = Math.max(420, Math.min(2600, height));
      const canvas = document.createElement('canvas');
      canvas.width = width * scale; canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      // background
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0,0,width,height);
      // title
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText(state.className || 'Classroom Seating Chart', padding, padding+28);
      ctx.fillStyle = '#475569'; ctx.font = '13px Arial, sans-serif';
      const names = currentNames();
      const assigned = state.seats.filter(s=>s.student && !s.blocked).length;
      ctx.fillText('Students: '+names.length+'  |  Assigned: '+assigned+'  |  ToolsMaya.com', padding, padding+52);
      // front bar
      const fy = padding + titleH;
      ctx.fillStyle = '#e0e7ff'; roundRect(ctx, padding, fy, width-padding*2, 34, 8); ctx.fill();
      ctx.fillStyle = '#312e81'; ctx.font='bold 13px Arial, sans-serif'; ctx.textAlign='center';
      ctx.fillText('FRONT OF CLASS / BOARD', width/2, fy+22);
      ctx.textAlign='left';
      // seats
      const startY = fy + frontH + 10;
      function drawSeat(x,y,w,h,seat){
        const blocked = seat && seat.blocked;
        const name = seat && seat.student;
        ctx.fillStyle = blocked ? '#e2e8f0' : (name ? '#eef2ff' : '#ffffff');
        roundRect(ctx,x,y,w,h,8); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle = blocked ? '#64748b' : '#0f172a';
        ctx.font = (name? 'bold 13px':'12px') + ' Arial, sans-serif';
        ctx.textAlign='center';
        const label = blocked ? 'Blocked' : (name || 'Empty');
        wrapText(ctx, label, x+w/2, y+h/2 + (name?4:4), w-12, 16);
        ctx.textAlign='left';
      }
      if(state.layout==='groups'){
        const groupsPerRow = Math.max(1,state.cols);
        const perGroup = Math.max(2,state.groupSize);
        const gColsInner = Math.max(2, Math.ceil(Math.sqrt(perGroup)));
        const gRowsInner = Math.max(1, Math.ceil(perGroup/gColsInner));
        const groupW = gColsInner*cellW + (gColsInner-1)*8 + 24;
        const groupH = gRowsInner*cellH + (gRowsInner-1)*8 + 44;
        let seatIndex=0;
        const totalW = groupsPerRow*groupW + (groupsPerRow-1)*16;
        const ox = Math.max(padding, (width-totalW)/2);
        for(let gr=0; gr<rowsCount; gr++){
          for(let gc=0; gc<groupsPerRow; gc++){
            const gx = ox + gc*(groupW+16);
            const gy = startY + gr*(groupH+16);
            ctx.fillStyle='#ffffff'; roundRect(ctx,gx,gy,groupW,groupH,10); ctx.fill();
            ctx.strokeStyle='#cbd5e1'; ctx.stroke();
            ctx.fillStyle='#334155'; ctx.font='bold 12px Arial, sans-serif'; ctx.textAlign='center';
            ctx.fillText('Table '+(gr*groupsPerRow+gc+1), gx+groupW/2, gy+20); ctx.textAlign='left';
            for(let i=0;i<perGroup;i++){
              const sr = Math.floor(i/gColsInner), sc = i%gColsInner;
              const sx = gx + 12 + sc*(cellW+8);
              const sy = gy + 30 + sr*(cellH+8);
              drawSeat(sx,sy,cellW,cellH, state.seats[seatIndex++]||{});
            }
          }
        }
      } else {
        const totalW = colsCount*cellW + (colsCount-1)*gap;
        const ox = Math.max(padding, (width-totalW)/2);
        for(let r=0;r<rowsCount;r++){
          for(let c=0;c<colsCount;c++){
            const sx = ox + c*(cellW+gap);
            const sy = startY + r*(cellH+gap);
            const seat = state.seats[r*colsCount+c] || {};
            drawSeat(sx,sy,cellW,cellH, seat);
          }
        }
      }
      canvas.toBlob((blob)=>{
        if(!blob){ alert('Could not create PNG.'); return; }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (state.className||'seating-chart').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href), 1500);
      }, 'image/png');
    }catch(err){
      console.error(err);
      alert('PNG export failed. You can still use Print.');
    }
  });

  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }
  function wrapText(ctx, text, x, y, maxWidth, lineHeight){
    const words = String(text).split(' ');
    let line = ''; let lines=[];
    for(let n=0;n<words.length;n++){
      const test = line ? line+' '+words[n] : words[n];
      if(ctx.measureText(test).width > maxWidth && line){ lines.push(line); line=words[n]; }
      else line=test;
    }
    if(line) lines.push(line);
    if(lines.length>2){ lines = lines.slice(0,2); lines[1] = lines[1].slice(0, Math.max(0, lines[1].length-1)) + '…'; }
    const startY = y - ((lines.length-1)*lineHeight)/2;
    lines.forEach((ln,i)=>ctx.fillText(ln, x, startY + i*lineHeight));
  }

  // initial render
  renderStats();
  renderChart();
  saveState(state);
}
