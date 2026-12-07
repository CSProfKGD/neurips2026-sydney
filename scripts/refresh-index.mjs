// Refresh public logistics and paper metadata while retaining selectively checked details.
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {CALENDAR,parseCalendar} from './source.mjs';
import {discoverPaperIndexPage,discoverPaperSources,enrichFromPaperIndex} from './paper-index.mjs';
import {validateDataset} from './validate-data.mjs';
const cached=process.argv.includes('--from-cache'),dry=process.argv.includes('--dry-run');
await mkdir('.cache/paper-audit',{recursive:true});
async function source(url,name){
 if(cached){const item=JSON.parse(await readFile(`.cache/paper-audit/${name}.json`,'utf8'));if(item.url!==url)throw Error('Cached source URL mismatch');return item;}
 const response=await fetch(url,{signal:AbortSignal.timeout(45000)});if(!response.ok)throw Error(`HTTP ${response.status}: ${url}`);
 const item={url,retrievedAt:new Date().toISOString(),html:await response.text()};await writeFile(`.cache/paper-audit/${name}.json`,JSON.stringify(item));return item;
}
const old=JSON.parse(await readFile('data/conference.json','utf8')),editorial=JSON.parse(await readFile('data/editorial.json','utf8'));
const calendar=await source(CALENDAR,'calendar'),page=await source(discoverPaperIndexPage(calendar.html),'paper-page'),urls=discoverPaperSources(page.html);
const [index,abstracts]=await Promise.all([source(urls.index,'index'),source(urls.abstracts,'abstracts')]);
const aliases=JSON.parse(await readFile('data/id-aliases.json','utf8')).aliases;
const previous=new Map(old.events.map(e=>[e.id,e]));
const events=parseCalendar(calendar.html,calendar.retrievedAt).map(e=>{
 e.id=aliases[e.id]||e.id;const before=previous.get(e.id);if(!before)return e;
 return {...e,people:e.people.length?e.people:before.people,description:e.description||before.description,poster:e.poster||before.poster,paperUrl:e.paperUrl||before.paperUrl,projectUrl:e.projectUrl||before.projectUrl,bios:before.bios,detailChecked:before.detailChecked,sources:[...e.sources,...before.sources.filter(s=>![CALENDAR,urls.index,urls.abstracts].includes(s.url))]};
});
if(events.length<old.coverage.calendarEvents*.95)throw Error('Calendar is incomplete; retaining previous dataset');
const coverage=enrichFromPaperIndex(events,JSON.parse(index.html),JSON.parse(abstracts.html),[{url:urls.index,retrievedAt:index.retrievedAt},{url:urls.abstracts,retrievedAt:abstracts.retrievedAt}]);
const full=[...events,...editorial.events],ids=new Set(full.map(e=>e.id));
for(const r of editorial.recommendations)if(!ids.has(r.eventId))throw Error(`Recommendation missing from refreshed calendar: ${r.eventId}`);
const changes=events.flatMap(e=>{const b=previous.get(e.id);if(!b)return[];const fields=Object.fromEntries(['title','date','start','end','room','poster','parentId'].filter(k=>b[k]!==e[k]).map(k=>[k,{previous:b[k],current:e[k]}]));return Object.keys(fields).length?[{id:e.id,title:e.title,fields}]:[];});
const report={retrievedAt:calendar.retrievedAt,added:events.filter(e=>!previous.has(e.id)).map(e=>({id:e.id,title:e.title})),removed:old.events.filter(e=>!ids.has(e.id)).map(e=>({id:e.id,title:e.title})),changed:changes,manualDetailPagesReverified:false};
const next={...old,updatedAt:calendar.retrievedAt,processedAt:new Date().toISOString(),events:full,coverage:{...old.coverage,...coverage,calendarEvents:events.length,detailPagesChecked:events.filter(e=>e.detailChecked).length,authorRecords:full.filter(e=>e.people.length).length,abstractRecords:full.filter(e=>e.description).length,latestPublicRefresh:calendar.retrievedAt,limitations:[...old.coverage.limitations.filter(s=>!s.startsWith('Public calendar and paper metadata refreshed')),'Public calendar and paper metadata refreshed; authenticated workshop observations and older individual-detail checks were not reverified.']}};
validateDataset(next);await writeFile('.cache/paper-audit/refresh-delta.json',JSON.stringify(report,null,2));
if(dry){await writeFile('.cache/paper-audit/fresh-conference.json',JSON.stringify(next));}
else{await writeFile('data/conference.next.json',JSON.stringify(next));await rename('data/conference.next.json','data/conference.json');}
console.log(JSON.stringify({dryRun:dry,events:full.length,coverage,changed:changes.length,removed:report.removed}));
