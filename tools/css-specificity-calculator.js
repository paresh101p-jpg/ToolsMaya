export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1080px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input='width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const area='width:100%;box-sizing:border-box;padding:10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;line-height:1.6;min-height:150px;resize:vertical;';
  const btn='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const hint='font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag,css,text){const e=document.createElement(tag);if(css)e.style.cssText=css;if(text!==undefined)e.textContent=text;return e;}
  function field(text,control){const d=el('div');d.appendChild(el('label',label,text));d.appendChild(control);return d;}
  function sel(opts,val){const s=el('select',input);opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;if(String(v)===String(val))o.selected=true;s.appendChild(o);});return s;}

  function findCalls(s,name){
    const marker=':'+name+'(';const out=[];let i=0;
    while((i=s.indexOf(marker,i))>=0){
      let depth=1,j=i+marker.length;
      while(j<s.length&&depth>0){if(s[j]==='(')depth++;else if(s[j]===')')depth--;j++;}
      if(depth===0)out.push({start:i,end:j,inner:s.slice(i+marker.length,j-1)});
      i=j;
    }
    return out;
  }
  function splitArgs(inner){
    const parts=[];let depth=0,br=0,start=0;
    for(let i=0;i<inner.length;i++){
      const ch=inner[i];
      if(ch==='(')depth++;else if(ch===')')depth--;
      else if(ch==='[')br++;else if(ch===']')br--;
      else if(ch===','&&depth===0&&br===0){parts.push(inner.slice(start,i).trim());start=i+1;}
    }
    parts.push(inner.slice(start).trim());
    return parts.filter(Boolean);
  }
  function rank(x){return x.a*10000+x.b*100+x.c;}

  function specificity(raw,inline){
    if(inline)return {a:1,b:0,c:0,score:1000000,parts:['inline style (1,0,0,0)']};
    let s=String(raw||'').trim().replace(/\/\*[\s\S]*?\*\//g,'');
    for(let pass=0;pass<4;pass++){
      for(const call of findCalls(s,'where').reverse())s=s.slice(0,call.start)+' '+s.slice(call.end);
      let changed=false;
      for(const fn of ['not','is','has']){
        for(const call of findCalls(s,fn).reverse()){
          const args=splitArgs(call.inner);
          if(!args.length)continue;
          let best=args[0],bestRank=-1;
          for(const arg of args){const r=rank(specificity(arg,false));if(r>bestRank){bestRank=r;best=arg;}}
          s=s.slice(0,call.start)+best+s.slice(call.end);changed=true;
        }
      }
      if(!changed)break;
    }
    const a=(s.match(/#[\w-]+/g)||[]).length;
    const bClasses=(s.match(/\.[\w-]+/g)||[]).length;
    const bAttrs=(s.match(/\[[^\]]*\]/g)||[]).length;
    let bPseudo=0;
    const re=/:([a-zA-Z][\w-]*)/g;let m;
    while((m=re.exec(s))){if(m.index>0&&s[m.index-1]===':')continue;bPseudo++;}
    const cPseudo=(s.match(/::[a-zA-Z][\w-]*/g)||[]).length;
    let clean=s.replace(/#[\w-]+/g,'').replace(/\.[\w-]+/g,'').replace(/\[[^\]]*\]/g,'').replace(/::?[a-zA-Z][\w-]*/g,'').replace(/[*>+~]/g,'');
    const types=(clean.match(/[a-zA-Z][\w-]*/g)||[]).length;
    const c=cPseudo+types;
    const b=bClasses+bAttrs+bPseudo;
    const parts=[];
    if(a)parts.push(`${a} ID${a>1?'s':''}`);
    if(bClasses)parts.push(`${bClasses} class${bClasses>1?'es':''}`);
    if(bAttrs)parts.push(`${bAttrs} attribute${bAttrs>1?'s':''}`);
    if(bPseudo)parts.push(`${bPseudo} pseudo-class${bPseudo>1?'es':''}`);
    if(types)parts.push(`${types} type selector${types>1?'s':''}`);
    if(cPseudo)parts.push(`${cPseudo} pseudo-element${cPseudo>1?'s':''}`);
    return {a,b,c,score:a*10000+b*100+c,parts:parts.length?parts:['no specificity (universal selector)']};
  }

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','CSS Specificity Calculator & Comparator'));
  header.appendChild(el('p',hint,'Paste CSS selectors one per line to see their (a, b, c) specificity, sort them from highest to lowest, and find out which rule wins a conflict. Handles IDs, classes, attributes, pseudo-classes, pseudo-elements, and :not(), :is(), :has(), and :where(). Nothing is uploaded.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const selectors=el('textarea',area);
  selectors.value='div.card\navatar-card\n#appHeader\nul li a:hover\n.card::before\n:is(section, #main) .title\n:where(.reset) button';
  const inline=sel([[0,'No — all are regular selectors'],[1,'Yes — first line is an inline style']],0);
  inputCard.appendChild(field('Selectors (one per line)',selectors));
  inputCard.appendChild(field('Inline style',inline));
  inputCard.appendChild(el('p',hint,'Specificity is (a = IDs, b = classes/attributes/pseudo-classes, c = elements/pseudo-elements). :where() adds zero, while :not(), :is(), and :has() take the highest specificity of their arguments.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Calculate Specificity');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#38bdf8,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(56,189,248,0.18),rgba(34,197,94,0.12));border:1px solid rgba(56,189,248,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';word-break:break-all;','—');b.appendChild(v);return {box:b,v};}
  const winStat=stat('Highest specificity','#f3f4f6','1.1rem');
  const scoreStat=stat('(a, b, c) score','#7dd3fc','1.7rem');
  const countStat=stat('Selectors checked','#86efac','1.7rem');
  hero.appendChild(winStat.box);hero.appendChild(scoreStat.box);hero.appendChild(countStat.box);

  const compare=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);font-size:0.9rem;color:var(--text,#f3f4f6);line-height:1.6;','');

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:680px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Selector','left'],['a','right'],['b','right'],['c','right'],['Score','right'],['Breakdown','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Cascade Tips'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Specificity Table');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Estimates follow the standard CSS cascade rules. Browser support for newer pseudo-classes varies, and source order plus !important still affect the final result. Everything runs locally in your browser.');
  resultCard.appendChild(hero);resultCard.appendChild(compare);resultCard.appendChild(tableWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  let last=null;
  function render(r){
    last=r;
    if(!r.rows.length){
      winStat.v.textContent='—';scoreStat.v.textContent='—';countStat.v.textContent='0';
      compare.textContent='Enter at least one selector above to see its specificity.';
      tbody.replaceChildren();tips.replaceChildren();return;
    }
    const top=r.rows[0];
    winStat.v.textContent=top.raw;
    scoreStat.v.textContent=`(${top.spec.a}, ${top.spec.b}, ${top.spec.c})`;
    countStat.v.textContent=String(r.rows.length);
    if(r.rows.length>=2){
      const a=r.rows[0],b=r.rows[1];
      compare.textContent=a.spec.score===b.spec.score
        ?`Tie: "${a.raw}" and "${b.raw}" have the same specificity (${a.spec.score} = ${b.spec.score}). Source order decides which rule wins — the later one in your stylesheet applies.`
        :`"${a.raw}" (${a.spec.score}) beats "${b.raw}" (${b.spec.score}) because it has a higher specificity. The first column that differs decides the winner: IDs, then classes/attributes/pseudo-classes, then elements.`;
    }else compare.textContent='Add a second selector to compare which rule wins when both target the same element.';
    tbody.replaceChildren();
    r.rows.forEach((row,i)=>{
      const tr=document.createElement('tr');
      if(i===0)tr.style.background='rgba(34,197,94,0.08)';
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-family:ui-monospace,monospace;',row.raw));
      [row.spec.a,row.spec.b,row.spec.c,row.spec.score].forEach(v=>tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#7dd3fc;font-weight:700;',String(v))));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',row.spec.parts.join(' + ')));
      tbody.appendChild(tr);
    });
    tips.replaceChildren();
    [
      'An inline style beats every selector; a single ID beats any number of classes or elements.',
      ':where() and the universal selector * add zero specificity, which makes them useful for resets.',
      ':not(), :is(), and :has() take the specificity of their most specific argument, not the wrapper itself.',
      'A same-specificity tie is resolved by source order: the rule that appears last wins.',
      '!important overrides normal declarations regardless of specificity — use it sparingly.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='15%';progTxt.textContent='15%';
    const lines=String(selectors.value||'').split('\n').map(x=>x.trim()).filter(Boolean);
    progFill.style.width='55%';progTxt.textContent='55%';await new Promise(r=>setTimeout(r,0));
    const rows=lines.map((line,i)=>({raw:line,spec:specificity(line,inline.value==='1'&&i===0)}));
    rows.sort((x,y)=>y.spec.score-x.spec.score||x.raw.localeCompare(y.raw));
    progFill.style.width='100%';progTxt.textContent='100%';
    render({rows});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{selectors.value='div.card\navatar-card\n#appHeader\nul li a:hover\n.card::before\n:is(section, #main) .title\n:where(.reset) button';inline.value='0';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['CSS Specificity','','Selector | a | b | c | Score','-------------------------------------'];
    last.rows.forEach(r=>lines.push(`${r.raw} | ${r.spec.a} | ${r.spec.b} | ${r.spec.c} | ${r.spec.score}`));
    lines.push('','Highest specificity wins; ties are resolved by source order.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Specificity Table';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Specificity Table';},1200);}
  });

  calculate().catch(()=>{});
}
