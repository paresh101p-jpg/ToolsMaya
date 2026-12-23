export function mount(container) {
  const LOCALES = [
    { code: 'en-US', label: 'United States (English)' },
    { code: 'en-GB', label: 'United Kingdom (English)' },
    { code: 'en-IN', label: 'India (English)' },
    { code: 'de-DE', label: 'Germany (Deutsch)' },
    { code: 'fr-FR', label: 'France (Français)' },
    { code: 'es-ES', label: 'Spain (Español)' },
    { code: 'pt-BR', label: 'Brazil (Português)' },
    { code: 'it-IT', label: 'Italy (Italiano)' },
    { code: 'nl-NL', label: 'Netherlands (Nederlands)' },
    { code: 'pl-PL', label: 'Poland (Polski)' },
    { code: 'tr-TR', label: 'Turkey (Türkçe)' },
    { code: 'ru-RU', label: 'Russia (Русский)' },
    { code: 'id-ID', label: 'Indonesia (Bahasa)' },
    { code: 'vi-VN', label: 'Vietnam (Tiếng Việt)' },
    { code: 'ja-JP', label: 'Japan (日本語)' },
    { code: 'ko-KR', label: 'Korea (한국어)' },
    { code: 'zh-CN', label: 'China (中文)' },
    { code: 'ar-SA', label: 'Saudi Arabia (Arabic)' },
    { code: 'ar-AE', label: 'UAE (Arabic)' },
    { code: 'sv-SE', label: 'Sweden (Svenska)' },
    { code: 'da-DK', label: 'Denmark (Dansk)' },
    { code: 'nb-NO', label: 'Norway (Norsk)' },
    { code: 'fi-FI', label: 'Finland (Suomi)' },
    { code: 'cs-CZ', label: 'Czechia (Čeština)' },
    { code: 'el-GR', label: 'Greece (Ελληνικά)' },
    { code: 'he-IL', label: 'Israel (עברית)' },
    { code: 'th-TH', label: 'Thailand (ไทย)' }
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1200px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function mkLabel(t){const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;}
  function mkField(t,el){const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;}
  function mkInput(type,value,attrs={}){const i=document.createElement('input');i.type=type;i.value=value;i.style.cssText=inputS;Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v)));return i;}
  function mkSelect(items,getL,getV){const s=document.createElement('select');s.style.cssText=inputS;items.forEach(it=>{const o=document.createElement('option');o.textContent=getL(it);o.value=getV(it);s.appendChild(o);});return s;}

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:8px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Printable Calendar Maker & PDF Generator';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;'; sub.textContent='Create a clean monthly or yearly calendar, add your own holidays/events, pick a country locale and colors, then download as PDF or PNG. 100% client-side — nothing is uploaded.';
  head.appendChild(title); head.appendChild(sub);

  const controls=document.createElement('div'); controls.style.cssText=card+'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;';
  const titleInp=mkInput('text','My Calendar',{placeholder:'Calendar title'});
  const modeSel=mkSelect([{v:'month',l:'Monthly calendar'},{v:'year',l:'Yearly calendar (12 months)'}],x=>x.l,x=>x.v);
  const monthSel=mkSelect(Array.from({length:12},(_,i)=>({v:i,l:new Date(2000,i,1).toLocaleString('en-US',{month:'long'})})),x=>x.l,x=>String(x.v));
  const yearInp=mkInput('number', String(new Date().getFullYear()), {min:'1900',max:'2100',step:'1'});
  const weekStartSel=mkSelect([{v:'0',l:'Sunday'},{v:'1',l:'Monday'},{v:'6',l:'Saturday'}],x=>x.l,x=>x.v);
  weekStartSel.value='1';
  const localeSel=mkSelect(LOCALES,x=>x.label,x=>x.code);
  localeSel.value='en-US';
  const accentInp=document.createElement('input'); accentInp.type='color'; accentInp.value='#6366f1'; accentInp.style.cssText='width:100%;height:44px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;padding:4px;';
  const paperSel=mkSelect([{v:'a4',l:'A4'},{v:'letter',l:'Letter'}],x=>x.l,x=>x.v);
  const orientationSel=mkSelect([{v:'portrait',l:'Portrait'},{v:'landscape',l:'Landscape'}],x=>x.l,x=>x.v);
  orientationSel.value='landscape';
  const eventsTa=document.createElement('textarea'); eventsTa.style.cssText=inputS+'min-height:110px;resize:vertical;font-family:ui-monospace,monospace;line-height:1.5;';
  eventsTa.placeholder='One per line: YYYY-MM-DD: Event name\n2026-01-01: New Year\n2026-12-25: Christmas';
  eventsTa.value='2026-01-01: New Year\n2026-12-25: Christmas';

  controls.appendChild(mkField('Calendar title', titleInp));
  controls.appendChild(mkField('Mode', modeSel));
  controls.appendChild(mkField('Month', monthSel));
  controls.appendChild(mkField('Year', yearInp));
  controls.appendChild(mkField('Week starts on', weekStartSel));
  controls.appendChild(mkField('Country / Locale (names)', localeSel));
  controls.appendChild(mkField('Accent color', accentInp));
  controls.appendChild(mkField('Paper size', paperSel));
  controls.appendChild(mkField('Orientation', orientationSel));
  const eventsField=mkField('Custom events/holidays (optional)', eventsTa); eventsField.style.gridColumn='1 / -1';
  controls.appendChild(eventsField);
  // Actions + progress
  const actionCard=document.createElement('div'); actionCard.style.cssText=card+'display:grid;gap:12px;';
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const renderBtn=document.createElement('button'); renderBtn.type='button'; renderBtn.textContent='Update Preview'; renderBtn.style.cssText=btnG;
  const pdfBtn=document.createElement('button'); pdfBtn.type='button'; pdfBtn.textContent='Download PDF'; pdfBtn.style.cssText=btnP;
  const pngBtn=document.createElement('button'); pngBtn.type='button'; pngBtn.textContent='Download PNG'; pngBtn.style.cssText=btnG;
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnG;
  actionRow.appendChild(renderBtn); actionRow.appendChild(pdfBtn); actionRow.appendChild(pngBtn); actionRow.appendChild(resetBtn);
  const progWrap=document.createElement('div'); progWrap.style.cssText='display:none;gap:8px;';
  const progTop=document.createElement('div'); progTop.style.cssText='display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel=document.createElement('span'); progLabel.textContent='Working...';
  const progPct=document.createElement('span'); progPct.textContent='0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg=document.createElement('div'); progBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar=document.createElement('div'); progBar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progWrap.appendChild(progTop); progWrap.appendChild(progBg);
  const status=document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  actionCard.appendChild(actionRow); actionCard.appendChild(progWrap); actionCard.appendChild(status);

  // Preview
  const previewCard=document.createElement('div'); previewCard.style.cssText=card+'display:grid;gap:10px;';
  const previewTitle=document.createElement('div'); previewTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; previewTitle.textContent='Calendar Preview';
  const previewScroll=document.createElement('div'); previewScroll.style.cssText='overflow-x:auto;';
  const preview=document.createElement('div'); preview.style.cssText='min-width:320px;background:#ffffff;color:#111827;padding:24px;border-radius:10px;';
  previewScroll.appendChild(preview);
  previewCard.appendChild(previewTitle); previewCard.appendChild(previewScroll);

  wrap.appendChild(head); wrap.appendChild(controls); wrap.appendChild(actionCard); wrap.appendChild(previewCard);
  container.replaceChildren(wrap);

  function showProg(p,label){ progWrap.style.display='grid'; const v=Math.max(0,Math.min(100,p)); progBar.style.width=v+'%'; progPct.textContent=Math.round(v)+'%'; if(label) progLabel.textContent=label; }
  function hideProg(){ progWrap.style.display='none'; progBar.style.width='0%'; progPct.textContent='0%'; }
  function setStatus(msg,err){ status.textContent=msg||''; status.style.color=err?'#f87171':'var(--text-muted,#9aa4b2)'; }
  function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
  function parseEvents() {
    const map = new Map();
    const lines = String(eventsTa.value || '').split(/\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const m = line.match(/^(\d{4}-\d{2}-\d{2})\s*[:\-]\s*(.+)$/);
      if (m) {
        const key = m[1];
        const val = m[2].trim();
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(val);
      }
    }
    return map;
  }

  function monthNames(locale) {
    return Array.from({length:12}, (_,i) => new Date(2000,i,1).toLocaleString(locale || 'en-US', { month: 'long' }));
  }
  function weekdayNames(locale, weekStart) {
    // weekStart: 0=Sun,1=Mon,6=Sat
    const base = [];
    for (let i=0;i<7;i++) {
      // 2023-01-01 is a Sunday
      const d = new Date(2023,0,1 + ((i - 0 + 7) % 7));
      base.push(d.toLocaleString(locale || 'en-US', { weekday: 'short' }));
    }
    // base is Sun..Sat
    const out = [];
    for (let i=0;i<7;i++) out.push(base[(weekStart + i) % 7]);
    return out;
  }

  function buildMonthGrid(year, month, weekStart) {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const daysInMonth = last.getDate();
    const startDay = (first.getDay() - weekStart + 7) % 7; // 0-based offset
    const cells = [];
    for (let i=0;i<startDay;i++) cells.push(null);
    for (let d=1; d<=daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    // ensure 6 rows for consistent look
    while (cells.length < 42) cells.push(null);
    return cells;
  }

  function esc(s){ return String(s).replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }

  function renderCalendar() {
    const mode = modeSel.value;
    const year = Math.min(2100, Math.max(1900, parseInt(yearInp.value,10) || new Date().getFullYear()));
    const month = Math.min(11, Math.max(0, parseInt(monthSel.value,10) || 0));
    const weekStart = parseInt(weekStartSel.value,10) || 0;
    const locale = localeSel.value || 'en-US';
    const accent = accentInp.value || '#6366f1';
    const calTitle = (titleInp.value || '').trim() || (mode === 'year' ? `Calendar ${year}` : `Calendar`);
    const events = parseEvents();
    const mNames = monthNames(locale);
    const wNames = weekdayNames(locale, weekStart);

    preview.textContent = '';
    const root = document.createElement('div');
    root.style.cssText = 'font-family:Arial,Helvetica,sans-serif;color:#111827;';

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:18px;flex-wrap:wrap;';
    const hLeft = document.createElement('div');
    const hTitle = document.createElement('div'); hTitle.style.cssText = `font-size:${mode==='year'?'28px':'32px'};font-weight:800;color:#111827;line-height:1.1;`; hTitle.textContent = calTitle;
    const hSub = document.createElement('div'); hSub.style.cssText = 'font-size:14px;color:#6b7280;margin-top:6px;'; hSub.textContent = mode === 'year' ? String(year) : `${mNames[month]} ${year}`;
    hLeft.appendChild(hTitle); hLeft.appendChild(hSub);
    const hRight = document.createElement('div'); hRight.style.cssText = 'font-size:12px;color:#6b7280;text-align:right;'; hRight.textContent = 'Made with ToolsMaya.com';
    header.appendChild(hLeft); header.appendChild(hRight);
    root.appendChild(header);

    if (mode === 'year') {
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(220px,1fr));gap:16px;';
      for (let m=0;m<12;m++) grid.appendChild(buildMonthBlock(year,m,weekStart,locale,accent,events,mNames,wNames,true));
      root.appendChild(grid);
    } else {
      root.appendChild(buildMonthBlock(year,month,weekStart,locale,accent,events,mNames,wNames,false));
      // event list for the month
      const monthEvents = [];
      const prefix = `${year}-${String(month+1).padStart(2,'0')}-`;
      for (const [k,vals] of events.entries()) { if (k.startsWith(prefix)) vals.forEach(v=>monthEvents.push({date:k,label:v})); }
      monthEvents.sort((a,b)=>a.date.localeCompare(b.date));
      if (monthEvents.length) {
        const evBox=document.createElement('div'); evBox.style.cssText='margin-top:18px;border-top:1px solid #e5e7eb;padding-top:12px;';
        const evT=document.createElement('div'); evT.style.cssText=`font-size:14px;font-weight:700;color:${accent};margin-bottom:8px;`; evT.textContent='Events & Holidays';
        evBox.appendChild(evT);
        const ul=document.createElement('div'); ul.style.cssText='display:grid;gap:6px;';
        monthEvents.forEach(ev=>{
          const row=document.createElement('div'); row.style.cssText='font-size:12px;color:#374151;display:flex;gap:10px;';
          const d=document.createElement('span'); d.style.cssText='font-weight:700;min-width:90px;color:#111827;'; d.textContent=ev.date;
          const l=document.createElement('span'); l.textContent=ev.label;
          row.appendChild(d); row.appendChild(l); ul.appendChild(row);
        });
        evBox.appendChild(ul); root.appendChild(evBox);
      }
    }

    const footer=document.createElement('div'); footer.style.cssText='margin-top:16px;font-size:11px;color:#9ca3af;text-align:right;'; footer.textContent='toolsmaya.com — Printable Calendar Maker';
    root.appendChild(footer);
    preview.appendChild(root);
  }
  function buildMonthBlock(year, month, weekStart, locale, accent, events, mNames, wNames, compact) {
    const box=document.createElement('div');
    box.style.cssText = compact
      ? 'border:1px solid #e5e7eb;border-radius:10px;padding:10px;break-inside:avoid;'
      : 'border:1px solid #e5e7eb;border-radius:12px;padding:14px;';

    const mTitle=document.createElement('div');
    mTitle.style.cssText = `font-size:${compact?'14px':'22px'};font-weight:800;color:${accent};margin-bottom:${compact?'8px':'12px'};text-align:${compact?'center':'left'};`;
    mTitle.textContent = compact ? mNames[month] : `${mNames[month]} ${year}`;
    box.appendChild(mTitle);

    const table=document.createElement('div');
    table.style.cssText = 'display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:'+(compact?'2px':'6px')+';';

    // weekday headers
    wNames.forEach((wn, idx) => {
      const h=document.createElement('div');
      const isWeekend = ((weekStart + idx) % 7 === 0) || ((weekStart + idx) % 7 === 6);
      h.style.cssText = `text-align:center;font-weight:700;font-size:${compact?'9px':'12px'};padding:${compact?'4px 0':'8px 0'};color:${isWeekend?accent:'#374151'};border-bottom:1px solid #e5e7eb;`;
      h.textContent = wn;
      table.appendChild(h);
    });

    const cells = buildMonthGrid(year, month, weekStart);
    const today = new Date();
    const isCurrentMonth = today.getFullYear()===year && today.getMonth()===month;
    for (const day of cells) {
      const cell=document.createElement('div');
      const base = `min-height:${compact?'28px':'88px'};padding:${compact?'4px':'8px'};border-radius:${compact?'6px':'8px'};text-align:${compact?'center':'left'};font-size:${compact?'10px':'14px'};position:relative;`;
      if (day === null) {
        cell.style.cssText = base + 'background:#fafafa;color:#d1d5db;';
        cell.textContent = '';
      } else {
        const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const dayEvents = events.get(dateKey) || [];
        const isToday = isCurrentMonth && today.getDate() === day;
        const dow = new Date(year,month,day).getDay();
        const isWeekend = dow===0 || dow===6;
        cell.style.cssText = base + `background:${isToday ? hexToRgba(accent,0.12) : (dayEvents.length ? hexToRgba(accent,0.06) : '#ffffff')};border:1px solid ${isToday ? accent : '#f1f5f9'};color:${isWeekend?'#6b7280':'#111827'};`;
        const num=document.createElement('div');
        num.style.cssText = `font-weight:${isToday?'800':'600'};font-size:${compact?'10px':'14px'};${isToday?`color:${accent};`:''}`;
        num.textContent = String(day);
        cell.appendChild(num);
        if (!compact && dayEvents.length) {
          const evWrap=document.createElement('div'); evWrap.style.cssText='margin-top:6px;display:grid;gap:3px;';
          dayEvents.slice(0,3).forEach(ev => {
            const pill=document.createElement('div'); pill.style.cssText=`font-size:10px;line-height:1.3;padding:2px 4px;border-radius:4px;background:${hexToRgba(accent,0.14)};color:#1f2937;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
            pill.textContent = ev;
            evWrap.appendChild(pill);
          });
          if (dayEvents.length > 3) {
            const more=document.createElement('div'); more.style.cssText='font-size:9px;color:#6b7280;'; more.textContent = `+${dayEvents.length-3} more`;
            evWrap.appendChild(more);
          }
          cell.appendChild(evWrap);
        } else if (compact && dayEvents.length) {
          const dot=document.createElement('div'); dot.style.cssText=`width:4px;height:4px;border-radius:999px;background:${accent};margin:2px auto 0;`;
          cell.appendChild(dot);
        }
      }
      table.appendChild(cell);
    }
    box.appendChild(table);
    return box;
  }

  function hexToRgba(hex, alpha) {
    const h = String(hex||'').replace('#','').trim();
    const full = h.length===3 ? h.split('').map(c=>c+c).join('') : h;
    const n = parseInt(full,16);
    if (Number.isNaN(n) || (full.length!==6)) return `rgba(99,102,241,${alpha})`;
    const r=(n>>16)&255, g=(n>>8)&255, b=n&255;
    return `rgba(${r},${g},${b},${alpha})`;
  }
  let html2pdfPromise = null;
  function loadHtml2Pdf() {
    if (window.html2pdf) return Promise.resolve(window.html2pdf);
    if (html2pdfPromise) return html2pdfPromise;
    html2pdfPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve(window.html2pdf);
      s.onerror = () => reject(new Error('Failed to load PDF engine. Check your connection and try again.'));
      document.head.appendChild(s);
    });
    return html2pdfPromise;
  }

  function getFilename(ext) {
    const mode = modeSel.value;
    const year = parseInt(yearInp.value,10) || new Date().getFullYear();
    const month = parseInt(monthSel.value,10) || 0;
    const m = String(month+1).padStart(2,'0');
    const base = mode === 'year' ? `calendar-${year}` : `calendar-${year}-${m}`;
    return base + '.' + ext;
  }

  async function downloadPdf() {
    try {
      pdfBtn.disabled = true; pngBtn.disabled = true; renderBtn.disabled = true;
      setStatus('', false);
      showProg(5, 'Preparing calendar...');
      renderCalendar();
      await wait(60);
      showProg(20, 'Loading PDF engine...');
      const html2pdf = await loadHtml2Pdf();
      showProg(45, 'Rendering pages...');
      await wait(60);
      const opt = {
        margin: 8,
        filename: getFilename('pdf'),
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false },
        jsPDF: { unit: 'mm', format: paperSel.value === 'letter' ? 'letter' : 'a4', orientation: orientationSel.value === 'portrait' ? 'portrait' : 'landscape' },
        pagebreak: { mode: ['css', 'legacy'] }
      };
      showProg(70, 'Creating PDF...');
      await html2pdf().set(opt).from(preview).save();
      showProg(100, 'PDF ready.');
      setStatus('PDF downloaded: ' + getFilename('pdf'));
      setTimeout(hideProg, 1200);
    } catch (e) {
      console.error(e);
      hideProg();
      setStatus((e && e.message) ? e.message : 'PDF export failed. Try again.', true);
    } finally {
      pdfBtn.disabled = false; pngBtn.disabled = false; renderBtn.disabled = false;
    }
  }

  async function downloadPng() {
    try {
      pdfBtn.disabled = true; pngBtn.disabled = true; renderBtn.disabled = true;
      setStatus('', false);
      showProg(5, 'Preparing calendar...');
      renderCalendar();
      await wait(60);
      showProg(20, 'Loading image engine...');
      const html2pdf = await loadHtml2Pdf(); // bundle includes html2canvas
      showProg(45, 'Rendering image...');
      await wait(60);
      // use html2canvas from bundle
      const h2c = window.html2canvas;
      if (!h2c) throw new Error('Image engine not available. Try PDF download.');
      const canvas = await h2c(preview, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
      showProg(85, 'Encoding PNG...');
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 0.95));
      if (!blob) throw new Error('Could not create PNG.');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = getFilename('png');
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      showProg(100, 'PNG ready.');
      setStatus('PNG downloaded: ' + getFilename('png'));
      setTimeout(hideProg, 1200);
    } catch (e) {
      console.error(e);
      hideProg();
      setStatus((e && e.message) ? e.message : 'PNG export failed. Try PDF download.', true);
    } finally {
      pdfBtn.disabled = false; pngBtn.disabled = false; renderBtn.disabled = false;
    }
  }
  function resetAll() {
    titleInp.value = 'My Calendar';
    modeSel.value = 'month';
    monthSel.value = String(new Date().getMonth());
    yearInp.value = String(new Date().getFullYear());
    weekStartSel.value = '1';
    localeSel.value = 'en-US';
    accentInp.value = '#6366f1';
    paperSel.value = 'a4';
    orientationSel.value = 'landscape';
    eventsTa.value = '2026-01-01: New Year\n2026-12-25: Christmas';
    hideProg();
    setStatus('Reset to defaults.', false);
    renderCalendar();
  }

  function syncMode() {
    const isYear = modeSel.value === 'year';
    monthSel.disabled = isYear;
    monthSel.style.opacity = isYear ? '0.6' : '1';
  }

  renderBtn.addEventListener('click', () => { renderCalendar(); setStatus('Preview updated.', false); });
  pdfBtn.addEventListener('click', downloadPdf);
  pngBtn.addEventListener('click', downloadPng);
  resetBtn.addEventListener('click', resetAll);

  [titleInp, modeSel, monthSel, yearInp, weekStartSel, localeSel, accentInp, paperSel, orientationSel, eventsTa].forEach(el => {
    el.addEventListener('change', () => { syncMode(); renderCalendar(); });
  });
  titleInp.addEventListener('input', () => { /* live title update on render button or change */ });
  eventsTa.addEventListener('input', () => { /* render on change */ });

  // sensible defaults
  monthSel.value = String(new Date().getMonth());
  yearInp.value = String(new Date().getFullYear());
  syncMode();
  renderCalendar();
}
