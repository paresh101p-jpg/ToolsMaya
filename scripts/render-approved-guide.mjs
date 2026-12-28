// Render only the approved article; preserve surrounding site chrome and related cards.
import assert from 'node:assert/strict';
import {escapeHtml as e,renderEditorialBody} from './editorial-content.mjs';
const SITE='https://toolsmaya.com';
const jsonld=o=>'<script type="application/ld+json">'+JSON.stringify(o).replace(/</g,'\\u003c')+'</script>';
const count=(s,re)=>[...s.matchAll(re)].length;

export function guideStructureErrors(html,slug){
 const errors=[];
 for(const [label,open,close] of [
  ['article',/<article\b[^>]*>/gi,/<\/article\s*>/gi],
  ['H1',/<h1\b[^>]*>/gi,/<\/h1\s*>/gi],
  ['figure',/<figure\b[^>]*>/gi,/<\/figure\s*>/gi]
 ]){
  const a=count(html,open),b=count(html,close);
  if(a!==b||(label!=='figure'&&a!==1))errors.push(label+' tags are unbalanced or duplicated: '+a+' open, '+b+' close');
 }
 const article=html.match(/<article\b[^>]*>([\s\S]*?)<\/article\s*>/i)?.[1]??'';
 if(count(article,/<div data-editorial="verified-source">/g)!==1)errors.push('Expected one complete editorial body inside article');
 if(count(article,/<figure data-seo-hero\b/g)!==1)errors.push('Expected one hero inside article');
 const hero=article.match(/<figure data-seo-hero\b[\s\S]*?<\/figure>/i)?.[0]??'';
 if(!/width="1200"/.test(hero)||!/height="630"/.test(hero))errors.push('Hero must have 1200 x 630 dimensions');
 if(!article.includes('href="/?tool='+slug+'"'))errors.push('Visible tool link missing from article');
 if(!article.includes('href="/stories/'+slug+'"'))errors.push('Web Story link missing from article');
 return errors;
}

// Normalize all old hero copies, including legacy pages with two or more.
// Keep the approved body and unrelated figure/screenshot content untouched.
export function replaceGuideHero(html,figure){
 html=html.replace(/\s*<figure\b[^>]*\bdata-seo-hero\b[^>]*>[\s\S]*?<\/figure>/gi,'');
 const marker=/<\/div>(\s*)<section>/;
 if(html.includes('<div data-editorial="verified-source">')){
  return html.replace('<div data-editorial="verified-source">',()=>figure+'\n      <div data-editorial="verified-source">');
 }
 if(marker.test(html))return html.replace(marker,(_,gap)=>'</div>\n\n      '+figure+gap+'<section>');
 return html.replace(/(<article\b[^>]*>)/,(_,open)=>open+'\n      '+figure);
}

export function renderApprovedGuide(html,slug,a,tool,images){
 assert.match(slug,/^[a-z0-9-]+$/);
 assert.equal(tool.slug,slug,'Wrong catalog entry');
 assert.equal(count(html,/<article\b[^>]*>/gi),1,'Expected one guide article in source shell');
 const opening=html.match(/<article\b[^>]*>/i);
 const end=html.lastIndexOf('</article>');
 assert.ok(opening&&end>opening.index,'Missing article shell');
 const canonical=SITE+'/blog/'+slug,toolURL=SITE+'/?tool='+slug;
 const body=renderEditorialBody(a);
 const article=opening[0]+'\n      <div>\n        <span class="badge-local">'+e(tool.category||'Tools Maya')+'</span>\n        <h1 style="margin:12px 0 6px;font-size:1.8rem;">'+e(a.headline)+'</h1>\n        <p style="color:var(--muted);font-size:0.9rem;margin-bottom:14px;">Last updated: '+e(a.updated)+'</p>\n        <a href="/?tool='+slug+'" class="btn-primary" style="display:inline-block;text-decoration:none;" data-open-tool="'+slug+'">Open '+e(tool.name)+' &rarr;</a>\n      </div>\n      <figure data-seo-hero style="margin:0;">\n        <img src="'+e(images.display)+'" alt="'+e(tool.name)+' preview" width="1200" height="630" loading="eager" fetchpriority="high" decoding="async" style="width:100%;height:auto;border-radius:12px;border:1px solid var(--border-outer);" />\n      </figure>\n      '+body+'\n      <section style="margin-top:20px;padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(14,165,233,0.15));border:1px solid rgba(125,211,252,0.35);display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">\n        <div><strong style="font-size:1.05rem;display:block;margin-bottom:4px;">📱 View Interactive Web Story</strong><span style="font-size:0.9rem;opacity:0.85;">Explore a visual walkthrough of '+e(tool.name)+'.</span></div>\n        <a href="/stories/'+slug+'" style="padding:10px 18px;border-radius:999px;background:#3b82f6;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap;">Open Web Story →</a>\n      </section>\n    </article>';
 // Slice/concatenate, not String.replace with a constructed replacement. Dollar
 // amounts ($1, $2, $&, $10, etc.) must remain literal, never regex substitutions.
 html=html.slice(0,opening.index)+article+html.slice(end+'</article>'.length);
 const head=html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
 assert.ok(head,'Missing guide head');
 let h=head.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi,'');
 function insert(tag){h=h.replace('</head>',()=>'\n  '+tag+'\n</head>');}
 const faq={'@context':'https://schema.org','@type':'FAQPage',mainEntity:a.faqs.map(([q,ans])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:ans}}))};
 let articleSchema=false,faqSchema=false;
 h=h.replace(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,raw)=>{
  const obj=JSON.parse(raw);
  if(obj['@type']==='Article'){
   if(articleSchema)return '';
   articleSchema=true;
   return jsonld({...obj,headline:a.headline,description:a.description,datePublished:a.published,dateModified:a.updated,image:[images.meta],mainEntityOfPage:{'@type':'WebPage','@id':canonical}});
  }
  if(obj['@type']==='FAQPage'){
   if(faqSchema)return '';
   faqSchema=true;return jsonld(faq);
  }
  if(obj['@type']==='SoftwareApplication')return jsonld({...obj,name:tool.name,description:tool.description,url:toolURL,image:images.meta});
  if(obj['@type']==='BreadcrumbList'&&Array.isArray(obj.itemListElement)){
   const last=obj.itemListElement.at(-1);if(last){last.name=tool.name;last.item=canonical;}
   return jsonld(obj);
  }
  return jsonld(obj);
 });
 if(!articleSchema)insert(jsonld({'@context':'https://schema.org','@type':'Article',headline:a.headline,description:a.description,datePublished:a.published,dateModified:a.updated,image:[images.meta],inLanguage:'en-US',author:{'@type':'Organization',name:'Tools Maya'},publisher:{'@type':'Organization',name:'Tools Maya',logo:{'@type':'ImageObject',url:SITE+'/Logo/logo.png'}},mainEntityOfPage:{'@type':'WebPage','@id':canonical}}));
 if(!faqSchema&&a.faqs.length)insert(jsonld(faq));
 insert('<title>'+e(a.title)+'</title>');
 h=h.replace(/<link\b[^>]*\brel="canonical"[^>]*>/gi,'');
 insert('<link rel="canonical" href="'+canonical+'" />');
 function meta(kind,key,value){
  assert.match(key,/^[a-z:_-]+$/);
  const re=new RegExp('<meta\\b[^>]*\\b'+kind+'="'+key+'"[^>]*>','gi');
  h=h.replace(re,'');
  insert('<meta '+kind+'="'+key+'" content="'+e(value)+'" />');
 }
 meta('name','description',a.description);
 for(const [k,v] of Object.entries({'og:title':a.title,'og:description':a.description,'og:url':canonical,'og:image':images.meta,'og:image:width':'1200','og:image:height':'630','og:image:alt':tool.name,'article:published_time':a.published+'T09:00:00Z','article:modified_time':a.updated+'T09:00:00Z'}))meta('property',k,v);
 for(const [k,v] of Object.entries({'twitter:title':a.title,'twitter:description':a.description,'twitter:image':images.meta,'twitter:image:alt':tool.name}))meta('name',k,v);
 h=h.replace(/\n[ \t]*\n(?:[ \t]*\n)*/g,'\n');
 html=html.replace(head,()=>h);
 assert.deepEqual(guideStructureErrors(html,slug),[],'Rendered guide structure invalid');
 assert.ok(html.includes(body),'Approved body changed during rendering');
 return html;
}
