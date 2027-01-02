import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Run the actual DOM chart renderer in a minimal isolated fixture. Chromium
// portal tests separately exercise hover, touch, keyboard and real layout.
class Element{
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.listeners={};this.style={};this.dataset={};this.hidden=false;this.textContent='';this.clientWidth=320;this.offsetWidth=171;}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(k,v){this.attrs[k]=String(v);}
  addEventListener(k,fn){this.listeners[k]=fn;}
  getBoundingClientRect(){return {left:0,width:320};}
  emit(k,event={}){this.listeners[k]?.(event);}
  text(){return this.textContent+this.children.map(c=>c.text()).join('');}
}
const host=new Element('div'),document={activeElement:null,createElementNS:(_,tag)=>new Element(tag)},create=(tag,text,cls)=>{const e=new Element(tag);e.textContent=text??'';e.className=cls;return e;};
const source=fs.readFileSync('assets/js/admin-analytics.js','utf8'),snippet=source.slice(source.indexOf('  function chartBuckets('),source.indexOf('  let currentRange='));
const valid=x=>typeof x==='number'&&Number.isFinite(x),fmtNum=x=>valid(x)?Math.round(x).toLocaleString('en-US'):'—';
const context={document,create,$:()=>host,valid,fmtNum,formatDate:String};vm.runInNewContext(snippet,context);
const data=[['2027010100',3],['2027010102',0]],series=[{index:1,label:'Views',color:'#fff'}];
const buckets=context.chartBuckets(data,'2027010100','2027010103');
assert.equal(buckets.length,4);assert.equal(buckets[1][1],undefined);assert.equal(buckets[2][1],0);assert.equal(buckets[3][1],undefined);
context.chart('hourTrend',data,series,'24-hour views',{start:'2027010100',end:'2027010103',zone:'Asia/Kolkata'});
const viewport=host.children[0],svg=viewport.children[0],tip=viewport.children[1];assert.equal(tip.hidden,true);
svg.emit('pointermove',{pointerType:'mouse',clientX:52*320/680});assert.equal(tip.hidden,false);assert.match(tip.text(),/2027-01-01 00:00.*Asia\/Kolkata.*Views3/);
document.activeElement=viewport;viewport.emit('focus');viewport.emit('keydown',{key:'ArrowRight',preventDefault(){}});assert.match(tip.text(),/Not reported/);assert.match(viewport.attrs['aria-valuetext'],/Views: Not reported/);
viewport.emit('keydown',{key:'ArrowRight',preventDefault(){}});assert.match(viewport.attrs['aria-valuetext'],/Views: 0/);
viewport.emit('keydown',{key:'Escape'});assert.equal(tip.hidden,true);document.activeElement=null;
svg.emit('pointerdown',{pointerType:'touch',clientX:52*320/680});svg.emit('pointerleave');assert.equal(tip.hidden,false);assert.match(tip.text(),/Views3/);
viewport.emit('blur');assert.equal(tip.hidden,true);
context.chart('searchChart',[['2027-01-01',12,34,.35294,5]],[{index:1,label:'Clicks',color:'#fff'},{index:2,label:'Impressions',color:'#abc',plot:false},{index:3,label:'CTR',color:'#abc',plot:false,format:v=>(v*100).toFixed(2)+'%'},{index:4,label:'Avg. position',color:'#abc',plot:false,format:v=>v.toFixed(2)}],'search');
const search=host.children[0];search.emit('focus');assert.match(search.attrs['aria-valuetext'],/Clicks: 12.*Impressions: 34.*CTR: 35.29%.*Avg. position: 5.00/);
context.chart('empty',[],series,'empty');assert.match(host.children[0].textContent,/No trend data/);
console.log('PASS chart inspector: real plotted data, hourly gaps, exact zero, hover, touch, keyboard, accessible values, extra search metrics and empty data');
