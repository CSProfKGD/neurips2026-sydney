import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { CALENDAR, parseCalendar, parseDetail, normalize } from './source.mjs';
import { validateDataset } from './validate-data.mjs';
import {discoverPaperIndexPage,discoverPaperSources,enrichFromPaperIndex} from './paper-index.mjs';

const root = new URL('../', import.meta.url);
const cache = new URL('.cache/sources/', root);
await mkdir(cache, {recursive:true});
const offline = process.argv.includes('--offline');
const now = new Date().toISOString();
async function get(url) {
  const key = new URL(`${createHash('sha256').update(url).digest('hex')}.json`, cache);
  const previous = await readFile(key, 'utf8').then(JSON.parse).catch(()=>null);
  if (previous && (offline || Date.now() - Date.parse(previous.retrievedAt) < 6 * 3600000)) return previous;
  if (offline) throw new Error(`No cached source: ${url}`);
  let failure;
  for(let attempt=0; attempt<3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000), headers:{'User-Agent':'NeurIPS-Sydney-Companion/1.0 (personal conference planner)'} });
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
      const value = {html:await response.text(), retrievedAt:new Date().toISOString()};
      await writeFile(key,JSON.stringify(value)); return value;
    } catch(error) { failure=error; }
  }
  throw failure;
}
const calendar = await get(CALENDAR);
const events = parseCalendar(calendar.html,calendar.retrievedAt);
const aliases=JSON.parse(await readFile(new URL('data/id-aliases.json',root),'utf8')).aliases;
for(const event of events)event.id=aliases[event.id]||event.id;
const paperPage=await get(discoverPaperIndexPage(calendar.html));
const paperUrls=discoverPaperSources(paperPage.html);
const [paperIndex,abstractIndex]=await Promise.all([get(paperUrls.index),get(paperUrls.abstracts)]);
const editorial = JSON.parse(await readFile(new URL('data/editorial.json',root),'utf8'));
const overrides = new Map(editorial.recommendations.map(r=>[r.eventId,r]));
const candidate = /world model|3d|4d|video|vision.language|multimodal|mechanistic|interpretability|gaussian splat|reconstruction|spatial|visual reasoning|representation learning|diffusion|generative/i;
const posters = events.filter(e=>e.type==='Poster' && candidate.test(e.title));
// Discovery terms select source pages to inspect. They do not assign recommendations.
const selectedPosterIds = new Set([
  ...(editorial.discoveryIds || []),
  ...posters.filter(e=>overrides.has(e.id)).map(e=>e.id),
  ...['2026-12-08','2026-12-09','2026-12-10'].flatMap(day=>posters.filter(e=>e.date===day).slice(0,45).map(e=>e.id)),
]);
const oralTitles = new Set(events.filter(e=>e.type==='Oral').map(e=>normalize(e.title)));
const sessionTypes=['Poster session','Oral session','Education','Reproducibility'];
const details = events.filter(e=> (!e.parentId && !sessionTypes.includes(e.type)) || selectedPosterIds.has(e.id) || (e.type==='Poster' && (overrides.has(e.id) || oralTitles.has(normalize(e.title)))));
let completed=0;
const errors=[];
const restricted=[];
const queue = [...details];
await Promise.all(Array.from({length:5},async()=>{
  while(queue.length) {
    const event=queue.shift();
    try {
      const source=await get(event.officialUrl);
      const detail=parseDetail(source.html);
      if(normalize(event.title)!==normalize(detail.title)) throw new Error('Detail title does not match calendar title');
      Object.assign(event,{people:detail.people,description:detail.description,poster:detail.poster,projectUrl:detail.projectUrl,paperUrl:detail.paperUrl,bios:detail.bios,detailChecked:true});
      if(detail.room) event.room=detail.room;
      event.sources.push({url:event.officialUrl,retrievedAt:source.retrievedAt});
      if(detail.startIso && detail.endIso) {
        const local=iso=>new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Sydney',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(iso)).split(':').map(Number);
        const [sh,sm]=local(detail.startIso),[eh,em]=local(detail.endIso);
        event.start=sh*60+sm; event.end=eh*60+em; event.timingNote=null;
      }
    } catch(error) {
      if(String(error).includes('Registration required')) { restricted.push(event.id); event.detailAccess='registration required'; }
      else errors.push({eventId:event.id,message:String(error)});
    }
    completed++; if(completed%30===0) console.log(`Checked ${completed}/${details.length} detail pages`);
  }
}));
// Match oral titles to the independently scheduled poster for authors and abstract,
// preserving the oral's official timing, room, ID, and source session.
const paperByTitle=new Map(events.filter(e=>e.type==='Poster' && e.detailChecked).map(e=>[normalize(e.title),e]));
for(const e of events.filter(e=>e.type==='Oral')) {
  const paper=paperByTitle.get(normalize(e.title));
  if(paper) Object.assign(e,{people:paper.people,description:paper.description,paperUrl:paper.paperUrl,projectUrl:paper.projectUrl,sources:[...e.sources,...paper.sources.slice(1)],detailChecked:true});
}
const paperCoverage=enrichFromPaperIndex(events,JSON.parse(paperIndex.html),JSON.parse(abstractIndex.html),[
 {url:paperUrls.index,retrievedAt:paperIndex.retrievedAt},
 {url:paperUrls.abstracts,retrievedAt:abstractIndex.retrievedAt},
]);
const additions = editorial.events || [];
for (const e of [...events,...additions]) {
  const r=overrides.get(e.id); if(r) e.topics=r.topics;
}
const dataset={schemaVersion:1,updatedAt:calendar.retrievedAt,processedAt:now,timezone:'Australia/Sydney',location:'Sydney',sourceUrl:CALENDAR,events:[...events,...additions],coverage:{...paperCoverage,authorRecords:[...events,...additions].filter(e=>e.people.length).length,abstractRecords:[...events,...additions].filter(e=>e.description).length,calendarEvents:events.length,detailPagesChecked:events.filter(e=>e.detailChecked).length,detailPagesAttempted:details.length,restrictedDetailPages:restricted.length,refreshErrors:errors,limitations:['Recommendations are an editorial shortlist, not a review of every accepted paper.','All Sydney calendar titles are searchable. Authors and abstracts come from the official paper index and inspected detail pages; some non-paper event details remain unavailable.','Some official detail pages and workshop agendas require conference registration. Their public calendar facts remain available.','Workshop speaker agendas are selectively reviewed on organizer websites; check linked agendas for changes.','No walking times or poster visit durations are estimated.']}};
await writeFile(new URL('.cache/refresh-report.json',root),JSON.stringify({errors},null,2));
validateDataset(dataset);
if(errors.length>Math.max(8,details.length*0.1)) throw new Error(`${errors.length} detail pages failed; retaining prior published data.`);
await mkdir(new URL('data/',root),{recursive:true});
const target=new URL('data/conference.json',root),staging=new URL('data/conference.next.json',root);
await writeFile(staging,JSON.stringify(dataset));
await rename(staging,target);
console.log(`Saved ${dataset.events.length} Sydney events; ${dataset.coverage.detailPagesChecked} enriched records. ${errors.length} detail errors.`);
