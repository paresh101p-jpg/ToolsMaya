export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1060px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input='width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const btn='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const hint='font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag,css,text){const e=document.createElement(tag);if(css)e.style.cssText=css;if(text!==undefined)e.textContent=text;return e;}
  function field(text,control){const d=el('div');d.appendChild(el('label',label,text));d.appendChild(control);return d;}
  function inp(type,val,attrs={}){const i=el('input',input);i.type=type;i.value=String(val);Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v)));return i;}
  function sel(opts,val){const s=el('select',input);opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;if(String(v)===String(val))o.selected=true;s.appendChild(o);});return s;}
  function grid(cols='repeat(auto-fit,minmax(200px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}

  const ONES=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const TENS=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const DIGITS=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];

  const CURRENCY={
    none:{name:'No currency',major:'',minor:''},
    inr:{name:'Indian Rupee (₹)',major:'Rupees',minor:'Paise'},
    usd:{name:'US Dollar ($)',major:'US Dollars',minor:'Cents'},
    eur:{name:'Euro (€)',major:'Euros',minor:'Cents'},
    gbp:{name:'British Pound (£)',major:'Pounds',minor:'Pence'},
    aed:{name:'UAE Dirham',major:'UAE Dirhams',minor:'Fils'},
    sar:{name:'Saudi Riyal',major:'Saudi Riyals',minor:'Halalas'},
    aud:{name:'Australian Dollar',major:'Australian Dollars',minor:'Cents'},
    cad:{name:'Canadian Dollar',major:'Canadian Dollars',minor:'Cents'}
  };
  const SCALES={
    indian:[[1e11,'Kharab',2],[1e9,'Arab',2],[1e7,'Crore',2],[1e5,'Lakh',2],[1e3,'Thousand',2]],
    international:[[1e15,'Quadrillion',3],[1e12,'Trillion',3],[1e9,'Billion',3],[1e6,'Million',3],[1e3,'Thousand',3]]
  };
  const SCALE_VALUE={thousand:1e3,lakh:1e5,crore:1e7,arab:1e9,kharab:1e11,million:1e6,billion:1e9,trillion:1e12,quadrillion:1e15,hundred:100};

  function under1000(n){
    let out='';
    const h=Math.floor(n/100);
    if(h){out+=ONES[h]+' Hundred';const rem=n%100;if(rem)out+=' ';}
    const rem=n%100;
    if(rem>=20){out+=TENS[Math.floor(rem/10)];const u=rem%10;if(u)out+='-'+ONES[u];}
    else if(rem>0)out+=ONES[rem];
    return out;
  }
  function intToWords(num,system,noAnd){
    const n=Math.floor(num);
    if(n===0)return 'Zero';
    const parts=[];
    for(const [div,name] of SCALES[system]){
      const size=SCALES[system].find(x=>x[0]===div)[2];
      const chunk=Math.floor(n/div)%Math.pow(10,size);
      if(chunk>0)parts.push(under1000(chunk)+(name?' '+name:''));
    }
    const ones=Math.floor(n)%1000;
    if(ones>0)parts.push(under1000(ones));
    if(!parts.length)return 'Zero';
    let out=parts.join(', ');
    const last=out.lastIndexOf(', ');
    if(last>=0&&!noAnd){const tail=out.slice(last+2);out=out.slice(0,last)+' and '+tail.toLowerCase();}
    return out;
  }
  function applyCase(s,mode){
    if(mode==='upper')return s.toUpperCase();
    if(mode==='lower')return s.toLowerCase();
    return s.replace(/\b[a-z]/g,c=>c.toUpperCase());
  }
  function groupingString(intStr,system){
    const s=intStr.replace(/^0+(?=\d)/,'');
    if(s.length<=3)return s;
    const sizes=system==='indian'?[3,2,2,2,2]:[3,3,3,3,3];
    const out=[];let i=s.length,idx=0;
    while(i>0){const size=sizes[Math.min(idx,sizes.length-1)];const start=Math.max(0,i-size);out.unshift(s.slice(start,i));i=start;idx++;}
    return out.join(',');
  }
  function wordsToNumber(text){
    let s=String(text||'').toLowerCase().replace(/[-–]/g,' ').replace(/,/g,' ').replace(/\s+/g,' ').trim();
    const ignore=['rupees','rupee','us dollars','euros','euro','pounds','pound','dirhams','riyals','dollars','only','paise','cents','pence','fils','halalas','and'];
    for(const w of ignore){
      s=s.split(' '+w+' ').join(' ');
      if(s.startsWith(w+' ')) s=s.slice(w.length+1);
      if(s.endsWith(' '+w)) s=s.slice(0,-(w.length+1));
    }
    s=s.trim();
    let neg=false;
    if(s.startsWith('minus ')){neg=true;s=s.slice(6).trim();}
    let total=0,current=0,decimal='',fraction=0;
    const tokens=s.split(' ').filter(Boolean);
    for(let i=0;i<tokens.length;i++){
      const t=tokens[i];
      if(t==='point'){
        for(let j=i+1;j<tokens.length;j++){
          const idx=ONES.findIndex(x=>x.toLowerCase()===tokens[j]);
          if(idx>=0&&idx<=9) decimal+=String(idx);
        }
        break;
      }
      const slash=t.match(/^(\d+)\/100$/);
      if(slash){fraction=Number(slash[1]);continue;}
      if(t==='hundred'){if(current===0)current=1;current*=100;continue;}
      const sv=SCALE_VALUE[t];
      if(sv){
        if(current===0)current=1;
        total+=current*sv;current=0;continue;
      }
      const one=ONES.findIndex(x=>x.toLowerCase()===t);
      if(one>=0){current+=one;continue;}
      const ten=Math.round(t==='twenty'?20:t==='thirty'?30:t==='forty'?40:t==='fifty'?50:t==='sixty'?60:t==='seventy'?70:t==='eighty'?80:t==='ninety'?90:NaN);
      if(!Number.isNaN(ten))current+=ten;
    }
    let n=total+current;
    if(decimal) n+=Number('0.'+decimal);
    if(fraction) n+=fraction/100;
    if(neg)n=-n;
    return n;
  }

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Number to Words & Currency Amount Converter'));
  header.appendChild(el('p',hint,'Write any number as English words for cheques, invoices, and legal documents. Choose Indian lakh/crore or international million/billion grouping, add currency words, and convert words back to numbers. Everything runs locally in your browser.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const mode=sel([['toWords','Number → Words'],['toNumber','Words → Number']],'toWords');
  const value=inp('text','1234567.45',{placeholder:'1234567.45 or One Million Two Hundred...'});
  const system=sel([['indian','Indian (lakh, crore)'],['international','International (million, billion)']],'indian');
  const currency=sel(Object.entries(CURRENCY).map(([k,v])=>[k,v.name]),'inr');
  const cheque=sel([[1,'Yes — cheque format'],[0,'No — plain words']],1);
  const letterCase=sel([['title','Title Case'],['upper','UPPERCASE'],['lower','lowercase']],'title');

  const g=grid();
  g.appendChild(field('Direction',mode));
  g.appendChild(field('Value',value));
  g.appendChild(field('Numbering system',system));
  g.appendChild(field('Currency',currency));
  g.appendChild(field('Cheque format',cheque));
  g.appendChild(field('Letter case',letterCase));
  inputCard.appendChild(g);
  inputCard.appendChild(el('p',hint,'Supports up to 15 integer digits and two decimal places for currency amounts. Extra decimal places are ignored in cheque format. Words-to-number understands both Indian and international scale names.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Convert Now');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:20px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;gap:8px;');
  hero.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);','CONVERTED RESULT'));
  const resultText=el('div','font-size:1.45rem;font-weight:800;line-height:1.4;color:#86efac;word-break:break-word;','—');
  hero.appendChild(resultText);
  const detailWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:520px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Detail','left'],['Value','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);detailWrap.appendChild(table);
  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Good to Know'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Result');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Conversion is provided for convenience. Always check the final wording against your bank, legal, or accounting requirements before signing. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(detailWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  let last=null;
  function render(r){
    last=r;
    resultText.textContent=r.output;
    tbody.replaceChildren();
    r.details.forEach(d=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);font-weight:600;',d[0]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);',d[1]));
      tbody.appendChild(tr);
    });
    tips.replaceChildren();
    r.tips.forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='16%';progTxt.textContent='16%';
    const cur=CURRENCY[currency.value];
    const casing=letterCase.value;
    progFill.style.width='50%';progTxt.textContent='50%';await new Promise(r=>setTimeout(r,0));
    let output='',details=[],tips=[];
    if(mode.value==='toWords'){
      const raw=String(value.value||'').trim().replace(/,/g,'');
      if(!/^-?\d+(\.\d+)?$/.test(raw)){
        output='Enter a valid number (for example 1234567.45).';
        details=[['Input',raw||'(empty)'],['Status','Invalid number']];
        tips=['Use digits only, with an optional minus sign and decimal point.','Commas are removed automatically.'];
      }else{
        const neg=raw.startsWith('-');
        const clean=raw.replace('-','');
        const [intStr,fracRaw='']=clean.split('.');
        const intNum=Math.min(999999999999999,Number(intStr));
        const frac=(fracRaw+'00').slice(0,2);
        const words=intToWords(intNum,system.value,cheque.value==='1');
        const fracNum=Number(frac);
        let main=words;
        if(cur.major)main=cur.major+' '+words;
        if(neg)main='Minus '+main;
        if(cheque.value==='1'){
          main+=' and '+String(fracNum).padStart(2,'0')+'/100';
          if(cur.major)main+=' Only';
          else main+=' only';
        }else if(fracNum>0){
          if(cur.minor)main+=' and '+intToWords(fracNum,system.value)+' '+cur.minor;
          else main+=' Point '+frac.split('').map(d=>DIGITS[Number(d)]).join(' ');
        }
        output=applyCase(main,casing);
        details=[
          ['Input number',raw],
          ['Grouped digits',groupingString(String(intNum),system.value)+(fracNum?' . '+frac:'')],
          ['Numbering system',system.value==='indian'?'Indian (lakh / crore)':'International (million / billion)'],
          ['Currency',cur.name],
          ['Integer words',applyCase(words,casing)],
          ['Fraction',frac?'0.'+frac:'0.00'],
          ['Cheque format',cheque.value==='1'?'Yes':'No']
        ];
        tips=[
          system.value==='indian'?'Indian grouping writes 12,34,567 as Twelve Lakh Thirty-Four Thousand Five Hundred Sixty-Seven.':'International grouping writes 1,234,567 as One Million Two Hundred Thirty-Four Thousand Five Hundred Sixty-Seven.',
          'Cheque format adds the /100 fraction and the word Only, which banks commonly expect.',
          cur.major?`Currency words used: ${cur.major} and ${cur.minor}.`:'No currency words are added in this mode.',
          'For legal documents, spell out the amount exactly as your bank requires.',
          'Words-to-number mode is available from the Direction dropdown above.'
        ];
      }
    }else{
      const decoded=wordsToNumber(String(value.value||''));
      if(!Number.isFinite(decoded)){
        output='Could not read those words. Try something like "One Hundred Twenty-Three and 45/100".';
        details=[['Input',String(value.value||'')],['Status','Unrecognised words']];
        tips=['Use English number words such as One, Twenty-Three, Hundred, Thousand, Lakh, or Million.','You can include Rupees, Paise, Only, and /100 — they are ignored.'];
      }else{
        const s=String(Math.abs(decoded));
        const intPart=Math.floor(Math.abs(decoded));
        const fracPart=Math.round((Math.abs(decoded)-intPart)*100);
        output=applyCase((decoded<0?'−':'')+intPart.toLocaleString('en-US')+(fracPart?'.'+String(fracPart).padStart(2,'0'):''),casing);
        details=[
          ['Input words',String(value.value||'')],
          ['Decoded number',String(decoded)],
          ['Integer words',intToWords(intPart,system.value)],
          ['Recognised scales','Thousand, Lakh, Crore, Million, Billion, Trillion, Hundred'],
          ['Currency words','Ignored during decoding']
        ];
        tips=[
          'Both Indian and international scale words are understood.',
          'The word and is ignored, so cheque wording converts cleanly.',
          'Point Four Five is read as 0.45.',
          'Switch back to Number to Words to verify your result.'
        ];
      }
    }
    progFill.style.width='100%';progTxt.textContent='100%';
    render({output,details,tips});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{mode.value='toWords';value.value='1234567.45';system.value='indian';currency.value='inr';cheque.value='1';letterCase.value='title';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    try{await navigator.clipboard.writeText(last.output);copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Result';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Result';},1200);}
  });

  calculate().catch(()=>{});
}
