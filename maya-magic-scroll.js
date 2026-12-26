/* ToolsMaya V7: scroll reveal, safe for dynamically rendered cards. */
(()=>{'use strict';
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const targets='.tool-card,.tool-tile,.category-card,.blog-card,.article-card,.related-tool-card,.feature-card,.faq-item,.section-card,.tool-section,.blog-section,article section,main > section,.tools-grid > *, .tool-grid > *, .blog-grid > *';
let io;const seen=new WeakSet();
function attach(root=document){
 if(!io)return;
 const nodes=[];
 if(root.nodeType===1&&root.matches?.(targets))nodes.push(root);
 root.querySelectorAll?.(targets).forEach(n=>nodes.push(n));
 for(const el of nodes){
  if(seen.has(el)||el.closest('.hs-window,.hs-stage,[role="dialog"],[hidden]'))continue;
  seen.add(el);
  const r=el.getBoundingClientRect();
  if(r.top<innerHeight+30&&r.bottom>-30)el.classList.add('maya-revealed');
  el.classList.add('maya-reveal');
  io.observe(el);
 }
}
function init(){
 if(motion.matches||!('IntersectionObserver'in window))return;
 io=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.isIntersecting){
    e.target.classList.add('maya-revealed');
    io.unobserve(e.target); // Reveal exactly once per page load; glow styles remain active.
   }
  }
 },{threshold:0.025,rootMargin:'40px 0px 40px 0px'});
 attach();
 const mo=new MutationObserver(records=>{
  for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)attach(n);
 });
 mo.observe(document.body,{subtree:true,childList:true});
 motion.addEventListener?.('change',()=>{if(motion.matches){io.disconnect();document.querySelectorAll('.maya-reveal').forEach(e=>e.classList.add('maya-revealed'));}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
