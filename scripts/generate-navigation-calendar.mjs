// Builds a single-file Worker bundle from audited dates and existing admin
// catalog presentation metadata. Future recurring rules are an explicit
// allowlist; absence is intentional (never infer a future movable date).
import fs from 'node:fs';
import assert from 'node:assert/strict';
const worker='cloudflare/navigation-worker/worker.mjs';
const audit=JSON.parse(fs.readFileSync('cloudflare/navigation-worker/calendar-evidence-2027-2028.json','utf8'));
const studio=fs.readFileSync('assets/js/admin-festival-studio.js','utf8');
const marker=studio.slice(studio.indexOf('const FESTIVALS = ['),studio.indexOf('].map(([id,name,badge'));
const catalog=marker.split('\n').filter(x=>/^\s*\["/.test(x)).map(x=>JSON.parse(x.trim().replace(/,$/,'')));
const fixed=new Set('new_year_2027 new_years_day valentines_day womens_day earth_day environment_day pride_month yoga_day music_day friendship_day peace_day mental_health_day world_cancer_day world_water_day world_health_day world_book_day world_oceans_day world_chocolate_day world_emoji_day world_photography_day world_tourism_day world_teachers_day christmas_eve christmas groundhog_day st_patricks_usa cinco_de_mayo juneteenth canada_day july_4th brazil_indep mexico_indep halloween dia_muertos veterans_day republic_day_in independence_day_in epiphany orthodox_christmas burns_night may_day_eu bastille_day german_unity guy_fawkes st_nicholas boxing_day australia_day hinamatsuri songkran golden_week tanabata obon_jp kwanzaa winter_wonder pi_day book_day star_wars_day coffee_day space_week'.split(' '));
const rules=new Set('mothers_day fathers_day mlk_day presidents_day memorial_day labor_day thanksgiving easter_sunday mardi_gras kings_day_nl midsummer la_tomatina black_friday cyber_monday'.split(' '));
const byId=new Map(audit.records.map(r=>[r.id,r]));
assert.equal(catalog.length,118);assert.equal(byId.size,118);assert.equal(audit.records.length,118);
const seen=new Set();
const data=catalog.map(([id,name,badge,emoji,region,effectStyle,_oldStart,_oldEnd,primaryColor,palette])=>{
 const r=byId.get(id);assert.ok(r&&!seen.has(id),'Missing/duplicate '+id);seen.add(id);
 for(const x of [r.d27,r.d28])if(x!==null)assert.match(x,/^\d{2}-\d{2}(?:\/\d{2}-\d{2})?$/);
 if(fixed.has(id))assert.ok(r.d27&&r.d27===r.d28,'Fixed date mismatch '+id);
 return {id,name,badgeText:emoji+' '+badge,emoji,effectStyle,primaryColor,palette,d27:r.d27,d28:r.d28,status:r.status,source:r.source,note:r.note,rule:fixed.has(id)?'fixed':rules.has(id)?id:null};
});
assert.deepEqual([...byId.keys()].sort(),[...seen].sort());
const code='// BEGIN GENERATED CALENDAR\nconst CALENDAR_DATA='+JSON.stringify(data)+';\n// END GENERATED CALENDAR';
const original=fs.readFileSync(worker,'utf8');assert.equal(Number(original.match(/const CALENDAR_REVISION_MS=(\d+);/)?.[1]),Date.parse(audit.auditDate+'T00:00:00+05:30'),'Update explicit calendar revision to the audited date');
const updated=original.replace(/\/\/ BEGIN GENERATED CALENDAR[\s\S]*?\/\/ END GENERATED CALENDAR/,code);
assert.notEqual(updated.indexOf(code),-1);
if(process.argv.includes('--check'))assert.equal(original,updated,'Regenerate exact bundled Worker calendar');
else fs.writeFileSync(worker,updated);
console.log('PASS exact 118 calendar IDs, audited date source and conservative recurring rules');
