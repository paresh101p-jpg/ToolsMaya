/*
 * Viral Post Hook Generator (Reels, Shorts & X)
 * 100% client-side. No uploads, no sign-up, no ads.
 * Template-based hook generator — no AI API needed.
 */

const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';

const TEMPLATES = {
  reels: [
    "Stop scrolling — this {topic} trick changed everything.",
    "Nobody talks about this {topic} mistake (but it costs you).",
    "I tried {topic} for 7 days. Here's what happened.",
    "The {topic} secret pros don't want you to know.",
    "If you care about {topic}, watch this before it's too late.",
    "3 {topic} hacks you'll wish you knew sooner.",
    "POV: You finally figured out {topic}.",
    "This is your sign to fix your {topic} today."
  ],
  shorts: [
    "The fastest way to improve {topic} (no fluff).",
    "{topic} in 30 seconds: do this, not that.",
    "You're doing {topic} wrong — try this instead.",
    "One {topic} tip that actually works.",
    "I wish someone told me this about {topic}.",
    "Before vs after: my {topic} glow-up.",
    "The #1 {topic} rule beginners ignore.",
    "Quick {topic} win you can steal today."
  ],
  x: [
    "Most people get {topic} wrong. Here's the simple fix:",
    "I spent months learning {topic} so you don't have to. Thread:",
    "Unpopular opinion: {topic} is easier than you think.",
    "The {topic} playbook nobody shares:",
    "5 lessons about {topic} I learned the hard way:",
    "If I had to start {topic} from zero, I'd do this:",
    "Stop overcomplicating {topic}. Do this instead:",
    "The truth about {topic} (a quick breakdown):"
  ],
  linkedin: [
    "I used to struggle with {topic}. Here's what changed.",
    "A small {topic} habit made a big difference in my work.",
    "The biggest {topic} lesson I learned this year:",
    "Most advice about {topic} is noise. Focus on this:",
    "How I improved my {topic} without burning out.",
    "3 practical {topic} tips for busy professionals:",
    "What nobody tells you about {topic} early in your career.",
    "The {topic} mistake I see smart people make."
  ]
};

function makeGrid(minPx){ const g=document.createElement('div'); g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;'; return g; }
function pickN(arr,n){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a.slice(0,n); }

export function mount(container){
  container.textContent='';
  const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Viral Post Hook Generator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Generate scroll-stopping hooks for Reels, Shorts, X, and LinkedIn. Enter your topic, pick a platform, and get copy-ready hook ideas. 100% client-side — no AI API, no sign-up.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const controls=document.createElement('div'); controls.style.cssText=cardStyle;
  const g=makeGrid('220px');
  const topicWrap=document.createElement('div');
  const topicLab=document.createElement('label'); topicLab.style.cssText=labelStyle; topicLab.textContent='Your topic'; topicLab.setAttribute('for','vh-topic');
  const topicIn=document.createElement('input'); topicIn.id='vh-topic'; topicIn.style.cssText=inputStyle; topicIn.type='text'; topicIn.placeholder='e.g. budget travel, fitness, AI tools'; topicIn.value='AI tools';
  topicWrap.appendChild(topicLab); topicWrap.appendChild(topicIn);
  const platWrap=document.createElement('div');
  const platLab=document.createElement('label'); platLab.style.cssText=labelStyle; platLab.textContent='Platform'; platLab.setAttribute('for','vh-plat');
  const platSel=document.createElement('select'); platSel.id='vh-plat'; platSel.style.cssText=inputStyle;
  [['reels','Instagram Reels'],['shorts','YouTube Shorts'],['x','X (Twitter)'],['linkedin','LinkedIn']].forEach(function(o){ const opt=document.createElement('option'); opt.value=o[0]; opt.textContent=o[1]; platSel.appendChild(opt); });
  platWrap.appendChild(platLab); platWrap.appendChild(platSel);
  const countWrap=document.createElement('div');
  const countLab=document.createElement('label'); countLab.style.cssText=labelStyle; countLab.textContent='Number of hooks'; countLab.setAttribute('for','vh-count');
  const countSel=document.createElement('select'); countSel.id='vh-count'; countSel.style.cssText=inputStyle;
  [['5','5 hooks'],['8','8 hooks']].forEach(function(o){ const opt=document.createElement('option'); opt.value=o[0]; opt.textContent=o[1]; countSel.appendChild(opt); });
  countWrap.appendChild(countLab); countWrap.appendChild(countSel);
  g.appendChild(topicWrap); g.appendChild(platWrap); g.appendChild(countWrap); controls.appendChild(g);

  const btnRow=document.createElement('div'); btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px;';
  const genBtn=document.createElement('button'); genBtn.type='button'; genBtn.style.cssText=btnPrimary; genBtn.textContent='Generate Hooks';
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.style.cssText=btnSecondary; copyBtn.textContent='Copy All';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  btnRow.appendChild(genBtn); btnRow.appendChild(copyBtn); btnRow.appendChild(resetBtn); controls.appendChild(btnRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); controls.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; controls.appendChild(msg);
  root.appendChild(controls);

  const out=document.createElement('div'); out.style.cssText=cardStyle;
  const outTitle=document.createElement('div'); outTitle.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; outTitle.textContent='Your Hooks';
  out.appendChild(outTitle);
  const list=document.createElement('div'); list.style.cssText='display:grid;gap:10px;'; out.appendChild(list);
  root.appendChild(out);

  let current=[];
  function render(items){
    list.textContent='';
    if(!items.length){ const p=document.createElement('div'); p.style.cssText='color:var(--muted);font-size:0.9rem;'; p.textContent='Enter a topic and click “Generate Hooks”.'; list.appendChild(p); return; }
    items.forEach(function(text, idx){
      const card=document.createElement('div'); card.style.cssText='padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);display:flex;gap:10px;align-items:flex-start;justify-content:space-between;';
      const left=document.createElement('div'); left.style.cssText='min-width:0;';
      const n=document.createElement('div'); n.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;font-weight:700;'; n.textContent='Hook '+(idx+1);
      const tEl=document.createElement('div'); tEl.style.cssText='font-size:0.95rem;color:var(--text);line-height:1.6;'; tEl.textContent=text;
      left.appendChild(n); left.appendChild(tEl);
      const copyOne=document.createElement('button'); copyOne.type='button'; copyOne.style.cssText=btnSecondary+'padding:8px 10px;white-space:nowrap;'; copyOne.textContent='Copy';
      copyOne.addEventListener('click', function(){ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ msg.style.color='#16a34a'; msg.textContent='Hook '+(idx+1)+' copied.'; }); } });
      card.appendChild(left); card.appendChild(copyOne); list.appendChild(card);
    });
  }
  function generate(){
    const topic=(topicIn.value||'').trim() || 'your topic';
    const plat=platSel.value;
    const count=Math.max(1, Math.min(8, parseInt(countSel.value,10)||5));
    const pool=TEMPLATES[plat] || TEMPLATES.reels;
    current = pickN(pool, count).map(function(tpl){ return tpl.replace(/\{topic\}/g, topic); });
    render(current);
    return current;
  }
  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*20)+15; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },100);} },50); }

  genBtn.addEventListener('click', function(){ msg.textContent=''; genBtn.disabled=true; runProgress(function(){ generate(); genBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='Hooks generated (100%).'; }); });
  copyBtn.addEventListener('click', function(){ if(!current.length) generate(); const text=current.map(function(h,i){ return (i+1)+'. '+h; }).join('\n'); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ msg.style.color='#16a34a'; msg.textContent='All hooks copied.'; }, function(){ msg.style.color='#dc2626'; msg.textContent='Could not copy automatically.'; }); } else { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); msg.style.color='#16a34a'; msg.textContent='All hooks copied.';} catch(e){ msg.style.color='#dc2626'; msg.textContent='Could not copy automatically.';} document.body.removeChild(ta);} });
  resetBtn.addEventListener('click', function(){ topicIn.value='AI tools'; platSel.value='reels'; countSel.value='5'; current=[]; render([]); progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; msg.style.color='var(--muted)'; msg.textContent='Reset done.'; });

  render([]);
  container.appendChild(root);
}
