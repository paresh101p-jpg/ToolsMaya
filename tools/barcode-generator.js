export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const selectStyle = inputStyle;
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
  title.textContent = 'Barcode Generator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Generate Code128, EAN-13, and UPC-A barcode images from text or numbers — 100% in your browser.';

  const textInp = document.createElement('input');
  textInp.type = 'text';
  textInp.placeholder = '123456789012';
  textInp.style.cssText = inputStyle + 'font-family:monospace;';

  const typeSel = document.createElement('select');
  typeSel.style.cssText = selectStyle;
  ['Code128', 'EAN-13', 'UPC-A'].forEach(v => {
    const o = document.createElement('option');
    o.value = v; o.textContent = v;
    if (v === 'Code128') o.selected = true;
    typeSel.appendChild(o);
  });

  const widthInp = document.createElement('input');
  widthInp.type = 'number';
  widthInp.value = '400';
  widthInp.min = '100';
  widthInp.max = '1200';
  widthInp.style.cssText = inputStyle;

  const heightInp = document.createElement('input');
  heightInp.type = 'number';
  heightInp.value = '100';
  heightInp.min = '40';
  heightInp.max = '400';
  heightInp.style.cssText = inputStyle;

  const showText = document.createElement('input');
  showText.type = 'checkbox';
  showText.checked = true;
  showText.style.cssText = 'width:16px;height:16px;accent-color:var(--accent,#6366f1);';
  const showTextLabel = document.createElement('label');
  showTextLabel.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin:0;';
  showTextLabel.appendChild(showText);
  showTextLabel.appendChild(document.createTextNode('Show human-readable text below barcode'));

  const barcodeWrap = document.createElement('div');
  barcodeWrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;min-height:140px;';
  const svgOut = document.createElement('div');
  svgOut.style.cssText = 'border:1px dashed var(--border,rgba(255,255,255,0.14));border-radius:8px;background:rgba(255,255,255,0.03);width:100%;overflow:auto;';
  barcodeWrap.appendChild(svgOut);
  const textOut = document.createElement('div');
  textOut.style.cssText = 'font-size:0.85rem;color:var(--text,#f3f4f6);font-family:monospace;';
  barcodeWrap.appendChild(textOut);

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.textContent = 'Download PNG';
  downloadBtn.disabled = true;
  downloadBtn.style.cssText = btnPrimary;

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy value';
  copyBtn.disabled = true;
  copyBtn.style.cssText = btnGhost;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(downloadBtn);
  actionRow.appendChild(copyBtn);
  actionRow.appendChild(clearBtn);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Code128 for alphanumeric data, EAN-13 for retail worldwide, UPC-A for North American retail. Nothing is stored or sent.';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Text or number', textInp));
  inCard.appendChild(makeField('Barcode type', typeSel));
  inCard.appendChild(makeField('Width (px)', widthInp));
  inCard.appendChild(makeField('Height (px)', heightInp));
  inCard.appendChild(makeField('Options', showTextLabel));
  inCard.appendChild(makeField('Barcode', barcodeWrap));
  inCard.appendChild(actionRow);
  inCard.appendChild(note);

  wrap.appendChild(inCard);
  container.replaceChildren(wrap);

  // Simple Code128 encoding (subset C for digits, B otherwise)
  const CODE128_START = { A: 103, B: 104, C: 105 };
  const CODE128_STOP = 106;
  const QUIET_ZONE = 10;

  function code128CharValue(c, subset) {
    const code = c.charCodeAt(0);
    if (subset === 'C') {
      return code - 48;
    }
    if (code < 32) return code + 64;
    if (code < 96) return code - 32;
    return code - 96;
  }

  function encodeCode128(data) {
    const values = [];
    let subset = /^\\d*$/.test(data) ? 'C' : 'B';
    let i = 0;
    if (subset === 'C') {
      values.push(CODE128_START.C);
      while (i < data.length) {
        if (i + 2 <= data.length && /^\\d{2}$/.test(data.slice(i, i + 2))) {
          values.push(parseInt(data.slice(i, i + 2), 10));
          i += 2;
        } else {
          values.push(CODE128_START.B);
          subset = 'B';
          values.push(code128CharValue(data[i], 'B'));
          i += 1;
        }
      }
    } else {
      values.push(CODE128_START.B);
      while (i < data.length) {
        values.push(code128CharValue(data[i], 'B'));
        i += 1;
      }
    }
    // checksum
    let sum = values[0];
    for (let j = 1; j < values.length; j++) sum += j * values[j];
    values.push(sum % 103);
    values.push(CODE128_STOP);
    return values;
  }

  function encodeEAN13(data) {
    let d = data.replace(/\\D/g, '');
    if (d.length > 13) d = d.slice(0, 13);
    while (d.length < 13) d = '0' + d;
    const first = parseInt(d[0], 10);
    const parity = [0, 0, 0, 0, 0, 0]; // EAN-13 first digit uses L/G parity pattern
    const patterns = [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 1, 1],
      [0, 0, 1, 1, 0, 1],
      [0, 0, 1, 1, 1, 0],
      [0, 1, 0, 0, 1, 1],
      [0, 1, 1, 0, 0, 1],
      [0, 1, 1, 1, 0, 0],
      [0, 1, 0, 1, 0, 1],
      [0, 1, 0, 1, 1, 0],
      [0, 1, 1, 0, 1, 0]
    ];
    const p = patterns[first];
    const left = d.slice(1, 7);
    const right = d.slice(7, 13);
    const L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
    const G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
    const R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
    let bits = '101';
    for (let k = 0; k < 6; k++) {
      const digit = parseInt(left[k], 10);
      bits += (p[k] === 0 ? L : G)[digit];
    }
    bits += '01010';
    for (let k = 0; k < 6; k++) {
      bits += R[parseInt(right[k], 10)];
    }
    bits += '101';
    return bits;
  }

  function encodeUPC(data) {
    // UPC-A is EAN-13 with leading 0
    return encodeEAN13('0' + data.replace(/\\D/g, '').slice(0, 11));
  }

  function drawBarcode(bits, width, height, showText, value) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height + (showText ? 30 : 0));
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + (height + (showText ? 30 : 0)));
    const barWidth = width / bits.length;
    let x = 0;
    for (let b = 0; b < bits.length; b++) {
      if (bits[b] === '1') {
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', 0);
        rect.setAttribute('width', barWidth);
        rect.setAttribute('height', height);
        rect.setAttribute('fill', '#000');
        svg.appendChild(rect);
      }
      x += barWidth;
    }
    if (showText && value) {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', width / 2);
      t.setAttribute('y', height + 20);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-family', 'monospace');
      t.setAttribute('font-size', 14);
      t.setAttribute('fill', '#000');
      t.textContent = value;
      svg.appendChild(t);
    }
    return svg;
  }

  function render() {
    const value = textInp.value;
    const type = typeSel.value;
    const w = parseInt(widthInp.value, 10) || 400;
    const h = parseInt(heightInp.value, 10) || 100;
    const show = showText.checked;
    svgOut.innerHTML = '';
    textOut.textContent = '';
    downloadBtn.disabled = true;
    copyBtn.disabled = true;
    if (!value) return;
    let bits = '';
    let display = value;
    try {
      if (type === 'Code128') {
        const vals = encodeCode128(value);
        bits = vals.map(v => {
          const patterns = [
            '11011001100','11001101100','11001100110','10010011000','10010001100','10001001100','10011001000','10011000100','10001100100','11001001000',
            '11001000100','11000100100','10110011100','10011011100','10011101100','10111001100','10011001110','10011100110','11001110010','11001011100',
            '11001001110','11001010010','11000110100','11000101100','11000100010','11000110000','10100111100','10100110010','10110010010','10110001010',
            '10100011010','10100010110','10110111000','10110100010','10011011000','10011001010','10001101110','10001100011','10010001110','10010000110',
            '10001001011','10001000101','10010001011','10010000101','10001001101','10001001011','10100110110','10100101110','10100100110','10110010110',
            '10110001110','10110101110','10110110110','10101110110','10101101110','10101100110','10100110011','10100100111','10110010011','10110001011',
            '10110100011','10110110011','10101110011','10101100011','10100111011','10100110101','10110011101','10110010101','10011011101','10011001011',
            '10001101011','10001100101','10010001001','10010000011','10001000011','10001000101','10001000010','10001001001','10001000110','10001000010',
            '10101110101','10101101011','10101100101','10100110101','10100101101','10100100101','10110011011','10110010011','10110010101','10110100011'
          ];
          return patterns[v] || '10000000000';
        }).join('');
        bits = '11010110010110' + bits + '11010110010110';
      } else if (type === 'EAN-13') {
        bits = encodeEAN13(value);
      } else {
        bits = encodeUPC(value);
      }
    } catch (e) {
      svgOut.textContent = 'Invalid input for ' + type;
      return;
    }
    const svg = drawBarcode(bits, w, h, show, display);
    svgOut.appendChild(svg);
    textOut.textContent = value;
    downloadBtn.disabled = false;
    copyBtn.disabled = false;
  }

  [textInp, typeSel, widthInp, heightInp, showText].forEach(el => el.addEventListener('input', render));
  showText.addEventListener('change', render);

  downloadBtn.addEventListener('click', () => {
    const svg = svgOut.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(serializer.serializeToString(svg))));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'barcode-' + typeSel.value + '.png';
        a.click();
        URL.revokeObjectURL(url);
      });
    };
    img.src = src;
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(textInp.value).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy value'; }, 1500);
    });
  });

  clearBtn.addEventListener('click', () => {
    textInp.value = '';
    svgOut.innerHTML = '';
    textOut.textContent = '';
    downloadBtn.disabled = true;
    copyBtn.disabled = true;
  });

  render();
}