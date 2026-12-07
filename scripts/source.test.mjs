import {describe,it,expect} from 'vitest';
import {minutes,parseDetail,parseCalendar} from './source.mjs';
import {enrichFromPaperIndex,discoverPaperSources} from './paper-index.mjs';
import {validateDataset} from './validate-data.mjs';
import {readFileSync} from 'node:fs';
describe('official source ingestion',()=>{
 it('disambiguates noon, meridiem and afternoon session ranges',()=>{expect(minutes('noon')).toBe(720);expect(minutes('3:30 p.m.')).toBe(930);expect(minutes('5:00',930)).toBe(1020);expect(minutes('12 a.m.')).toBe(0);});
 it('reads both official detail templates without requiring a login',()=>{const modern='<h1 class="event-title">A talk</h1><div class="event-organizers">A ⋅ B</div><div class="abstract-text-inner">Evidence.</div>';expect(parseDetail(modern).people).toEqual(['A','B']);const old='<h2 class="main-title">An expo</h2><div class="card-subtitle">C ⋅ D</div><div id="abstractExample">Abstract: A demonstration.</div>';expect(parseDetail(old).description).toBe('A demonstration.');});
 it('identifies access restrictions and refuses a truncated calendar',()=>{expect(()=>parseDetail('<h4>Registration Required</h4>')).toThrow('Registration required');expect(()=>parseCalendar('<html/>',new Date().toISOString())).toThrow('room map');});
 it('validates every production record and includes all six Sydney invited talks',()=>{const data=JSON.parse(readFileSync(new URL('../data/conference.json',import.meta.url),'utf8'));expect(validateDataset(data)).toBe(true);const talks=data.events.filter(e=>e.type==='Invited Talk');expect(talks).toHaveLength(6);expect(new Set(talks.map(e=>e.date))).toEqual(new Set(['2026-12-08','2026-12-09','2026-12-10']));const editorial=JSON.parse(readFileSync(new URL('../data/editorial.json',import.meta.url),'utf8'));for(const talk of talks)expect(editorial.recommendations.some(r=>r.eventId===talk.id)).toBe(true);});
 it('rejects another conference site and a duplicate identity',()=>{const data=JSON.parse(readFileSync(new URL('../data/conference.json',import.meta.url),'utf8'));const tiny={...data,events:[{...data.events[0],site:'Paris'}]};expect(()=>validateDataset(tiny)).toThrow('Sydney');expect(()=>validateDataset({...data,events:[data.events[0],data.events[0]]})).toThrow('duplicate');});
});

describe('official paper-index enrichment',()=>{
 it('discovers the actual JSON links and rejects incomplete source responses',()=>{
  expect(discoverPaperSources(`start("/static/virtual/data/neurips-2026-orals-posters.json",true,"/static/virtual/data/neurips-2026-abstracts.json",true)`)).toEqual({index:'https://neurips.cc/static/virtual/data/neurips-2026-orals-posters.json',abstracts:'https://neurips.cc/static/virtual/data/neurips-2026-abstracts.json'});
  expect(()=>enrichFromPaperIndex([],{results:[],count:0}, {},[])).toThrow('Incomplete official paper index');
 });
 it('keeps authored Sydney papers searchable without importing other conference sites',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/conference.json',import.meta.url),'utf8'));
  const papers=data.events.filter(e=>e.people.some(p=>/derpanis/i.test(p)));
  expect(papers.map(e=>e.id).sort()).toEqual(['n26-148536','n26-150182']);
  expect(papers.find(e=>e.id==='n26-148536')).toMatchObject({title:'Cross-Model Circuit Discovery',date:'2026-12-08',start:1020,end:1200,poster:'S517',site:'Sydney'});
  expect(data.events.some(e=>e.id==='n26-155031')).toBe(false);
  const posters=data.events.filter(e=>e.type==='Poster');
  expect(posters.filter(e=>e.people.length).length/posters.length).toBeGreaterThan(.99);
 });
 it('preserves identity and calendar timing and rejects site disagreements',()=>{
  const row={id:1,name:'Paper',authors:[{fullname:'Jane Smith'}],session:'Sydney Poster Session 1',poster_position:'#S1',starttime:'1900-01-01'};
  const index={count:1000,next:null,results:[row,...Array.from({length:999},(_,i)=>({id:i+2,name:'Other '+i}))]};
  const abstracts=Object.fromEntries(Array.from({length:1000},(_,i)=>[String(i+1),'Abstract']));
  const event={id:'stable-id',title:'Paper',officialUrl:'https://neurips.cc/virtual/2026/poster/1',type:'Poster',people:[],description:'Outdated abstract',poster:null,sources:[],date:'2026-12-08',start:1020,end:1200};
  enrichFromPaperIndex([event],index,abstracts,[{url:'https://neurips.cc/index',retrievedAt:'2026-12-03T12:00:00Z'}]);
  expect(event).toMatchObject({id:'stable-id',date:'2026-12-08',start:1020,end:1200,people:['Jane Smith'],description:'Abstract',poster:'S1'});
  row.session='Paris Poster Session 1';
  expect(()=>enrichFromPaperIndex([event],index,abstracts,[])).toThrow('Conflicting conference site');
 });
});
