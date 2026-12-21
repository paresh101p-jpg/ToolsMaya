export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1080px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  function grid(cols='repeat(auto-fit,minmax(210px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}

  const CUP_F={cup:1,tbsp:1/16,tsp:1/48,ml:1/240,l:4.22675};
  const GRAM_F={g:1,oz:28.3495,lb:453.592};
  const UNIT_LABEL={cup:'cups',tbsp:'tbsp',tsp:'tsp',ml:'ml',l:'L',g:'g',oz:'oz',lb:'lb',each:'large eggs / pieces'};

  const ING={
    egg:{name:'Egg',base:'each',swaps:[
      {name:'Flax egg',per:1,unit:'each',tag:'Vegan',note:'Mix 1 tbsp ground flax with 3 tbsp water; rest 5 min. Best for cookies, cakes, pancakes.'},
      {name:'Chia egg',per:1,unit:'each',tag:'Vegan',note:'1 tbsp chia + 3 tbsp water; rest 10 min. Adds a slightly denser crumb.'},
      {name:'Unsweetened applesauce',per:0.25,unit:'cup',tag:'Egg-free',note:'Reduce other liquid by about 1 tbsp. Good in cakes and muffins, not for custards.'},
      {name:'Mashed banana',per:0.5,unit:'cup',tag:'Vegan',note:'Adds banana flavour and moisture. Best in quick breads and pancakes.'},
      {name:'Aquafaba',per:0.25,unit:'cup',tag:'Vegan',note:'Chickpea liquid whips well. Use for meringues and light cakes.'}
    ]},
    butter:{name:'Butter',base:'cup',gramsPerCup:227,swaps:[
      {name:'Neutral oil',per:0.75,unit:'cup',tag:'Dairy-free',note:'Use 3/4 the amount of butter. Best for cookies and savoury baking.'},
      {name:'Unsweetened applesauce',per:1,unit:'cup',tag:'Lower fat',note:'Cakes stay moist but less crisp. Do not use for pastry or creaming.'},
      {name:'Mashed avocado',per:1,unit:'cup',tag:'Dairy-free',note:'Works in brownies and chocolate cakes; flavour is mild when baked.'},
      {name:'Nut butter',per:1,unit:'cup',tag:'Dairy-free',note:'Adds nut flavour and binds well. Check that it is unsalted and sugar-free.'}
    ]},
    milk:{name:'Milk',base:'cup',gramsPerCup:240,swaps:[
      {name:'Oat milk',per:1,unit:'cup',tag:'Plant-based',note:'Closest for coffee and baking. Use barista style for frothing.'},
      {name:'Almond milk',per:1,unit:'cup',tag:'Plant-based',note:'Light texture and mild flavour. Good in cakes and pancakes.'},
      {name:'Soy milk',per:1,unit:'cup',tag:'Plant-based',note:'Higher protein browns faster; watch the oven in the last minutes.'},
      {name:'Evaporated milk + water',per:1,unit:'cup',tag:'Pantry swap',note:'Mix equal parts evaporated milk and water for a richer, shelf-stable substitute.'}
    ]},
    cream:{name:'Heavy / whipping cream',base:'cup',gramsPerCup:238,swaps:[
      {name:'Half-and-half + butter',per:1,unit:'cup',tag:'Pantry swap',note:'For each cup, use 3/4 cup half-and-half plus 2 tbsp melted butter. Will not whip stiff.'},
      {name:'Evaporated milk',per:1,unit:'cup',tag:'Pantry swap',note:'Works in sauces and soups. Chill well before whipping.'},
      {name:'Greek yogurt + milk',per:1,unit:'cup',tag:'Lighter',note:'Use 3/4 cup yogurt plus 1/4 cup milk. Add to soups off the heat to avoid curdling.'},
      {name:'Coconut cream',per:1,unit:'cup',tag:'Dairy-free',note:'Use the thick part of a chilled can. Adds a light coconut flavour.'}
    ]},
    flour:{name:'All-purpose flour',base:'cup',gramsPerCup:120,swaps:[
      {name:'1:1 gluten-free blend',per:1,unit:'cup',tag:'Gluten-free',note:'Choose a blend with xanthan gum. Let batter rest 15–20 minutes.'},
      {name:'Whole wheat flour',per:1,unit:'cup',tag:'Higher fibre',note:'Result is denser. Use 1/2 whole wheat + 1/2 all-purpose for a gentler change.'},
      {name:'Oat flour',per:1,unit:'cup',tag:'Gluten-free*',note:'Use certified gluten-free oats. Cakes will be more tender and crumbly.'},
      {name:'Almond flour',per:1,unit:'cup',tag:'Low-carb',note:'Adds moisture and nut flavour. Often needs an extra egg for structure.'},
      {name:'Coconut flour',per:0.25,unit:'cup',tag:'Low-carb',note:'Very absorbent: use 1/4 cup per cup of wheat flour and add extra liquid and eggs.'}
    ]},
    sugar:{name:'Granulated sugar',base:'cup',gramsPerCup:200,swaps:[
      {name:'Honey',per:0.75,unit:'cup',tag:'Natural',note:'Reduce other liquid by 1/4 cup and lower oven temperature by 25°F / 14°C.'},
      {name:'Maple syrup',per:0.75,unit:'cup',tag:'Natural',note:'Reduce other liquid by 1/4 cup. Adds a distinct maple flavour.'},
      {name:'Coconut sugar',per:1,unit:'cup',tag:'Less refined',note:'1:1 by volume. browns faster; watch the last few minutes.'},
      {name:'Brown sugar',per:1,unit:'cup',tag:'Pantry swap',note:'1:1 by volume. Adds molasses flavour and extra moisture.'}
    ]},
    buttermilk:{name:'Buttermilk',base:'cup',gramsPerCup:245,swaps:[
      {name:'Milk + lemon juice',per:1,unit:'cup',tag:'Pantry swap',note:'For each cup, use 1 tbsp lemon juice plus milk to make 1 cup; rest 5 min.'},
      {name:'Milk + white vinegar',per:1,unit:'cup',tag:'Pantry swap',note:'For each cup, use 1 tbsp vinegar plus milk to make 1 cup; rest 5 min.'},
      {name:'Plain yogurt + milk',per:1,unit:'cup',tag:'Pantry swap',note:'For each cup, use 3/4 cup yogurt plus 1/4 cup milk.'},
      {name:'Kefir',per:1,unit:'cup',tag:'Cultured',note:'1:1. Similar tang and acidity; good in pancakes and biscuits.'}
    ]},
    oil:{name:'Cooking oil',base:'cup',gramsPerCup:218,swaps:[
      {name:'Melted butter',per:1,unit:'cup',tag:'Dairy',note:'1:1. Adds flavour and browning; not dairy-free.'},
      {name:'Applesauce',per:1,unit:'cup',tag:'Lower fat',note:'Best in cakes and muffins. Does not work for frying or searing.'},
      {name:'Avocado oil',per:1,unit:'cup',tag:'High heat',note:'1:1. Neutral flavour with a high smoke point.'},
      {name:'Nut oil',per:1,unit:'cup',tag:'Flavourful',note:'1:1. Toasted sesame or peanut oil changes the flavour noticeably.'}
    ]},
    stock:{name:'Stock / broth',base:'cup',gramsPerCup:240,swaps:[
      {name:'Water + bouillon',per:1,unit:'cup',tag:'Pantry swap',note:'Dissolve stock cube or paste in hot water; check salt before adding more.'},
      {name:'Vegetable broth',per:1,unit:'cup',tag:'Vegetarian',note:'1:1. Lighter than chicken stock; add a little oil for body.'},
      {name:'Wine + water',per:1,unit:'cup',tag:'Flavour swap',note:'For each cup, use 1/2 cup wine plus 1/2 cup water. Adds acidity.'},
      {name:'Bean cooking liquid',per:1,unit:'cup',tag:'Zero waste',note:'1:1 from unsalted beans. Adds body and a mild savoury flavour.'}
    ]},
    yogurt:{name:'Plain yogurt',base:'cup',gramsPerCup:245,swaps:[
      {name:'Sour cream',per:1,unit:'cup',tag:'Dairy',note:'1:1. Slightly richer and tangier; excellent in baked goods.'},
      {name:'Greek yogurt',per:1,unit:'cup',tag:'Higher protein',note:'1:1. Thicker result; add a splash of milk if the batter is stiff.'},
      {name:'Coconut yogurt',per:1,unit:'cup',tag:'Dairy-free',note:'1:1. Use unsweetened for savoury dishes.'},
      {name:'Buttermilk',per:1,unit:'cup',tag:'Pantry swap',note:'1:1 for marinades and dressings; not as thick for dips.'}
    ]}
  };

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Recipe Ingredient Substitution Calculator'));
  header.appendChild(el('p',hint,'Out of an ingredient? See practical 1:1 and baking-safe swaps with the exact amount for your recipe. Pick an ingredient, enter how much you need, and the tool converts cups, spoons, grams, or pieces into clear substitute amounts. Nothing is uploaded.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const g=grid();
  const ingSel=sel(Object.keys(ING).map(k=>[k,ING[k].name]),'egg');
  const amount=inp('number','2',{min:'0',step:'0.25'});
  const unitSel=sel([['each','each']],'each');
  const batch=sel([[1,'1x recipe'],[2,'2x recipe'],[3,'3x recipe'],[4,'4x recipe']],1);
  g.appendChild(field('Ingredient to replace',ingSel));
  g.appendChild(field('Amount you need',amount));
  g.appendChild(field('Unit',unitSel));
  g.appendChild(field('Batch multiplier',batch));
  inputCard.appendChild(g);
  inputCard.appendChild(el('p',hint,'Swaps are culinary guidelines. Texture and flavour can change, especially in baking. This tool is not for medical allergy advice — always check labels and confirm with a professional when needed.'));

  function rebuildUnits(){
    const ing=ING[ingSel.value];
    let units;
    if(ing.base==='each') units=[['each','pieces']];
    else if(ing.base==='cup') units=[['cup','cups'],['tbsp','tbsp'],['tsp','tsp'],['ml','ml'],['l','L'],['g','grams'],['oz','ounces']];
    else units=[['g','grams'],['oz','ounces'],['lb','pounds'],['cup','cups'],['tbsp','tbsp']];
    unitSel.replaceChildren();
    units.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;unitSel.appendChild(o);});
  }
  ingSel.addEventListener('change',()=>{ rebuildUnits(); calculate().catch(()=>{}); });
  rebuildUnits();

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Find Substitutes'); calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example'); resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const summary=el('div','padding:14px;border-radius:12px;background:rgba(99,102,241,0.10);border:1px solid rgba(99,102,241,0.25);font-size:0.92rem;color:var(--text,#f3f4f6);','');
  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.86rem;min-width:680px;');
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  [['Substitute','left'],['Use this amount','right'],['Flag','left'],['Best for & notes','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);
  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Quick Tips'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  ['In baking, change one ingredient at a time so you know what worked.','For gluten-free swaps, check that every ingredient is certified gluten-free.','Liquids like honey or syrup are sweeter — reduce added sugar elsewhere.','Very absorbent flours such as coconut flour need extra liquid and eggs.','For allergies, read every label and ask a qualified professional.'].forEach(t=>tips.appendChild(el('li','',t)));
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Swap Summary');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Amounts are practical estimates based on common kitchen conversions. Brands, densities, and recipes vary, so adjust to taste. This tool does not provide medical or allergen safety advice and nothing you enter is uploaded.');
  resultCard.appendChild(summary);resultCard.appendChild(tableWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);

  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  function toBase(ing,amt,unit){
    if(ing.base==='each') return amt;
    if(ing.base==='cup'){
      if(unit==='g'||unit==='oz') return amt*GRAM_F[unit]/ing.gramsPerCup;
      return amt*(CUP_F[unit]||1);
    }
    if(unit==='g'||unit==='oz'||unit==='lb') return amt*GRAM_F[unit];
    return amt*(CUP_F[unit]||1)*ing.gramsPerCup;
  }
  function unitText(unit,n){
    if(unit==='each') return n<=1?'piece':'pieces';
    if(unit==='cup') return n<=1?'cup':'cups';
    return UNIT_LABEL[unit]||unit;
  }
  function fmt(n){
    if(n>=10) return String(Math.round(n*10)/10);
    const frac=[[0.125,'1/8'],[0.25,'1/4'],[1/3,'1/3'],[0.375,'3/8'],[0.5,'1/2'],[2/3,'2/3'],[0.75,'3/4'],[0.875,'7/8']];
    for(const [v,s] of frac){ if(Math.abs(n-v)<0.035) return s; }
    const whole=Math.floor(n); const rem=n-whole;
    for(const [v,s] of frac){ if(Math.abs(rem-v)<0.035) return whole?`${whole} ${s}`:s; }
    return String(Math.round(n*100)/100);
  }

  let last=null;
  function render(r){
    last=r;
    summary.textContent=`To replace ${r.originalText}, use one of these swaps at ${r.batch}× your recipe. Amounts below already include the batch multiplier.`;
    tbody.replaceChildren();
    r.rows.forEach(row=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:700;',row.name));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:800;font-variant-numeric:tabular-nums;',`${row.amount} ${unitText(row.unit,row.value)}`));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:#fcd34d;',row.tag));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',row.note));
      tbody.appendChild(tr);
    });
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='15%';progTxt.textContent='15%';
    const ing=ING[ingSel.value];
    const amt=Math.max(0,Number(amount.value)||0);
    const unit=unitSel.value;
    const mult=Number(batch.value)||1;
    const baseAmt=toBase(ing,amt,unit);
    progFill.style.width='60%';progTxt.textContent='60%';await new Promise(r=>setTimeout(r,0));
    const rows=ing.swaps.map(s=>{
      const val=baseAmt*s.per*mult;
      return {name:s.name,amount:fmt(val),value:val,unit:s.unit,tag:s.tag,note:s.note};
    });
    progFill.style.width='100%';progTxt.textContent='100%';
    render({originalText:`${fmt(amt)} ${UNIT_LABEL[unit]} of ${ing.name}`,batch:mult,rows});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{ingSel.value='egg';rebuildUnits();amount.value='2';batch.value='1';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Recipe Ingredient Swap',`Replace: ${last.originalText}`,`Batch: ${last.batch}x`,''];
    last.rows.forEach(r=>lines.push(`${r.name}: ${r.amount} ${unitText(r.unit,r.value)} [${r.tag}] — ${r.note}`));
    lines.push('','Estimates only. Check labels and confirm allergen safety separately.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Swap Summary';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Swap Summary';},1200);}
  });

  calculate().catch(()=>{});
}
