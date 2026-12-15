// Tools Maya — Christmas Wish & Message Generator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#d946ef);background:var(--accent,#d946ef);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const WISHES = {
  formal: [
    "Wishing you and your family a Merry Christmas and a prosperous New Year.",
    "May the joy and peace of Christmas be with you and your loved ones.",
    "Season's greetings and best wishes for a wonderful holiday season.",
    "May your Christmas be filled with warmth, joy, and cherished moments.",
    "Wishing you a blessed Christmas and a happy New Year ahead."
  ],
  funny: [
    "Dear Santa, I can explain... Merry Christmas!",
    "Calories don't count on Christmas. Enjoy every bite!",
    "I'm dreaming of a white Christmas... but if the white runs out, I'll drink the red.",
    "Christmas: the only time of year you can sit in front of a dead tree and eat candy from socks.",
    "May your Christmas be as awesome as you pretend to be on social media."
  ],
  religious: [
    "May the birth of Jesus bring love, peace, and joy to your heart this Christmas.",
    "Rejoice! The Savior is born. Merry Christmas and God bless you.",
    "May the light of Christ shine upon you and your family this Christmas season.",
    "Celebrating the greatest gift of all — Jesus Christ. Merry Christmas.",
    "May God's love and blessings fill your home this Christmas and always."
  ],
  casual: [
    "Merry Christmas! Hope your day is filled with love and laughter.",
    "Wishing you a cozy Christmas and a happy New Year!",
    "Ho ho hope you have the best Christmas ever!",
    "Sending you lots of love and Christmas cheer.",
    "Have a magical Christmas with your favorite people."
  ],
  poetic: [
    "Beneath the tree of lights and snow, where quiet peace and kindness grow, we wish you joy that lasts all year.",
    "Stars above and snow below, Christmas magic comes to glow. May your heart be light and bright.",
    "Silent night, bright star above, wrapping all in peace and love. Merry Christmas to you.",
    "The frost may bite, the winds may blow, but Christmas warmth will always glow.",
    "Candles lit and carols sing, welcoming the joy that Christmas brings."
  ]
};

const RELATIONSHIPS = [
  'Family', 'Friends', 'Colleagues', 'Clients', 'Partner', 'Children', 'Parents', 'Siblings'
];

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Christmas Wish & Message Generator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Generate heartfelt Christmas wishes and messages for family, friends, colleagues, and clients. Choose from formal, funny, religious, casual, or poetic tones. Copy or download messages. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  // Recipient name
  const nameSection = document.createElement('div');
  nameSection.style.cssText = cardStyle;
  const nLabel = document.createElement('div');
  nLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  nLabel.textContent = 'Recipient Name (optional)';
  nameSection.appendChild(nLabel);
  const nameInp = document.createElement('input');
  nameInp.placeholder = 'e.g. Aarav';
  nameInp.style.cssText = inputStyle;
  nameSection.appendChild(nameInp);
  root.appendChild(nameSection);

  // Relationship
  const relSection = document.createElement('div');
  relSection.style.cssText = cardStyle;
  const rLabel = document.createElement('div');
  rLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  rLabel.textContent = 'Relationship';
  relSection.appendChild(rLabel);
  const relSelect = document.createElement('select');
  relSelect.style.cssText = inputStyle;
  RELATIONSHIPS.forEach((rel) => {
    const o = document.createElement('option');
    o.value = rel;
    o.textContent = rel;
    relSelect.appendChild(o);
  });
  relSection.appendChild(relSelect);
  root.appendChild(relSection);

  // Tone
  const toneSection = document.createElement('div');
  toneSection.style.cssText = cardStyle;
  const tLabel = document.createElement('div');
  tLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  tLabel.textContent = 'Tone';
  toneSection.appendChild(tLabel);
  const toneSelect = document.createElement('select');
  toneSelect.style.cssText = inputStyle;
  Object.keys(WISHES).forEach((tone) => {
    const o = document.createElement('option');
    o.value = tone;
    o.textContent = tone.charAt(0).toUpperCase() + tone.slice(1);
    toneSelect.appendChild(o);
  });
  toneSection.appendChild(toneSelect);
  root.appendChild(toneSection);

  // Length
  const lenSection = document.createElement('div');
  lenSection.style.cssText = cardStyle;
  const lLabel = document.createElement('div');
  lLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  lLabel.textContent = 'Message Length';
  lenSection.appendChild(lLabel);
  const lenSelect = document.createElement('select');
  lenSelect.style.cssText = inputStyle;
  ['Short', 'Medium', 'Long'].forEach((len) => {
    const o = document.createElement('option');
    o.value = len;
    o.textContent = len;
    lenSelect.appendChild(o);
  });
  lenSection.appendChild(lenSelect);
  root.appendChild(lenSection);

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate Wish';
  genBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(genBtn);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#d946ef);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);
  container.appendChild(root);

  function setProgress(pct, text) {
    progressFill.style.width = pct + '%';
    progressText.textContent = text;
  }

  function escHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  const msgBox = document.createElement('div');
  msgBox.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:16px;font-size:1rem;line-height:1.6;color:var(--text);min-height:120px;';
  results.appendChild(msgBox);

  const actions = document.createElement('div');
  actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Message';
  copyBtn.style.cssText = btnOutline;
  actions.appendChild(copyBtn);
  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.textContent = 'Download .txt';
  downloadBtn.style.cssText = btnOutline;
  actions.appendChild(downloadBtn);
  const newBtn = document.createElement('button');
  newBtn.type = 'button';
  newBtn.textContent = 'Generate Another';
  newBtn.style.cssText = btnOutline;
  actions.appendChild(newBtn);
  results.appendChild(actions);

  genBtn.addEventListener('click', () => {
    setProgress(30, 'Generating...');
    const tone = toneSelect.value;
    const relationship = relSelect.value;
    const name = nameInp.value.trim();
    const length = lenSelect.value;
    const list = WISHES[tone];
    const idx = Math.floor(Math.random() * list.length);
    let msg = list[idx];
    if (name) {
      msg = (relationship ? relationship + ', ' : 'Dear ') + name + ', ' + msg;
    } else if (relationship) {
      msg = 'Dear ' + relationship + ', ' + msg;
    }
    msgBox.textContent = msg;
    setProgress(100, 'Generated');
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(msgBox.textContent).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = old; }, 1500);
    });
  });

  downloadBtn.addEventListener('click', () => {
    const blob = new Blob([msgBox.textContent + '\n'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'christmas-wish.txt';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  newBtn.addEventListener('click', () => {
    genBtn.click();
  });

  genBtn.click();
}