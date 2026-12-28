const MAX_BYTES = 2 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export function convertLineEndings(bytes, target) {
  if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > MAX_BYTES) {
    throw new Error('Choose nonempty UTF-8 text up to 2 MiB.');
  }
  if (!['LF', 'CRLF', 'CR'].includes(target)) throw new Error('Choose a supported line ending.');
  // Reject invalid UTF-8 and common binary control characters before changing any bytes.
  try { decoder.decode(bytes); } catch { throw new Error('This file is not valid UTF-8 text.'); }
  if (bytes.some(b => b < 32 && ![9, 10, 13].includes(b))) {
    throw new Error('Binary or unsupported control characters detected.');
  }
  const counts = { LF: 0, CRLF: 0, CR: 0 };
  const output = new Uint8Array(bytes.length * 2);
  let n = 0;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b !== 10 && b !== 13) { output[n++] = b; continue; }
    if (b === 13 && bytes[i + 1] === 10) { counts.CRLF++; i++; }
    else if (b === 13) counts.CR++;
    else counts.LF++;
    if (target === 'CRLF') { output[n++] = 13; output[n++] = 10; }
    else output[n++] = target === 'LF' ? 10 : 13;
  }
  return { bytes: output.slice(0, n), counts };
}

export function mount(container) {
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    }
    node.append(...children); return node;
  };
  const block = 'display:grid;gap:8px;min-width:0;';
  const row = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
  const field = 'width:100%;max-width:100%;box-sizing:border-box;';
  const root = el('div', { style: 'display:grid;gap:16px;min-width:0;width:100%;' });
  const input = el('textarea', { id:'lec-text', rows:'5', style:field, placeholder:'Paste UTF-8 text here' });
  const file = el('input', { id:'lec-file', type:'file', style:field });
  const source = el('p', { id:'lec-source', text:'Source: pasted text' });
  const target = el('select', { id:'lec-target', style:field },
    el('option',{value:'LF',text:'LF (Unix / Linux / macOS)'}),
    el('option',{value:'CRLF',text:'CRLF (Windows)'}),
    el('option',{value:'CR',text:'CR (legacy Mac)'}));
  const button = (id, text, cls='btn-ghost btn-sm') => el('button',{id,type:'button',className:cls,text});
  const run = button('lec-run','Convert','btn-primary');
  const sample = button('lec-sample','Try mixed sample');
  const clear = button('lec-clear','Clear');
  const download = button('lec-download','Download converted file');
  const copy = button('lec-copy','Copy preview');
  const status = el('p',{id:'lec-status',role:'status','aria-live':'polite',text:'Choose text or a file to begin.'});
  const stats = el('div',{id:'lec-stats',style:'display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));'});
  const items = {};
  for (const [key,label] of Object.entries({LF:'Input LF',CRLF:'Input CRLF',CR:'Input CR',size:'Output bytes'})) {
    items[key] = el('strong',{id:'lec-count-'+key.toLowerCase(),text:'—'});
    stats.append(el('div',{style:'padding:10px;border:1px solid var(--border,#46505d);border-radius:8px;min-width:0;'},el('div',{text:label}),items[key]));
  }
  const output = el('textarea',{id:'lec-output',rows:'5',readonly:'',style:field});
  const result = el('section',{id:'lec-result',style:block},el('h3',{text:'Converted output'}),stats,el('label',{for:'lec-output',text:'Text preview'}),output,el('p',{text:'Download preserves the exact selected newline bytes. Browser text fields and clipboard may normalize line breaks.'}),el('div',{style:row},download,copy));
  const inputBox = el('section',{id:'lec-inputs',style:block},el('label',{for:'lec-file',text:'UTF-8 file (up to 2 MiB)'}),file,el('label',{for:'lec-text',text:'Or paste text'}),input,el('p',{text:'Use a file for exact original newline counts. Pasted text may already have normalized line endings.'}),source,el('label',{for:'lec-target',text:'Convert to'}),target,el('div',{style:row},run,sample,clear));
  root.append(inputBox,status,result); container.append(root);
  let raw = null, name = 'converted.txt', latest = null, revision = 0, loading = false;
  function resetResult(message) {
    latest = null; output.value = ''; download.disabled = true; copy.disabled = true;
    Object.values(items).forEach(item => { item.textContent = '—'; });
    status.textContent = message;
  }
  resetResult('Choose text or a file to begin.');
  input.addEventListener('input', () => {
    revision++; loading = false; raw = null; file.value = ''; name = 'converted.txt'; source.textContent = 'Source: pasted text';
    resetResult('Ready to convert pasted text.');
  });
  file.addEventListener('change', async () => {
    const selected = file.files?.[0]; const version = ++revision;
    loading = Boolean(selected); raw = null; input.value = ''; name = 'converted.txt';
    resetResult(selected ? 'Reading local file…' : 'Choose text or a file to begin.');
    source.textContent = selected ? 'Source: '+selected.name : 'Source: pasted text';
    if (!selected) return;
    try {
      if (!selected.size || selected.size > MAX_BYTES) throw new Error('Choose nonempty UTF-8 text up to 2 MiB.');
      const bytes = new Uint8Array(await selected.arrayBuffer());
      if (version !== revision) return;
      convertLineEndings(bytes, 'LF');
      raw = bytes; name = selected.name; loading = false;
      status.textContent = 'File ready to convert.';
    } catch (e) {
      if (version !== revision) return;
      loading = false; resetResult(e.message);
    }
  });
  target.addEventListener('change', () => resetResult('Target changed. Convert again.'));
  sample.addEventListener('click', () => {
    revision++; raw = encoder.encode('A\r\nB\nC\r'); loading = false; file.value = ''; name = 'mixed-sample.txt';
    input.value = decoder.decode(raw); source.textContent = 'Source: mixed sample (exact bytes)';
    resetResult('Sample ready to convert.');
  });
  clear.addEventListener('click', () => {
    revision++; loading = false; raw = null; file.value = ''; input.value = ''; name = 'converted.txt';
    target.value = 'LF'; source.textContent = 'Source: pasted text'; resetResult('Choose text or a file to begin.');
  });
  run.addEventListener('click', () => {
    if (loading) { resetResult('Wait for the local file to finish reading.'); return; }
    try {
      latest = convertLineEndings(raw ?? encoder.encode(input.value), target.value);
      output.value = decoder.decode(latest.bytes);
      for (const k of ['LF','CRLF','CR']) items[k].textContent = String(latest.counts[k]);
      items.size.textContent = String(latest.bytes.length);
      status.textContent = 'Converted to '+target.value+'. '+Object.values(latest.counts).reduce((a,b)=>a+b,0)+' line endings.';
      download.disabled = false; copy.disabled = false;
    } catch (e) { resetResult(e.message); }
  });
  download.addEventListener('click', () => {
    if (!latest) return;
    const url = URL.createObjectURL(new Blob([latest.bytes],{type:'text/plain;charset=utf-8'}));
    const a = el('a',{href:url,download:'converted-'+name}); document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  copy.addEventListener('click', async () => {
    if (!latest) return;
    try { await navigator.clipboard.writeText(output.value); status.textContent='Preview copied.'; }
    catch { status.textContent='Clipboard unavailable. Use Download converted file instead.'; }
  });
}
