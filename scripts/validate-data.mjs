import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export function validateDataset(data) {
  if(data.schemaVersion!==1 || data.location!=='Sydney' || data.timezone!=='Australia/Sydney') throw new Error('Unexpected dataset scope or schema.');
  if(!Number.isFinite(Date.parse(data.updatedAt))) throw new Error('Missing source retrieval timestamp.');
  const ids=new Set();
  for(const e of data.events) {
    if(!e.id || ids.has(e.id)) throw new Error(`Missing or duplicate event ID: ${e.id}`);
    ids.add(e.id);
    if(e.site!=='Sydney' || !e.sources.some(s=>s.url.includes('/loc/sydney/') || s.sydneyEvidence)) throw new Error(`Missing Sydney evidence: ${e.id}`);
    if(!/^2026-12-(0[6-9]|1[0-2])$/.test(e.date)) throw new Error(`Invalid conference date: ${e.id}`);
    if(!e.title || !e.type || !e.officialUrl || !Array.isArray(e.people)) throw new Error(`Incomplete record: ${e.id}`);
    for(const value of [e.start,e.end]) if(value!==null && (!Number.isInteger(value)||value<0||value>1440)) throw new Error(`Invalid time: ${e.id}`);
    if(e.start!==null && e.end!==null && e.end<=e.start) throw new Error(`Invalid interval: ${e.id}`);
    for(const url of [e.officialUrl,e.projectUrl,e.paperUrl,...e.sources.map(s=>s.url)].filter(Boolean)) if(new URL(url).protocol!=='https:') throw new Error(`Insecure URL: ${e.id}`);
    for(const s of e.sources) if(!Number.isFinite(Date.parse(s.retrievedAt))) throw new Error(`Missing source timestamp: ${e.id}`);
  }
  for(const e of data.events) if(e.parentId&&!ids.has(e.parentId)) throw new Error(`Missing parent: ${e.id}`);
  for(const [field,count] of [['authorRecords',data.events.filter(e=>e.people.length).length],['abstractRecords',data.events.filter(e=>e.description).length]]) {
    if(data.coverage?.[field]!==undefined&&data.coverage[field]!==count)throw new Error(`Incorrect search coverage count: ${field}`);
  }
  return true;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const data=JSON.parse(await readFile(new URL('../data/conference.json',import.meta.url),'utf8'));
  validateDataset(data);
  const editorial=JSON.parse(await readFile(new URL('../data/editorial.json',import.meta.url),'utf8'));
  const ids=new Set(data.events.map(e=>e.id));
  for(const r of editorial.recommendations) {
    if(!ids.has(r.eventId) || !r.reason || !r.topics.length || !['Must see','Highly recommended','Worth exploring'].includes(r.priority)) throw new Error(`Invalid recommendation: ${r.eventId}`);
  }
  console.log(`Validated ${data.events.length} Sydney events and ${editorial.recommendations.length} editorial recommendations.`);
}
