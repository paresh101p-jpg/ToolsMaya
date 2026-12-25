// Research inputs only. Trends are not monthly traffic or search volume.
const urls=['https://trends.google.com/trending/rss?geo=US','https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-US&gl=US&ceid=US:en'];
let passes=0;
for(const url of urls){
  try{
    const res=await fetch(url,{signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw Error('HTTP '+res.status);
    const xml=await res.text();
    const headlines=[...xml.matchAll(/<item\b[\s\S]*?<title>([\s\S]*?)<\/title>/gi)].slice(0,20).map(m=>m[1].replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').trim());
    if(!headlines.length)throw Error('No titles');
    console.log(JSON.stringify({source:url,checkedAt:new Date().toISOString(),meaning:'Research signals only; independent keyword and feature verification required',headlines},null,2));passes++;
  }catch(e){console.error('Unavailable: '+url+' '+e.message);}
}
if(!passes)process.exitCode=1;
