/*
 * Would You Rather Generator (Fun Questions)
 * 100% client-side. No uploads, no sign-up, no ads.
 */

const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';

const BANK = {
  funny: [
    ["Have a pet dinosaur","Have a pet dragon"],["Be able to talk to animals","Be able to speak every human language"],["Always have to sing instead of speak","Always have to dance instead of walk"],
    ["Have spaghetti for hair","Sweat maple syrup"],["Only be able to whisper","Only be able to shout"],["Fight one horse-sized duck","Fight 100 duck-sized horses"],
    ["Wear clown shoes every day","Wear a clown nose every day"],["Have a rewind button for life","Have a pause button for life"],["Be invisible for a day","Be able to fly for a day"],
    ["Eat pizza for every meal","Never eat pizza again"]
  ],
  family: [
    ["Go on a beach vacation","Go on a mountain vacation"],["Have a game night every week","Have a movie night every week"],["Cook dinner together","Go out for dinner together"],
    ["Have a big backyard","Have a big playroom"],["Adopt a dog","Adopt a cat"],["Spend a day with no screens","Spend a day outdoors"],
    ["Be the best at board games","Be the best at sports"],["Travel by car on a road trip","Travel by train on a trip"],["Have breakfast for dinner","Have dinner for breakfast"],
    ["Live near the ocean","Live near a forest"]
  ],
  deep: [
    ["Know how you will die","Know when you will die"],["Be rich but lonely","Be poor but surrounded by friends"],["Have more time","Have more money"],
    ["Be famous for something bad","Be unknown for something great"],["Always tell the truth","Never speak again"],["Live in the past","Live in the future"],
    ["Lose all your memories","Never be able to make new memories"],["Be loved by everyone but not love yourself","Love yourself but be misunderstood by others"],
    ["Have a job you love with low pay","Have a job you hate with high pay"],["Change one decision from your past","See one moment from your future"]
  ],
  food: [
    ["Eat only sweet food forever","Eat only savory food forever"],["Give up chocolate","Give up cheese"],["Have unlimited tacos","Have unlimited sushi"],
    ["Never eat fries again","Never eat ice cream again"],["Drink only water forever","Drink anything except water forever"],["Be a great cook","Be a great baker"],
    ["Eat a home-cooked meal every day","Eat at a new restaurant every day"],["Give up coffee","Give up tea"],["Have breakfast food all day","Have dessert after every meal"],
    ["Try a strange new food every week","Eat your favorite food every week"]
  ],
  travel: [
    ["Visit every country","Visit outer space"],["Travel for free forever","Stay in the best hotels for free forever"],["Live in a big city abroad","Live in a small village abroad"],
    ["Take a week-long road trip","Take a week-long cruise"],["Travel alone","Travel with a group"],["See the Northern Lights","See the pyramids in Egypt"],
    ["Go on a safari","Go scuba diving in the Great Barrier Reef"],["Have a window seat forever","Have extra legroom forever"],["Travel to the past","Travel to the future"],
    ["Spend a month in Japan","Spend a month in Italy"]
  ]
};

function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function makeGrid(minPx){ const g=document.createElement('div'); g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;'; return g; }

export function mount(container){
  container.textContent='';
  const root=document.createElement('div');

  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Would You Rather Generator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Generate fun "Would You Rather" questions for parties, friends, family, or icebreakers. Pick a category, generate a question, and copy or share it. 100% free and client-side.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const controls=document.createElement('div'); controls.style.cssText=cardStyle;
  const g=makeGrid('200px');
  const catWrap=document.createElement('div');
  const catLab=document.createElement('label'); catLab.style.cssText=labelStyle; catLab.textContent='Category'; catLab.setAttribute('for','wyr-cat');
  const catSel=document.createElement('select'); catSel.id='wyr-cat'; catSel.style.cssText=inputStyle;
  [['all','All categories'],['funny','Funny'],['family','Family-friendly'],['deep','Deep'],['food','Food'],['travel','Travel']].forEach(function(o){ const opt=document.createElement('option'); opt.value=o[0]; opt.textContent=o[1]; catSel.appendChild(opt); });
  catWrap.appendChild(catLab); catWrap.appendChild(catSel);
  const countWrap=document.createElement('div');
  const countLab=document.createElement('label'); countLab.style.cssText=labelStyle; countLab.textContent='How many questions'; countLab.setAttribute('for','wyr-count');
  const countSel=document.createElement('select'); countSel.id='wyr-count'; countSel.style.cssText=inputStyle;
  [['1','1 question'],['3','3 questions'],['5','5 questions']].forEach(function(o){ const opt=document.createElement('option'); opt.value=o[0]; opt.textContent=o[1]; if(o[0]==='3') opt.selected=true; countSel.appendChild(opt); });
  countWrap.appendChild(countLab); countWrap.appendChild(countSel);
  g.appendChild(catWrap); g.appendChild(countWrap); controls.appendChild(g);
  const btnRow=document.createElement('div'); btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px;';
  const genBtn=document.createElement('button'); genBtn.type='button'; genBtn.style.cssText=btnPrimary; genBtn.textContent='Generate Questions';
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
  const outTitle=document.createElement('div'); outTitle.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; outTitle.textContent='Your Questions';
  out.appendChild(outTitle);
  const list=document.createElement('div'); list.style.cssText='display:grid;gap:10px;'; out.appendChild(list);
  root.appendChild(out);

  let current=[];
  function getPool(){
    const cat=catSel.value;
    if(cat==='all'){ return [].concat(BANK.funny,BANK.family,BANK.deep,BANK.food,BANK.travel); }
    return BANK[cat] ? BANK[cat].slice() : [];
  }
  function render(items){
    list.textContent='';
    if(!items.length){ const p=document.createElement('div'); p.style.cssText='color:var(--muted);font-size:0.9rem;'; p.textContent='Click “Generate Questions” to get started.'; list.appendChild(p); return; }
    items.forEach(function(pair, idx){
      const card=document.createElement('div'); card.style.cssText='padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);';
      const q=document.createElement('div'); q.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;font-weight:700;'; q.textContent='Question '+(idx+1);
      const text=document.createElement('div'); text.style.cssText='font-size:1rem;color:var(--text);line-height:1.6;font-weight:600;'; text.textContent='Would you rather '+pair[0].toLowerCase()+' or '+pair[1].toLowerCase()+'?';
      card.appendChild(q); card.appendChild(text); list.appendChild(card);
    });
  }
  function generate(){
    const pool=getPool();
    const count=Math.max(1, Math.min(5, parseInt(countSel.value,10)||3));
    const used=new Set();
    const outItems=[];
    let attempts=0;
    while(outItems.length<count && attempts<200){
      attempts++;
      const item=pick(pool);
      const key=item[0]+'|'+item[1];
      if(used.has(key)) continue;
      used.add(key); outItems.push(item);
    }
    current=outItems;
    render(current);
    return current;
  }
  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*20)+15; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },100);} },50); }

  genBtn.addEventListener('click', function(){ msg.textContent=''; genBtn.disabled=true; runProgress(function(){ generate(); genBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='Questions generated (100%).'; }); });
  copyBtn.addEventListener('click', function(){ if(!current.length) generate(); const text=current.map(function(p,i){ return (i+1)+'. Would you rather '+p[0].toLowerCase()+' or '+p[1].toLowerCase()+'?'; }).join('\n'); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ msg.style.color='#16a34a'; msg.textContent='Copied to clipboard.'; }, function(){ msg.style.color='#dc2626'; msg.textContent='Could not copy automatically.'; }); } else { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); msg.style.color='#16a34a'; msg.textContent='Copied to clipboard.';} catch(e){ msg.style.color='#dc2626'; msg.textContent='Could not copy automatically.';} document.body.removeChild(ta);} });
  resetBtn.addEventListener('click', function(){ catSel.value='all'; countSel.value='3'; current=[]; render([]); progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; msg.style.color='var(--muted)'; msg.textContent='Reset done.'; });

  render([]);
  container.appendChild(root);
}
