export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1080px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input = 'width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const btn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri = 'padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const secTitle = 'font-size:0.98rem;font-weight:800;color:var(--text,#f3f4f6);margin:0 0 4px;';
  const hint = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function mkField(text, el){ const d=document.createElement('div'); const l=document.createElement('label'); l.textContent=text; l.style.cssText=label; d.appendChild(l); d.appendChild(el); return d; }
  function mkInput(type,val,attrs={}){ const i=document.createElement('input'); i.type=type; i.value=val; i.style.cssText=input; Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,v)); return i; }
  function mkSelect(opts,val){ const s=document.createElement('select'); s.style.cssText=input; opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(String(v)===String(val)) o.selected=true; s.appendChild(o); }); return s; }
  function grid(cols='repeat(auto-fit,minmax(190px,1fr))'){ const g=document.createElement('div'); g.style.cssText=`display:grid;grid-template-columns:${cols};gap:10px;`; return g; }

  const header = document.createElement('div'); header.style.cssText=card;
  const h1=document.createElement('h2'); h1.style.cssText='margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);'; h1.textContent='Canada Express Entry CRS Score Calculator';
  const hp=document.createElement('p'); hp.style.cssText=hint; hp.textContent='Estimate your Comprehensive Ranking System (CRS) score for Express Entry. Based on the IRCC CRS grid updated November 3, 2026. Includes the new Labour Market Integration factor. 100% private and client-side.';
  header.appendChild(h1); header.appendChild(hp);

  const coreCard=document.createElement('div'); coreCard.style.cssText=card+'display:grid;gap:10px;';
  const coreTitle=document.createElement('div'); coreTitle.style.cssText=secTitle; coreTitle.textContent='A. Core / Human Capital Factors';
  const coreHint=document.createElement('p'); coreHint.style.cssText=hint; coreHint.textContent='If your spouse/partner is not coming to Canada, or is already a citizen/PR, select "No" — you will be scored as single.';
  coreCard.appendChild(coreTitle); coreCard.appendChild(coreHint);

  const g1=grid();
  const spouse=mkSelect([['no','No spouse / common-law partner'],['yes','With spouse / common-law partner']],'no');
  const age=mkInput('number','29',{min:'17',max:'70',step:'1'});
  const edu=mkSelect([
    ['none','Less than secondary school'],
    ['secondary','Secondary school diploma'],
    ['one','One-year post-secondary credential'],
    ['two','Two-year post-secondary program'],
    ['bachelor',"Bachelor's degree or 3+ year program"],
    ['twoplus','Two or more credentials (one 3+ years)'],
    ['masters',"Master's / professional degree"],
    ['phd','Doctoral degree (PhD)']
  ],'bachelor');
  g1.appendChild(mkField('Spouse / common-law partner',spouse));
  g1.appendChild(mkField('Your age',age));
  g1.appendChild(mkField('Your highest education',edu));
  coreCard.appendChild(g1);

  const langTitle=document.createElement('div'); langTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);font-size:0.9rem;margin-top:4px;'; langTitle.textContent='First official language — CLB per ability';
  coreCard.appendChild(langTitle);
  const langGrid=grid();
  const clbOpts=[[0,'No test / below CLB 4'],[4,'CLB 4–5'],[6,'CLB 6'],[7,'CLB 7'],[8,'CLB 8'],[9,'CLB 9'],[10,'CLB 10+']];
  const first={};
  [['reading','Reading'],['writing','Writing'],['speaking','Speaking'],['listening','Listening']].forEach(([k,label])=>{
    first[k]=mkSelect(clbOpts,9); langGrid.appendChild(mkField(label,first[k]));
  });
  coreCard.appendChild(langGrid);

  const secondTitle=document.createElement('div'); secondTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);font-size:0.9rem;margin-top:4px;'; secondTitle.textContent='Second official language (optional) — CLB per ability';
  coreCard.appendChild(secondTitle);
  const secondGrid=grid();
  const secOpts=[[0,'None / CLB 4 or less'],[5,'CLB 5–6'],[7,'CLB 7–8'],[9,'CLB 9+']];
  const second={};
  [['reading','Reading'],['writing','Writing'],['speaking','Speaking'],['listening','Listening']].forEach(([k,label])=>{
    second[k]=mkSelect(secOpts,0); secondGrid.appendChild(mkField(label,second[k]));
  });
  coreCard.appendChild(secondGrid);

  const labourCard=document.createElement('div'); labourCard.style.cssText=card+'display:grid;gap:10px;';
  const labourTitle=document.createElement('div'); labourTitle.style.cssText=secTitle; labourTitle.textContent='Labour Market Integration (new since Nov 3, 2026)';
  const labourHint=document.createElement('p'); labourHint.style.cssText=hint; labourHint.textContent='Points are awarded for EITHER Canadian work experience OR a high-wage job offer — not both. High-wage work points need at least 12 months in qualifying high-wage occupations.';
  labourCard.appendChild(labourTitle); labourCard.appendChild(labourHint);
  const g2=grid();
  const labourSource=mkSelect([['work','Canadian work experience'],['offer','High-wage job offer']],'work');
  const canWorkYears=mkSelect([[0,'None / less than 1 year'],[1,'1 year'],[2,'2 years'],[3,'3 years'],[4,'4 years'],[5,'5 years or more']],1);
  const highWage=mkSelect([[0,'Not a high-wage occupation'],[1.3,'Median wage 1.3× or more'],[1.5,'Median wage 1.5× or more'],[2,'Median wage 2× or more']],0);
  const jobOffer=mkSelect([[0,'None / not high-wage'],[1.3,'High-wage 1.3× median'],[1.5,'High-wage 1.5× median'],[2,'High-wage 2× median']],0);
  g2.appendChild(mkField('Claim points from',labourSource));
  g2.appendChild(mkField('Canadian work experience (years)',canWorkYears));
  g2.appendChild(mkField('High-wage Canadian work',highWage));
  g2.appendChild(mkField('High-wage job offer tier',jobOffer));
  labourCard.appendChild(g2);

  const spouseCard=document.createElement('div'); spouseCard.style.cssText=card+'display:grid;gap:10px;';
  const spTitle=document.createElement('div'); spTitle.style.cssText=secTitle; spTitle.textContent='B. Spouse / Common-law Partner Factors';
  const spHint=document.createElement('p'); spHint.style.cssText=hint; spHint.textContent='Only used when you selected "With spouse" above. Maximum 40 points.';
  spouseCard.appendChild(spTitle); spouseCard.appendChild(spHint);
  const g3=grid();
  const spEdu=mkSelect([
    [0,'Less than secondary school'],[2,'Secondary school diploma'],[6,'One-year credential'],[7,'Two-year program'],[8,"Bachelor's / 3+ year program"],[9,'Two or more credentials'],[10,"Master's / professional / PhD"]
  ],0);
  const spLang={};
  const spCLBOpts=[[0,'CLB 4 or less'],[5,'CLB 5–6'],[7,'CLB 7–8'],[9,'CLB 9 or more']];
  const spWork=mkSelect([[0,'None / less than 1 year'],[1,'1 year'],[2,'2 years'],[3,'3 years'],[4,'4 years'],[5,'5 years or more']],0);
  g3.appendChild(mkField("Spouse's education",spEdu));
  [['reading','Spouse reading'],['writing','Spouse writing'],['speaking','Spouse speaking'],['listening','Spouse listening']].forEach(([k,label])=>{
    spLang[k]=mkSelect(spCLBOpts,0); g3.appendChild(mkField(label,spLang[k]));
  });
  g3.appendChild(mkField("Spouse's Canadian work",spWork));
  spouseCard.appendChild(g3);

  const transferCard=document.createElement('div'); transferCard.style.cssText=card+'display:grid;gap:10px;';
  const trTitle=document.createElement('div'); trTitle.style.cssText=secTitle; trTitle.textContent='C. Skill Transferability Factors';
  const trHint=document.createElement('p'); trHint.style.cssText=hint; trHint.textContent='Combination points. Maximum 100 points total across all combinations.';
  transferCard.appendChild(trTitle); transferCard.appendChild(trHint);
  const g4=grid();
  const foreignWork=mkSelect([[0,'No foreign work experience'],[1,'1–2 years'],[3,'3 years or more']],1);
  const transferCanWork=mkSelect([[0,'None / less than 1 year'],[1,'1 year'],[2,'2 years or more']],0);
  const certificate=mkSelect([['no','No certificate of qualification'],['yes','Yes — trade certificate of qualification']],'no');
  g4.appendChild(mkField('Foreign work experience',foreignWork));
  g4.appendChild(mkField('Canadian work for combinations',transferCanWork));
  g4.appendChild(mkField('Certificate of qualification (trade)',certificate));
  transferCard.appendChild(g4);

  const extraCard=document.createElement('div'); extraCard.style.cssText=card+'display:grid;gap:10px;';
  const exTitle=document.createElement('div'); exTitle.style.cssText=secTitle; exTitle.textContent='D. Additional Points';
  const exHint=document.createElement('p'); exHint.style.cssText=hint; exHint.textContent='Maximum 600 points in this section. Provincial nomination alone can add 600 and usually guarantees an invitation.';
  extraCard.appendChild(exTitle); extraCard.appendChild(exHint);
  const g5=grid();
  const sibling=mkSelect([['no','No'],['yes','Yes — sibling 18+ in Canada (PR/citizen)']],'no');
  const french=mkSelect([[0,'None'],[25,'NCLC 7+ all French; English CLB 4 or lower'],[50,'NCLC 7+ all French; English CLB 5+ all abilities']],0);
  const canStudy=mkSelect([[0,'None'],[15,'Canadian credential of 1–2 years'],[30,'Canadian credential of 3+ years']],0);
  const nomination=mkSelect([['no','No'],['yes','Yes — provincial / territorial nomination']],'no');
  g5.appendChild(mkField('Brother or sister in Canada',sibling));
  g5.appendChild(mkField('French language bonus',french));
  g5.appendChild(mkField('Post-secondary study in Canada',canStudy));
  g5.appendChild(mkField('Provincial / territorial nomination',nomination));
  extraCard.appendChild(g5);

  const actions=document.createElement('div'); actions.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate CRS Score'; calcBtn.style.cssText=btnPri;
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset Example'; resetBtn.style.cssText=btn;
  const progWrap=document.createElement('div'); progWrap.style.cssText='flex:1;min-width:170px;display:none;gap:8px;align-items:center;';
  const progBar=document.createElement('div'); progBar.style.cssText='flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progFill=document.createElement('div'); progFill.style.cssText='height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;'; progBar.appendChild(progFill);
  const progTxt=document.createElement('span'); progTxt.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;'; progTxt.textContent='0%';
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(progWrap);

  const resultCard=document.createElement('div'); resultCard.style.cssText=card+'display:grid;gap:14px;';
  const scoreHero=document.createElement('div'); scoreHero.style.cssText='padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:flex;gap:18px;flex-wrap:wrap;align-items:center;justify-content:space-between;';
  const scoreLeft=document.createElement('div');
  const scoreLabel=document.createElement('div'); scoreLabel.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; scoreLabel.textContent='Estimated CRS Score';
  const scoreNum=document.createElement('div'); scoreNum.style.cssText='font-size:3.2rem;font-weight:900;line-height:1;color:#f3f4f6;'; scoreNum.textContent='—';
  const scoreBand=document.createElement('div'); scoreBand.style.cssText='font-size:0.9rem;color:#86efac;margin-top:6px;font-weight:600;'; scoreBand.textContent='';
  scoreLeft.appendChild(scoreLabel); scoreLeft.appendChild(scoreNum); scoreLeft.appendChild(scoreBand);
  const scoreRight=document.createElement('div'); scoreRight.style.cssText='max-width:420px;font-size:0.82rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  scoreRight.textContent='Invitation cut-offs change with every draw. Use this score to compare profiles and plan improvements, not as a guarantee of an invitation.';
  scoreHero.appendChild(scoreLeft); scoreHero.appendChild(scoreRight);

  const breakdownWrap=document.createElement('div'); breakdownWrap.style.cssText='overflow-x:auto;';
  const breakdown=document.createElement('table'); breakdown.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:560px;';
  breakdown.innerHTML='<thead><tr><th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Section</th><th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Points</th><th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Detail</th></tr></thead><tbody></tbody>';
  breakdownWrap.appendChild(breakdown);

  const tipsCard=document.createElement('div'); tipsCard.style.cssText='padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;';
  const tipsTitle=document.createElement('div'); tipsTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; tipsTitle.textContent='How to Improve Your Score';
  const tipsList=document.createElement('ul'); tipsList.style.cssText='margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;';
  tipsCard.appendChild(tipsTitle); tipsCard.appendChild(tipsList);

  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Score Breakdown'; copyBtn.style.cssText=btn+';justify-self:start;';
  const disclaimer=document.createElement('p'); disclaimer.style.cssText='margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disclaimer.textContent='Estimate based on the published IRCC CRS grid dated November 3, 2026. Official eligibility, POE eligibility, document verification, and final scores are decided by IRCC. This tool does not fetch live data and nothing you enter is uploaded.';

  resultCard.appendChild(scoreHero); resultCard.appendChild(breakdownWrap); resultCard.appendChild(tipsCard); resultCard.appendChild(copyBtn); resultCard.appendChild(disclaimer);

  wrap.appendChild(header); wrap.appendChild(coreCard); wrap.appendChild(labourCard); wrap.appendChild(spouseCard); wrap.appendChild(transferCard); wrap.appendChild(extraCard); wrap.appendChild(actions); wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const hasSpouse=()=>spouse.value==='yes';

  const ageSingle=(a)=>a<=17?0:a===18?99:a===19?105:a<=29?110:a===30?105:a===31?99:a===32?94:a===33?88:a===34?83:a===35?77:a===36?72:a===37?66:a===38?61:a===39?55:a===40?50:a===41?39:a===42?28:a===43?17:a===44?6:0;
  const ageSpouse=(a)=>a<=17?0:a===18?90:a===19?95:a<=29?100:a===30?95:a===31?90:a===32?85:a===33?80:a===34?75:a===35?70:a===36?65:a===37?60:a===38?55:a===39?50:a===40?45:a===41?35:a===42?25:a===43?15:a===44?5:0;
  const eduSingle={none:0,secondary:30,one:90,two:98,bachelor:120,twoplus:128,masters:135,phd:150};
  const eduSpouse={none:0,secondary:28,one:84,two:91,bachelor:112,twoplus:119,masters:126,phd:140};
  const langSingle=(clb)=>clb>=10?34:clb===9?31:clb===8?23:clb===7?17:clb===6?9:clb>=4?6:0;
  const langSpouse=(clb)=>clb>=10?32:clb===9?29:clb===8?22:clb===7?16:clb===6?8:clb>=4?6:0;
  const secLang=(clb)=>clb>=9?6:clb>=7?3:clb>=5?1:0;
  const spLangPts=(clb)=>clb>=9?5:clb>=7?3:clb>=5?1:0;
  const workLenSingle={0:0,1:40,2:53,3:64,4:72,5:80};
  const workLenSpouse={0:0,1:35,2:46,3:56,4:63,5:70};
  const highWagePts=(v)=>v>=2?70:v>=1.5?40:v>=1.3?20:0;
  const jobOfferPts=(v)=>v>=2?100:v>=1.5?70:v>=1.3?50:0;
  const spWorkPts={0:0,1:5,2:7,3:8,4:9,5:10};

  function minAbilities(obj){ return Math.min(...Object.values(obj).map(v=>Number(v.value)||0)); }
  function langTier(){ const m=minAbilities(first); return m>=9?'strong':m>=7?'good':'none'; }

  function calcTransfer(eduKey, langT, foreignY, canY, hasCert){
    const eduHigher=['bachelor','twoplus','masters','phd'].includes(eduKey);
    const eduOk = eduKey!=='none' && eduKey!=='secondary';
    let eduLang=0, eduWork=0, forLang=0, forWork=0, certLang=0;
    if(eduOk && langT!=='none'){
      const col = langT==='strong' ? 1 : 0;
      eduLang = eduHigher ? (col?50:25) : (col?25:13);
    }
    if(eduOk && canY>=1){
      const col = canY>=2 ? 1 : 0;
      eduWork = eduHigher ? (col?50:25) : (col?25:13);
    }
    if(foreignY>0 && langT!=='none'){
      const col = langT==='strong' ? 1 : 0;
      forLang = foreignY>=3 ? (col?50:25) : (col?25:13);
    }
    if(foreignY>0 && canY>=1){
      const col = canY>=2 ? 1 : 0;
      forWork = foreignY>=3 ? (col?50:25) : (col?25:13);
    }
    if(hasCert){
      const m=minAbilities(first);
      certLang = m>=7?50:m>=5?25:0;
    }
    const raw = eduLang+eduWork+forLang+forWork+certLang;
    return { raw, points: Math.min(100,raw), parts:{eduLang,eduWork,forLang,forWork,certLang} };
  }

  let last=null;

  function addTip(text){ const li=document.createElement('li'); li.textContent=text; tipsList.appendChild(li); }

  function render(res){
    last=res;
    scoreNum.textContent=String(res.total);
    const band = res.total>=600?'Very competitive — provincial nomination level':res.total>=500?'Strong score — often competitive':res.total>=450?'Competitive in many recent draws':res.total>=400?'Below many recent cut-offs — improve if possible':'Low score — focus on big-point factors';
    scoreBand.textContent=band;
    const tbody=breakdown.querySelector('tbody'); tbody.innerHTML='';
    res.breakdown.forEach(row=>{
      const tr=document.createElement('tr');
      const c1=document.createElement('td'); c1.style.cssText='padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:600;'; c1.textContent=row[0];
      const c2=document.createElement('td'); c2.style.cssText='padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:800;font-variant-numeric:tabular-nums;'; c2.textContent='+'+row[1];
      const c3=document.createElement('td'); c3.style.cssText='padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);'; c3.textContent=row[2];
      tr.appendChild(c1); tr.appendChild(c2); tr.appendChild(c3); tbody.appendChild(tr);
    });
    const totalTr=document.createElement('tr');
    const tc1=document.createElement('td'); tc1.style.cssText='padding:10px 8px;font-weight:800;color:var(--text,#f3f4f6);'; tc1.textContent='TOTAL';
    const tc2=document.createElement('td'); tc2.style.cssText='padding:10px 8px;text-align:right;font-weight:900;color:#86efac;font-size:1.1rem;'; tc2.textContent=String(res.total);
    const tc3=document.createElement('td'); tc3.textContent=''; totalTr.appendChild(tc1); totalTr.appendChild(tc2); totalTr.appendChild(tc3); tbody.appendChild(totalTr);

    tipsList.innerHTML='';
    if(res.nomination==='no') addTip('A provincial or territorial nomination can add 600 points — usually the single biggest boost. Research PNP streams that match your occupation and province.');
    if(res.langTier!=='strong') addTip('Getting CLB 9 or higher in all four English abilities can unlock the higher language column and extra skill-transferability points.');
    if(!['masters','phd','twoplus'].includes(edu.value)) addTip('A higher credential (Master\'s, PhD, or a second 3+ year credential) can add both core and combination points. Get an Educational Credential Assessment (ECA).');
    if(Number(foreignWork.value)===0) addTip('Even 1–2 years of skilled foreign work experience can add 13–25 combination points; 3+ years can add 25–50.');
    if(Number(canWorkYears.value)===0 && labourSource.value==='work') addTip('One year of Canadian work experience can add work-length and high-wage points, plus combination points.');
    if(Number(french.value)===0) addTip('Strong French (NCLC 7+ in all four skills) can add 25 or 50 additional points even if English is your first language.');
    if(Number(canStudy.value)===0) addTip('A Canadian post-secondary credential of 3+ years adds 30 points, or 15 for a 1–2 year program.');
    if(Number(age.value)>=45) addTip('Age points stop at 44. Focus on education, language, nomination, or a valid high-wage job offer instead.');
    if(hasSpouse() && Number(spEdu.value)===0) addTip('Your spouse\'s education, language, and Canadian work can add up to 40 points. Check whether scoring you as single gives a higher total.');
    if(tipsList.children.length===0) addTip('Your profile is already strong. Re-check your ECA, language test validity, and work letters before submitting.');
  }

  async function calculate(){
    progWrap.style.display='flex'; calcBtn.disabled=true; progFill.style.width='5%'; progTxt.textContent='5%';
    const spouseOn=hasSpouse();
    const a=Math.max(0, Math.floor(Number(age.value)||0));
    const e=edu.value;
    const agePts=spouseOn?ageSpouse(a):ageSingle(a);
    const eduPts=spouseOn?eduSpouse[e]:eduSingle[e];
    let langPts=0;
    Object.values(first).forEach(s=>{ langPts += spouseOn?langSpouse(Number(s.value)):langSingle(Number(s.value)); });
    Object.values(second).forEach(s=>{ langPts += secLang(Number(s.value)); });
    langPts = Math.min(spouseOn?150:160, langPts);
    // spouse language cap 20 (5 per ability) is naturally capped by values <=5

    const yrs=Number(canWorkYears.value)||0;
    const hw=Number(highWage.value)||0;
    const jo=Number(jobOffer.value)||0;
    let labourPts=0, labourDetail='';
    if(labourSource.value==='work'){
      const wl = spouseOn?workLenSpouse[yrs]:workLenSingle[yrs];
      const hp = yrs>=1 ? highWagePts(hw) : 0;
      labourPts = Math.min(spouseOn?140:150, wl+hp);
      labourDetail = `${yrs} yr Canadian work (${wl})` + (hp?` + high-wage (${hp})`:'');
      if(hw>0 && yrs<1) labourDetail += ' — high-wage needs 12 months (0 awarded)';
    } else {
      labourPts = jobOfferPts(jo);
      labourDetail = `High-wage job offer tier ${jo||'none'}`;
    }
    progFill.style.width='28%'; progTxt.textContent='28%'; await new Promise(r=>setTimeout(r,0));

    let spPts=0;
    if(spouseOn){
      spPts += Number(spEdu.value)||0;
      Object.values(spLang).forEach(s=>{ spPts += spLangPts(Number(s.value)); });
      spPts += spWorkPts[Number(spWork.value)||0]||0;
      spPts = Math.min(40,spPts);
    }

    const langT=langTier();
    const transfer=calcTransfer(e, langT, Number(foreignWork.value)||0, Number(transferCanWork.value)||0, certificate.value==='yes');
    let addPts=0;
    if(sibling.value==='yes') addPts+=15;
    addPts += Number(french.value)||0;
    addPts += Number(canStudy.value)||0;
    if(nomination.value==='yes') addPts+=600;
    const addCapped=Math.min(600,addPts);

    progFill.style.width='72%'; progTxt.textContent='72%'; await new Promise(r=>setTimeout(r,0));

    const corePts=agePts+eduPts+langPts+labourPts;
    const total=corePts+spPts+transfer.points+addCapped;
    const breakdown=[
      ['Age',agePts,`Age ${a}`],
      ['Education',eduPts,edu.options[edu.selectedIndex].text],
      ['Official languages',langPts,'First + second language'],
      ['Labour Market Integration',labourPts,labourDetail],
    ];
    if(spouseOn) breakdown.push(['Spouse factors',spPts,'Education, language, Canadian work']);
    breakdown.push(['Skill transferability',transfer.points,`Raw ${transfer.raw}, capped at 100 (${langT} language)`]);
    breakdown.push(['Additional points',addCapped, nomination.value==='yes'?'Includes 600-point nomination':(addPts>600?'Capped at 600':'Siblings, French, study, nomination')]);

    progFill.style.width='100%'; progTxt.textContent='100%';
    render({total,breakdown,langT,nomination:nomination.value});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click', ()=>{ calculate().catch(e=>{ calcBtn.disabled=false; console.error(e); }); });
  resetBtn.addEventListener('click', ()=>{
    spouse.value='no'; age.value='29'; edu.value='bachelor';
    Object.values(first).forEach(s=>s.value='9');
    Object.values(second).forEach(s=>s.value='0');
    labourSource.value='work'; canWorkYears.value='1'; highWage.value='0'; jobOffer.value='0';
    spEdu.value='0'; Object.values(spLang).forEach(s=>s.value='0'); spWork.value='0';
    foreignWork.value='1'; transferCanWork.value='0'; certificate.value='no';
    sibling.value='no'; french.value='0'; canStudy.value='0'; nomination.value='no';
    calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click', async ()=>{
    if(!last) return;
    const lines=[`Canada Express Entry CRS Estimate: ${last.total}`,'Based on IRCC CRS grid updated November 3, 2026'];
    last.breakdown.forEach(r=>lines.push(`${r[0]}: +${r[1]} (${r[2]})`));
    lines.push(`TOTAL: ${last.total}`,'','Estimate only. Confirm with IRCC.');
    try{ await navigator.clipboard.writeText(lines.join('\n')); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy Score Breakdown';},1200); }
    catch{ copyBtn.textContent='Copy failed'; setTimeout(()=>{copyBtn.textContent='Copy Score Breakdown';},1200); }
  });

  calculate().catch(()=>{});
}
