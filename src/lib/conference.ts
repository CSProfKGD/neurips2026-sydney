import type { ConferenceEvent, Filters, Recommendation } from '../types';
export const DATES=Array.from({length:7},(_,i)=>`2026-12-${String(i+6).padStart(2,'0')}`);
export const PRIORITIES=['Must see','Highly recommended','Worth exploring'] as const;
export const rank=(r?:Recommendation)=>r?PRIORITIES.indexOf(r.priority):99;
export const dateLabel=(date:string,options:Intl.DateTimeFormatOptions={weekday:'long',month:'long',day:'numeric'})=>new Intl.DateTimeFormat('en-AU',{...options,timeZone:'Australia/Sydney'}).format(new Date(`${date}T12:00:00+11:00`));
export const sydneyDate=(now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export const timeLabel=(minutes:number|null)=>minutes===null?'Time TBC':`${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`;
export function timeRange(e:ConferenceEvent) {return e.start===null?'Time to be confirmed':`${timeLabel(e.start)}${e.end===null?' · end TBC':`–${timeLabel(e.end)}`}`;}
export const sortEvents=(a:ConferenceEvent,b:ConferenceEvent)=>a.date.localeCompare(b.date)||(a.start??1441)-(b.start??1441)||a.title.localeCompare(b.title);
export function isRelated(a:ConferenceEvent,b:ConferenceEvent,events:ConferenceEvent[]) {
 const byId=new Map(events.map(e=>[e.id,e]));
 const ancestors=(e:ConferenceEvent)=>{const result=new Set<string>();let p=e.parentId;while(p&&!result.has(p)){result.add(p);p=byId.get(p)?.parentId||null;}return result;};
 return ancestors(a).has(b.id)||ancestors(b).has(a.id);
}
export type Conflict={a:ConferenceEvent;b:ConferenceEvent;kind:'overlap'|'session overlap'};
export function conflicts(events:ConferenceEvent[],context:ConferenceEvent[]=events):Conflict[] {
 const result:Conflict[]=[];
 const byId=new Map(context.map(e=>[e.id,e]));
 const ancestorIds=(e:ConferenceEvent)=>{const result=new Set<string>();let p=e.parentId;while(p&&!result.has(p)){result.add(p);p=byId.get(p)?.parentId||null;}return result;};
 const ancestors=new Map(events.map(e=>[e.id,ancestorIds(e)]));
 for(let i=0;i<events.length;i++)for(let j=i+1;j<events.length;j++){
  const a=events[i],b=events[j];
  if(a.date!==b.date||a.start===null||b.start===null||a.end===null||b.end===null||ancestors.get(a.id)?.has(b.id)||ancestors.get(b.id)?.has(a.id))continue;
  if(a.type==='Poster'&&b.type==='Poster'&&a.parentId&&a.parentId===b.parentId)continue;
  if(a.start<b.end && b.start<a.end) result.push({a,b,kind:[a.type,b.type].some(t=>/Poster/.test(t))?'session overlap':'overlap'});
 }
 return result;
}
export const incompleteTiming=(events:ConferenceEvent[])=>events.filter(e=>e.start===null||e.end===null);
export function topicTags(e:ConferenceEvent):string[] {
 const explicit=[...e.topics];
 const t=e.title+' '+(e.description||'');
 const tags:string[]=explicit;
 if(!explicit.length){
 if(/interpret|sparse.autoencoder|activation steer/i.test(t))tags.push('Interpretability');
 if(/\b[34]d\b|reconstruct|gaussian splat|spatial|multi.view/i.test(t))tags.push('3D & 4D');
 if(/world.model|physical.ai|dynamics.model|embodied/i.test(t))tags.push('World models');
 if(/video|motion.generat|temporal.consisten/i.test(t))tags.push('Video');
 if(/multimodal|multi.modal|vision.language|visual.reason|visual.ground/i.test(t))tags.push('Multimodal');
 }
 if(/diffusion|flow.matching|score.based|generative.model|generative.adversarial|variational.autoencoder|\bVAEs?\b|autoregressive|(?:image|video|3d|motion|audio|text).{0,18}(?:generation|synthesis)/i.test(t)&&!tags.includes('Generative modeling'))tags.push('Generative modeling');
 return tags;
}
export function filterEvents(events:ConferenceEvent[],filters:Filters,recommendations:Map<string,Recommendation>) {
 const terms=filters.query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
 return events.filter(e=>{
  const r=recommendations.get(e.id);
  const tags=[...new Set([...topicTags(e),...(r?.topics||[])])];
  const haystack=[e.title,...e.people,e.type,e.description||'',...tags,r?.reason||''].join(' ').toLocaleLowerCase();
  return terms.every(t=>haystack.includes(t))&&(!filters.topic||tags.includes(filters.topic))&&(!filters.type||e.type===filters.type)&&(!filters.priority||r?.priority===filters.priority);
 });
}
export function parseRoute(hash:string) {
 const [view,date]=hash.replace(/^#\/?/,'').split('/');
 if(view==='schedule'||view==='program'||view==='today')return {view,date:null};
 return {view:'day',date:DATES.includes(date)?date:'2026-12-08'};
}

// User selections belong in the itinerary without becoming editorial recommendations.
export function itineraryEvents(events:ConferenceEvent[],recommendations:Map<string,Recommendation>,bookmarks:readonly string[]) {
 const selected=new Set(bookmarks);
 return events.filter(e=>recommendations.has(e.id)||selected.has(e.id)).sort(sortEvents);
}
export function overviewItineraryEvents(events:ConferenceEvent[],bookmarks:readonly string[]) {
 const selected=new Set(bookmarks);
 const suggestions=events.filter(e=>!selected.has(e.id)&&e.type!=='Poster'&&e.type!=='Oral').slice(0,7);
 return [...suggestions,...events.filter(e=>selected.has(e.id))].sort(sortEvents);
}
