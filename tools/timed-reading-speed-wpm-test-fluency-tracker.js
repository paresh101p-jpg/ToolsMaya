/*
 * Timed Reading Speed (WPM) Test & Fluency Tracker
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const PASSAGES=[
  {
    title:'Why Sleep Strengthens Memory',
    text:'Sleep is not a passive pause between study sessions. During deep sleep, the brain replays newly learned patterns and transfers fragile short-term memories into more durable long-term storage. Researchers have observed that students who sleep after practicing a skill generally recall more details the next day than students who stay awake. The benefit is not limited to facts: motor skills, vocabulary, and problem-solving strategies also consolidate overnight. Crucially, cutting sleep to squeeze in extra hours of revision often backfires, because tired attention reduces the quality of the new learning itself. A consistent schedule of seven to nine hours, paired with short review sessions before bed, tends to produce better retention than one exhausted all-nighter.',
    questions:[
      {q:'According to the passage, what happens during deep sleep?',options:['The brain stops all activity','Newly learned patterns are replayed and consolidated','Short-term memories are erased','Only motor skills improve'],answer:1},
      {q:'Why does staying up all night to study often backfire?',options:['It increases sleep need permanently','Tired attention lowers the quality of new learning','It shortens long-term memory storage','It removes the need for review'],answer:1},
      {q:'Which routine does the passage recommend?',options:['One long all-nighter before the exam','Seven to nine hours of sleep plus short reviews','No review before bed','Studying only immediately after waking'],answer:1}
    ]
  },
  {
    title:'How Urban Trees Cool a Neighborhood',
    text:'City streets absorb sunlight and release heat slowly after sunset, which is why dense urban areas are often several degrees warmer than nearby parks. Trees counter this effect in two ways. First, their canopies intercept radiation before it reaches asphalt and concrete. Second, leaves release water vapor through transpiration, cooling the surrounding air much like natural air conditioning. The shading benefit extends beyond comfort: cooler pavements reduce the amount of smog-forming ozone produced on hot days and lower electricity demand for air conditioning. However, young trees need several years to grow a full canopy, and they require soil volume, watering, and protection from construction damage. Planners therefore treat street trees as long-term infrastructure rather than decoration, choosing drought-tolerant species suited to local conditions.',
    questions:[
      {q:'What are the two cooling mechanisms described?',options:['Shade and transpiration','Wind blocking and reflection','Rain collection and insulation','Soil heating and pruning'],answer:0},
      {q:'Besides cooling air, what else can trees reduce?',options:['Ozone formation and air-conditioning demand','Traffic accidents and noise only','Rainfall and humidity','Soil volume'],answer:0},
      {q:'Why does the passage call street trees infrastructure?',options:['They are made of concrete','They require years of growth, soil, water, and protection','They are cheaper than roads','They never need maintenance'],answer:1}
    ]
  },
  {
    title:'The Value of Spaced Practice',
    text:'Cramming may feel productive because it makes material feel familiar right away, but familiarity is not the same as durable recall. Spaced practice spreads study over several sessions with gaps between them, forcing the brain to retrieve information before it has fully faded. That effortful retrieval strengthens the memory trace far more than simply rereading highlighted notes. A typical plan introduces a topic on day one, revisits it briefly after two days, then again a week later, and once more before an exam. The intervals can grow as recall improves. Learners sometimes misjudge this method because it feels harder in the moment and produces less immediate fluency, yet on delayed tests spaced practice consistently outperforms massed repetition. Combining it with short self-quizzes gives the clearest feedback on what still needs work.',
    questions:[
      {q:'Why does spaced practice work better than rereading?',options:['It is faster to complete','It uses effortful retrieval before memories fade','It removes the need for an exam','It creates more highlighted notes'],answer:1},
      {q:'What is a typical spacing sequence suggested?',options:['Day 1, 2 days later, 1 week later, before exam','Every 10 minutes for one hour','Only the night before','Once a month with no review'],answer:0},
      {q:'Why do learners sometimes misjudge spaced practice?',options:['It feels harder and less fluent immediately','It requires no effort','It only works for math','It always takes less time'],answer:0}
    ]
  }
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function wordCount(text){const s=String(text||'').trim();return s?s.split(/\s+/).length:0;}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}
function paceOf(wpm){if(wpm<150)return 'Slow / careful';if(wpm<=250)return 'Average';if(wpm<=350)return 'Fast';return 'Very fast';}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Timed Reading Speed (WPM) Test & Fluency Tracker';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Measure your reading speed in words per minute with a built-in passage and three comprehension checks, or paste your own text. Track multiple sessions in a local log and export the results as CSV. Everything runs in your browser — no account, no upload, no ads.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const setup=document.createElement('div'); setup.style.cssText=cardStyle; setup.appendChild(sectionTitle('1. Choose a Passage'));
  const sel=makeSelect('Built-in passage','wpm-passage',PASSAGES.map(function(p,i){return {value:String(i),label:p.title+(i===0?' (default)':''),selected:i===0};}).concat([{value:'custom',label:'Custom text (paste below)'}]));
  setup.appendChild(sel.wrap);
  const customWrap=document.createElement('div'); customWrap.style.display='none';
  const cLab=document.createElement('label'); cLab.style.cssText=labelStyle+'margin-top:10px;'; cLab.setAttribute('for','wpm-custom'); cLab.textContent='Your passage (at least 40 words)';
  const customText=document.createElement('textarea'); customText.id='wpm-custom'; customText.rows=6; customText.style.cssText=inputStyle+'min-height:130px;resize:vertical;';
  customWrap.appendChild(cLab); customWrap.appendChild(customText); setup.appendChild(customWrap);
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;';
  const startBtn=document.createElement('button'); startBtn.type='button'; startBtn.style.cssText=btnPrimary; startBtn.textContent='Start Reading Test';
  const finishBtn=document.createElement('button'); finishBtn.type='button'; finishBtn.style.cssText=btnPrimary; finishBtn.textContent="I've Finished Reading"; finishBtn.disabled=true;
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset Test';
  actionRow.appendChild(startBtn); actionRow.appendChild(finishBtn); actionRow.appendChild(resetBtn); setup.appendChild(actionRow);
  const timerLine=document.createElement('div'); timerLine.style.cssText='margin-top:12px;font-size:0.9rem;font-weight:700;color:var(--text);'; timerLine.textContent='Elapsed: 0.0 s · Live pace: — WPM';
  setup.appendChild(timerLine); root.appendChild(setup);

  const passageCard=document.createElement('div'); passageCard.style.cssText=cardStyle; passageCard.appendChild(sectionTitle('2. Read the Passage'));
  const pTitle=document.createElement('div'); pTitle.style.cssText='font-size:0.95rem;font-weight:700;color:var(--text);margin-bottom:8px;'; passageCard.appendChild(pTitle);
  const pBody=document.createElement('div'); pBody.style.cssText='font-size:1rem;line-height:1.85;color:var(--text);background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:16px;'; passageCard.appendChild(pBody);
  const pMeta=document.createElement('div'); pMeta.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:8px;'; passageCard.appendChild(pMeta); root.appendChild(passageCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('3. Test Result'));
  const resultGrid=makeGrid('175px'); resultCard.appendChild(resultGrid);
  const quizWrap=document.createElement('div'); quizWrap.style.cssText='margin-top:14px;'; resultCard.appendChild(quizWrap); root.appendChild(resultCard);

  const logCard=document.createElement('div'); logCard.style.cssText=cardStyle; logCard.appendChild(sectionTitle('4. Session Log & Export'));
  const logRow=document.createElement('div'); logRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;';
  const saveBtn=document.createElement('button'); saveBtn.type='button'; saveBtn.style.cssText=btnPrimary; saveBtn.textContent='Save Session to Log'; saveBtn.disabled=true;
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download Session CSV';
  const clearLogBtn=document.createElement('button'); clearLogBtn.type='button'; clearLogBtn.style.cssText=btnSecondary; clearLogBtn.textContent='Clear Log';
  logRow.appendChild(saveBtn); logRow.appendChild(csvBtn); logRow.appendChild(clearLogBtn); logCard.appendChild(logRow);
  const logWrap=document.createElement('div'); logWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.84rem;min-width:520px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Time','Passage','Words','Seconds','WPM','Pace','Comprehension'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); logWrap.appendChild(table); logCard.appendChild(logWrap);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); logCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; logCard.appendChild(msg);
  const disclaimer=document.createElement('div'); disclaimer.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:10px;'; disclaimer.textContent='WPM here is passage words divided by elapsed minutes, a standard silent-reading measure. Average adult silent reading is roughly 200-250 WPM, but speed varies with text difficulty and purpose. Comprehension checks are brief self-assessments, not a clinical or diagnostic reading test.';
  logCard.appendChild(disclaimer); root.appendChild(logCard);

  let active=null, timerId=null, startAt=0, current=null, sessions=[];
  function currentPassage(){
    if(sel.select.value==='custom') return {title:'Custom passage',text:customText.value.trim(),questions:[]};
    return PASSAGES[parseInt(sel.select.value,10)||0];
  }
  function showPassage(){
    const p=currentPassage();
    pTitle.textContent=p.title;
    pBody.textContent=p.text||'Paste a passage of at least 40 words above.';
    pMeta.textContent=wordCount(p.text)+' words · '+(p.questions.length?'3 comprehension questions':'no comprehension questions for custom text');
    customWrap.style.display=sel.select.value==='custom'?'block':'none';
  }
  function setCards(cards){
    resultGrid.textContent='';
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.05rem;font-weight:800;color:'+(c.color||'var(--text)')+';word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);resultGrid.appendChild(box);});
  }
  function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
  function startTest(){
    const p=currentPassage(), wc=wordCount(p.text);
    if(wc<40){msg.style.color='#dc2626';msg.textContent='Please choose a built-in passage or paste at least 40 words.';return;}
    stopTimer();
    active={passage:p,words:wc}; current=null; quizWrap.textContent=''; saveBtn.disabled=true;
    startAt=Date.now();
    startBtn.disabled=true; finishBtn.disabled=false;
    timerId=setInterval(function(){
      const secs=(Date.now()-startAt)/1000;
      const live=secs>0.2?(wc/(secs/60)):0;
      timerLine.textContent='Elapsed: '+secs.toFixed(1)+' s · Live pace: '+Math.round(live)+' WPM';
      progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Reading in progress…';
    },150);
    timerLine.textContent='Elapsed: 0.0 s · Read the passage, then click "I\'ve Finished Reading".';
    msg.style.color='#16a34a'; msg.textContent='Timer started. Read carefully — speed without comprehension is not fluency.';
  }
  function renderQuiz(p){
    quizWrap.textContent='';
    if(!p.questions.length){const n=document.createElement('div');n.style.cssText='font-size:0.84rem;color:var(--muted);';n.textContent='Custom passages skip the comprehension quiz; your WPM result is still saved to the session log.';quizWrap.appendChild(n);return;}
    const h=document.createElement('div');h.style.cssText='font-size:0.9rem;font-weight:700;color:var(--text);margin-bottom:10px;';h.textContent='Comprehension Check (3 questions)';quizWrap.appendChild(h);
    p.questions.forEach(function(q,qi){
      const box=document.createElement('div');box.style.cssText='margin-bottom:12px;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);';
      const qh=document.createElement('div');qh.style.cssText='font-size:0.86rem;font-weight:700;color:var(--text);margin-bottom:8px;';qh.textContent=(qi+1)+'. '+q.q;box.appendChild(qh);
      q.options.forEach(function(opt,oi){
        const lab=document.createElement('label');lab.style.cssText='display:flex;align-items:flex-start;gap:8px;font-size:0.84rem;color:var(--text);padding:5px 0;cursor:pointer;';
        const radio=document.createElement('input');radio.type='radio';radio.name='wpm-q-'+qi;radio.value=String(oi);radio.style.cssText='margin-top:3px;accent-color:var(--accent,#2563eb);';
        radio.addEventListener('change',function(){grade();});
        const sp=document.createElement('span');sp.textContent=opt;lab.appendChild(radio);lab.appendChild(sp);box.appendChild(lab);
      });
      quizWrap.appendChild(box);
    });
  }
  function grade(){
    if(!active||!current) return;
    let correct=0, answered=0;
    active.passage.questions.forEach(function(q,qi){
      const checked=quizWrap.querySelector('input[name="wpm-q-'+qi+'"]:checked');
      if(checked){answered++;if(parseInt(checked.value,10)===q.answer)correct++;}
    });
    current.correct=correct; current.answered=answered;
    const acc=active.passage.questions.length?Math.round(correct/active.passage.questions.length*100):null;
    renderResult();
  }
  function renderResult(){
    if(!current) return;
    const c=current;
    const cards=[
      {label:'Words read',value:String(c.words)},
      {label:'Elapsed time',value:c.secs.toFixed(1)+' s'},
      {label:'Reading speed',value:Math.round(c.wpm)+' WPM',color:'#16a34a'},
      {label:'Pace',value:paceOf(c.wpm)},
      {label:'Comprehension',value:c.acc===null?'Not applicable':(c.correct+' / '+c.total+' ('+c.acc+'%)'),color:c.acc===null?'var(--text)':(c.acc>=67?'#16a34a':'#d97706')},
      {label:'Comprehension-adjusted',value:c.acc===null?'—':Math.round(c.wpm*(c.acc/100))+' WPM'}
    ];
    setCards(cards);
  }
  function finishTest(){
    if(!active||!timerId) return;
    const secs=Math.max(0.5,(Date.now()-startAt)/1000);
    stopTimer();
    const wpm=active.words/(secs/60);
    const total=active.passage.questions.length;
    current={title:active.passage.title,words:active.words,secs,wpm,pace:paceOf(wpm),total,correct:0,answered:0,acc:total?0:null};
    startBtn.disabled=false; finishBtn.disabled=true; saveBtn.disabled=false;
    timerLine.textContent='Elapsed: '+secs.toFixed(1)+' s · Final pace: '+Math.round(wpm)+' WPM';
    progressWrap.style.display='block'; progressBar.style.width='100%'; progressLabel.textContent='Progress: 100% — reading complete';
    renderQuiz(active.passage);
    renderResult();
    msg.style.color='#16a34a'; msg.textContent=total?'Test complete. Answer the comprehension questions to refine your fluency score, then save the session.':'Test complete. Save the session to your local log.';
  }
  function renderLog(){
    tbody.textContent='';
    sessions.forEach(function(s){
      const tr=document.createElement('tr');
      [s.time,s.title,String(s.words),s.secs.toFixed(1),String(Math.round(s.wpm)),s.pace,s.acc===null?'—':s.acc+'%'].forEach(function(txt){
        const td=document.createElement('td');td.style.cssText='padding:8px;border-bottom:1px solid var(--border);color:var(--text);';td.textContent=txt;tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    runProgress(function(){
      const lines=[];
      lines.push(['Timed Reading Speed (WPM) Session Log'].map(escCsv).join(','));
      lines.push('');
      lines.push(['Time','Passage','Words','Seconds','WPM','Pace','Comprehension (%)'].map(escCsv).join(','));
      sessions.forEach(function(s){lines.push([s.time,s.title,s.words,s.secs.toFixed(1),Math.round(s.wpm),s.pace,s.acc===null?'':s.acc].map(escCsv).join(','));});
      if(!sessions.length) lines.push(['No sessions saved yet'].map(escCsv).join(','));
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='reading-wpm-sessions.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      msg.style.color='#16a34a'; msg.textContent='Session CSV downloaded (100%).';
    });
  }
  function resetTest(){
    stopTimer(); active=null; current=null;
    startBtn.disabled=false; finishBtn.disabled=true; saveBtn.disabled=true;
    timerLine.textContent='Elapsed: 0.0 s · Live pace: — WPM';
    resultGrid.textContent=''; quizWrap.textContent='';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%';
    msg.style.color='var(--muted)'; msg.textContent='Test reset. Choose a passage and click Start Reading Test.';
  }
  sel.select.addEventListener('change',function(){showPassage();resetTest();});
  customText.addEventListener('input',function(){showPassage();resetTest();});
  startBtn.addEventListener('click',startTest);
  finishBtn.addEventListener('click',finishTest);
  saveBtn.addEventListener('click',function(){
    if(!current) return;
    sessions.push({time:new Date().toLocaleString(),title:current.title,words:current.words,secs:current.secs,wpm:current.wpm,pace:current.pace,acc:current.acc});
    renderLog(); msg.style.color='#16a34a'; msg.textContent='Session saved locally ('+sessions.length+' total). Nothing is uploaded.';
  });
  csvBtn.addEventListener('click',downloadCsv);
  clearLogBtn.addEventListener('click',function(){sessions=[];renderLog();msg.style.color='var(--muted)';msg.textContent='Session log cleared.';});
  resetBtn.addEventListener('click',resetTest);
  showPassage(); setCards([{label:'Status',value:'Ready to start'}]); renderLog();
  container.appendChild(root);
}
