import {absolute, clean, normalize} from './source.mjs';

export function discoverPaperIndexPage(calendarHtml) {
 const href=calendarHtml.match(/href=["']([^"']*\/loc\/sydney\/papers\.html)["']/)?.[1];
 if(!href)throw new Error('Official Sydney paper-index link is missing.');
 return absolute(href);
}
export function discoverPaperSources(html) {
 const urls=[...html.matchAll(/["']([^"']+\.json)["']/g)].map(m=>absolute(m[1]));
 const index=urls.find(u=>u.endsWith('-orals-posters.json'));
 const abstracts=urls.find(u=>u.endsWith('-abstracts.json'));
 if(!index||!abstracts)throw new Error('Official paper-index source links are missing.');
 return {index,abstracts};
}
const secure=url=>{try{return new URL(url).protocol==='https:'?url:null;}catch{return null;}};
export function enrichFromPaperIndex(events,index,abstracts,sources) {
 if(!Array.isArray(index.results)||index.results.length<1000||index.next||index.results.length!==index.count)throw new Error('Incomplete official paper index; retaining prior dataset.');
 if(!abstracts||Array.isArray(abstracts)||typeof abstracts!=='object'||Object.keys(abstracts).length<1000)throw new Error('Incomplete official abstract index.');
 const byId=new Map(index.results.map(r=>[String(r.id),r]));
 const byTitle=new Map();
 for(const row of index.results.filter(r=>r.eventtype==='Poster'&&/^Sydney /.test(r.session||''))){
  const key=normalize(row.name);byTitle.set(key,byTitle.has(key)?null:row);
 }
 let matched=0;
 for(const e of events){
  let row=byId.get(e.officialUrl.match(/\/(\d+)\/?$/)?.[1]);
  if(!row||normalize(row.name)!==normalize(e.title))row=e.type==='Oral'?byTitle.get(normalize(e.title)):null;
  if(!row)continue;
  if(/^(Paris|Atlanta) /.test(row.session||''))throw new Error(`Conflicting conference site in paper index: ${e.id}`);
  const people=(row.authors||[]).map(a=>clean(a.fullname)).filter(Boolean);
  if(people.length)e.people=people;
  if(!e.description&&typeof abstracts[String(row.id)]==='string')e.description=clean(abstracts[String(row.id)]);
  e.paperUrl ||= secure(row.paper_url);
  e.projectUrl ||= secure(row.url);
  if(e.type==='Poster'&&row.poster_position)e.poster=clean(row.poster_position).replace(/^#/, '');
  e.paperIndexChecked=true;
  for(const source of sources)if(!e.sources.some(s=>s.url===source.url))e.sources.push(source);
  matched++;
 }
 return {paperIndexMatched:matched,authorRecords:events.filter(e=>e.people.length).length,abstractRecords:events.filter(e=>e.description).length};
}
