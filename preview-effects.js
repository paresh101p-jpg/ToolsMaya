// Shared HyperSpace NEON UI effects, drag-scroll and progressive reveal.
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const neonLayers=new WeakMap();
const actionTimers=new WeakMap();
// A real perimeter runner: two subtle strokes plus a bright leading edge.
// Temporary, non-interactive, and isolated from tool content and card rendering.
export function pulseNeon(target,opts={}){
  if(!target?.isConnected||!target.clientWidth||!target.clientHeight)return;
  const isCard=Boolean(opts.card);
  const dur=Number(opts.duration)||(isCard?1000:1950);
  if(getComputedStyle(target).position==='static')target.classList.add('hs-neon-host');
  const previousLayer=neonLayers.get(target);
  if(previousLayer){clearTimeout(previousLayer.timer);previousLayer.node.remove()}
  const svgNS='http://www.w3.org/2000/svg';
  const node=document.createElementNS(svgNS,'svg');
  node.classList.add('hs-neon-effect');
  if(isCard)node.classList.add('hs-neon-card');
  if(dur!==1950)node.style.setProperty('--hs-neon-dur',dur+'ms');
  node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
  const w=target.clientWidth,h=target.clientHeight;
  const inset=2;
  const radius=Math.max(0,Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius)||0,w/2,h/2)-inset);
  node.setAttribute('viewBox',`0 0 ${w} ${h}`);
  node.setAttribute('preserveAspectRatio','none');
  for(const kind of ['base','tail','aura','head']){
    const rect=document.createElementNS(svgNS,'rect');
    rect.setAttribute('x',String(inset));rect.setAttribute('y',String(inset));
    rect.setAttribute('width',String(Math.max(0,w-inset*2)));rect.setAttribute('height',String(Math.max(0,h-inset*2)));
    rect.setAttribute('rx',String(radius));rect.setAttribute('pathLength','100');
    rect.setAttribute('class','hs-neon-'+kind);node.append(rect);
  }
  target.append(node);
  const cleanup=()=>{node.remove();if(neonLayers.get(target)?.node===node){neonLayers.delete(target);target.classList.remove('hs-neon-host')}};
  const timer=setTimeout(cleanup,reduce.matches?950:dur+150);
  neonLayers.set(target,{node,timer});
}
export function pulseAction(target){
  if(!(target instanceof HTMLElement))return;
  clearTimeout(actionTimers.get(target));
  target.classList.remove('hs-action-neon');
  // Restart only this one intentional action, never the surrounding cards.
  void target.offsetWidth;
  target.classList.add('hs-action-neon');
  actionTimers.set(target,setTimeout(()=>target.classList.remove('hs-action-neon'),reduce.matches?950:2100));
}

// Native scroll remains intact. Grab scrolling activates only for deliberate
// mouse dragging of non-interactive surfaces, never during touch, text editing,
// drawing, selecting text, or native drag/drop.
const interactive='a,button,input,textarea,select,option,label,summary,[role="button"],[role="tab"],[role="slider"],[role="checkbox"],[role="switch"],[role="combobox"],[role="textbox"],[contenteditable]:not([contenteditable="false"]),[draggable="true"],canvas,svg,img,video,audio,iframe,embed,object,.tool-card[data-tool-slug],.card[onclick],.CodeMirror,.cm-editor,.monaco-editor,.ace_editor,[data-no-grab-scroll],[data-drag-handle],[data-draggable],.drag-handle,.sortable-handle,[class*="canvas-wrap"],[class*="drop-zone"],[class*="dropzone"]';
const scrollableStyle=/^(auto|scroll|overlay)$/;
function isTextAtPoint(x,y,target){
  if(getComputedStyle(target).userSelect==='none')return false;
  try{
    const caret=document.caretPositionFromPoint?.(x,y);
    const legacy=!caret?document.caretRangeFromPoint?.(x,y):null;
    const node=caret?.offsetNode||legacy?.startContainer;
    const offset=caret?.offset??legacy?.startOffset??0;
    if(node?.nodeType!==Node.TEXT_NODE||!node.textContent?.trim())return false;
    const start=Math.max(0,Math.min(offset,node.length-1));
    const range=document.createRange();
    range.setStart(node,start);range.setEnd(node,start+1);
    const r=range.getBoundingClientRect();
    return r.width>0&&r.height>0&&x>=r.left-3&&x<=r.right+3&&y>=r.top-2&&y<=r.bottom+2;
  }catch{return false}
}
function findScrollable(start,axis,delta){
  const root=document.scrollingElement;
  let fallback=null;
  for(let el=start;el&&el!==root&&el!==document.body;el=el.parentElement){
    const css=getComputedStyle(el),vertical=axis==='y';
    const max=vertical?el.scrollHeight-el.clientHeight:el.scrollWidth-el.clientWidth;
    const pos=vertical?el.scrollTop:el.scrollLeft;
    if(max>2&&scrollableStyle.test(vertical?css.overflowY:css.overflowX)){
      if(!fallback)fallback=el;
      if(delta<0?pos<max-1:pos>1)return el;
      if((vertical?css.overscrollBehaviorY:css.overscrollBehaviorX)==='contain'||
         (vertical?css.overscrollBehaviorY:css.overscrollBehaviorX)==='none')return el;
    }
  }
  if(!document.body.classList.contains('hs-open')&&root){
    const max=axis==='y'?root.scrollHeight-root.clientHeight:root.scrollWidth-root.clientWidth;
    if(max>2)return root;
  }
  return fallback;
}
let gesture=null,suppressClick=false;
function stopGrab(){
  const ended=gesture;gesture=null;
  if(ended?.active){
    suppressClick=true;
    try{if(ended.capture?.hasPointerCapture(ended.id))ended.capture.releasePointerCapture(ended.id)}catch{}
  }
  document.documentElement.classList.remove('hs-grab-scrolling');
}
document.addEventListener('pointerdown',e=>{
  suppressClick=false;
  if(e.pointerType!=='mouse'||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
  if(!(e.target instanceof Element)||e.target.closest(interactive))return;
  if(!e.altKey&&(window.getSelection()?.toString()||isTextAtPoint(e.clientX,e.clientY,e.target)))return;
  // No capture or prevention until the user actually drags; simple clicks work normally.
  gesture={id:e.pointerId,target:e.target,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,active:false,axis:null,scroller:null,capture:null};
},{passive:true});
document.addEventListener('pointermove',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  if(!(e.buttons&1)){stopGrab();return}
  if(!gesture.active){
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(Math.hypot(dx,dy)<7)return;
    const axis=Math.abs(dy)>=Math.abs(dx)?'y':'x';
    const primary=findScrollable(gesture.target,axis,axis==='y'?dy:dx);
    const secondaryAxis=axis==='y'?'x':'y';
    const secondary=!primary?findScrollable(gesture.target,secondaryAxis,secondaryAxis==='y'?dy:dx):null;
    if(!primary&&!secondary){gesture=null;return}
    gesture.axis=primary?axis:secondaryAxis;gesture.scroller=primary||secondary;gesture.active=true;
    document.documentElement.classList.add('hs-grab-scrolling');
    window.getSelection()?.removeAllRanges();
    try{gesture.scroller.setPointerCapture(e.pointerId);gesture.capture=gesture.scroller}catch{}
  }
  e.preventDefault();
  const delta=gesture.axis==='y'?e.clientY-gesture.lastY:e.clientX-gesture.lastX;
  if(gesture.axis==='y')gesture.scroller.scrollTop-=delta;
  else gesture.scroller.scrollLeft-=delta;
  gesture.lastX=e.clientX;gesture.lastY=e.clientY;
},{capture:true,passive:false});
document.addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId)stopGrab()},{capture:true});
document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)stopGrab()},{capture:true});
document.addEventListener('lostpointercapture',e=>{if(gesture?.id===e.pointerId)stopGrab()},{capture:true});
window.addEventListener('blur',stopGrab);
document.addEventListener('selectstart',e=>{if(gesture?.active)e.preventDefault()},{capture:true});
document.addEventListener('click',e=>{
  if(suppressClick&&e.detail>0){suppressClick=false;e.preventDefault();e.stopImmediatePropagation()}
},{capture:true});

// V6: progressive viewport reveal. Nothing is hidden before it intersects;
// each card/section gets just one short entrance on its first encounter.
if('IntersectionObserver' in window){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const selector=[
    '#tools-grid > .tool-card','#related-tools-grid > .tool-card','#home-latest-blogs > .tool-card',
    '#category-cards > .category-card','main .tools-grid > .tool-card','main .feature-card',
    'body[data-hyper-static] .grid > .card','body[data-hyper-static] main section',
    'body[data-hyper-static] main details','body[data-hyper-static] main section > h2','body[data-hyper-static] main section > h3',
    'body[data-hyper-static] main section > p','body[data-hyper-static] main section > ul','body[data-hyper-static] main section > ol',
    'body[data-hyper-static] .ext-card','body[data-hyper-static] .pr-card','body[data-hyper-static] .pr-cat-card',
    'body[data-hyper-static] article > section','body[data-hyper-static] article > figure',
    'body[data-hyper-static] article section > h2','body[data-hyper-static] article section > h3',
    'body[data-hyper-static] article section > p','body[data-hyper-static] article section > ul',
    'body[data-hyper-static] article section > ol','body[data-hyper-static] article section > details',
    '#tool-workspace section','#tool-workspace h2','#tool-workspace h3','#tool-workspace h4',
    '#tool-workspace .feature-card','#tool-workspace .tm-overview-box > div',
    '#tool-view > .tool-footer','#related-tools-wrap > h3','#tool-view .tm-reviews-box'
  ].join(',');
  const seen=new WeakSet(),tracked=new WeakSet(),pending=new Set(),keys=new Set(),running=new Map();
  let modalOpened=-Infinity;
  const isModal=el=>Boolean(el.closest('.hs-window'));
  const card=el=>el.matches('.tool-card,.category-card,.feature-card,.card,.ext-card,.pr-card,.pr-cat-card');
  const block=el=>el.matches('section,figure,details,.tool-footer,.tm-reviews-box,.tm-overview-box > div');
  const complex='input,select,textarea,canvas,video,iframe,[contenteditable]:not([contenteditable="false"]),[draggable="true"],.monaco-editor,.CodeMirror,.cm-editor,.ace_editor';
  const keyFor=el=>{
    if(!card(el))return '';
    const id=el.dataset.toolSlug||el.getAttribute('href')||
      (el.matches('.category-card')?el.querySelector('h3,.cat-card-title')?.textContent?.trim():'');
    return id?(isModal(el)?'related:':el.closest('#home-latest-blogs')?'latest:':'directory:')+id:'';
  };
  function mark(el,state){
    seen.add(el);pending.delete(el);observer.unobserve(el);
    const key=keyFor(el);if(key)keys.add(key);
    el.dataset.hsReveal=state;
  }
  function suitableGroup(el){
    return block(el)&&el.offsetHeight>18&&el.offsetHeight<=Math.min(innerHeight*.77,620)&&!el.querySelector(complex);
  }
  function parentGroup(el){
    // Do not compound motion in an article section and its descendants.
    for(let parent=el.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
      if(parent.matches('section,figure,details,.tm-overview-box > div')&&parent.matches(selector)&&suitableGroup(parent))return parent;
      if(parent.id==='tool-view'||parent.id==='tool-workspace'||parent.tagName==='MAIN')break;
    }
    return null;
  }
  function cancelEffect(el){
    const anim=running.get(el);if(anim){running.delete(el);anim.onfinish=null;anim.cancel()}
  }
  function play(el){
    const css=getComputedStyle(el);
    const opacity=Number(css.opacity);
    if(!Number.isFinite(opacity)||opacity<.35){mark(el,'seen');return}
    if(!el.animate||motion.matches||running.size>=8){mark(el,'seen');return}
    const big=card(el)||suitableGroup(el);
    const offset=big?12:7;
    const frames=[
      {opacity:opacity*.76,translate:'0 '+offset+'px'},
      {opacity:opacity*.98,translate:'0 2px',offset:.68},
      {opacity,translate:css.translate==='none'?'0 0':css.translate}
    ];
    if(card(el)){
      frames[0].scale='0.985';frames[1].scale='0.998';frames[2].scale=css.scale==='none'?'1':css.scale;
    }
    if(big){
      const base=css.boxShadow==='none'?'':css.boxShadow+', ';
      const rgb=document.documentElement.dataset.theme==='dark'?'86,231,212':'23,150,187';
      const glow=(line,blur)=>base+'0 0 0 1px rgba('+rgb+','+line+'), 0 0 17px rgba('+rgb+','+blur+')';
      frames[0].boxShadow=glow(0,0);frames[1].boxShadow=glow(.23,.18);frames[2].boxShadow=glow(0,0);
    }else if(/^H[1-4]$/.test(el.tagName)){
      const base=css.textShadow==='none'?'':css.textShadow+', ';
      const rgb=document.documentElement.dataset.theme==='dark'?'86,231,212':'23,150,187';
      frames[0].textShadow=base+'0 0 8px rgba('+rgb+',0)';
      frames[1].textShadow=base+'0 0 9px rgba('+rgb+',.20)';
      frames[2].textShadow=base+'0 0 8px rgba('+rgb+',0)';
    }
    mark(el,'played');
    if(card(el))pulseNeon(el,{duration:1000,card:true});
    try{
      const animation=el.animate(frames,{duration:big?560:440,easing:'cubic-bezier(.22,.75,.25,1)',fill:'none'});
      running.set(el,animation);
      animation.onfinish=()=>{if(running.get(el)===animation)running.delete(el)};
    }catch{ /* Content remains completely visible without animation support. */ }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const el=entry.target;
      if(!el.isConnected){pending.delete(el);tracked.delete(el);observer.unobserve(el);continue}
      if(seen.has(el)){pending.delete(el);observer.unobserve(el);continue}
      if(!entry.isIntersecting||entry.intersectionRect.height<=0||entry.intersectionRect.width<=0)continue;
      const inModal=isModal(el);
      if(!inModal&&document.body.classList.contains('hs-open'))continue;
      if(inModal&&(!document.querySelector('.hs-stage.is-visible')||document.querySelector('.hs-stage.is-minimizing')))continue;
      const css=getComputedStyle(el);
      if(css.visibility==='hidden'||css.display==='none')continue;
      if(keyFor(el)&&keys.has(keyFor(el))){mark(el,'seen');continue}
      // A popup already has its own 3D entrance. Only reveal content reached
      // later by scrolling; avoid reanimating the visible form on open.
      if(inModal&&performance.now()-modalOpened<430){mark(el,'seen');continue}
      if(block(el)&&!card(el)&&!suitableGroup(el)){mark(el,'seen');continue}
      if(parentGroup(el)){mark(el,'group');continue}
      if(el.contains(document.activeElement)&&document.activeElement!==document.body){mark(el,'seen');continue}
      play(el);
    }
  },{root:null,rootMargin:'0px 0px -32px 0px',threshold:0});
  function register(el){
    if(!(el instanceof HTMLElement)||tracked.has(el)||seen.has(el)||el.closest('.hs-neon-effect,.hs-overflow-menu,[hidden]'))return;
    tracked.add(el);
    const key=keyFor(el);
    if(key&&keys.has(key)){seen.add(el);el.dataset.hsReveal='seen';return}
    pending.add(el);observer.observe(el);
  }
  function scan(root){
    if(root instanceof HTMLElement&&root.matches(selector))register(root);
    root.querySelectorAll?.(selector).forEach(register);
  }
  // Observe only added elements; text-only updates and reveal attributes do not
  // rescan the directory or recreate any cards.
  let roots=new Set(),frame=0,removed=false;
  function flush(){
    frame=0;
    if(removed){for(const el of pending){if(!el.isConnected){pending.delete(el);tracked.delete(el);observer.unobserve(el)}}for(const el of running.keys())if(!el.isConnected)cancelEffect(el);removed=false}
    const batch=roots;roots=new Set();
    for(const root of batch)if(root.isConnected)scan(root);
  }
  const mutations=new MutationObserver(records=>{
    for(const record of records){
      for(const node of record.addedNodes)if(node instanceof HTMLElement)roots.add(node);
      for(const node of record.removedNodes)if(node instanceof HTMLElement)removed=true;
    }
    if((roots.size||removed)&&!frame)frame=requestAnimationFrame(flush);
  });
  function rearm(modal){
    for(const el of pending)if(el.isConnected&&isModal(el)===modal){observer.unobserve(el);observer.observe(el)}
  }
  function settle(modal){for(const el of running.keys())if(isModal(el)===modal)cancelEffect(el)}
  document.addEventListener('hs:opening',()=>{modalOpened=performance.now();settle(false);settle(true);requestAnimationFrame(()=>{scan(document);rearm(true)})});
  document.addEventListener('hs:closing',()=>settle(true));
  document.addEventListener('hs:closed',()=>{scan(document);rearm(false)});
  document.addEventListener('pointerdown',e=>{
    // If the user actually clicks while an animated block is rising, restore
    // its original hit area immediately; never trap clicks or edit input state.
    if(!(e.target instanceof Element))return;
    for(const el of running.keys())if(el.contains(e.target))cancelEffect(el);
  },{capture:true,passive:true});
  document.addEventListener('focusin',e=>{for(const el of running.keys())if(el.contains(e.target))cancelEffect(el)});
  motion.addEventListener?.('change',()=>{if(motion.matches)for(const el of running.keys())cancelEffect(el)});
  scan(document);
  mutations.observe(document.body,{childList:true,subtree:true});
}
