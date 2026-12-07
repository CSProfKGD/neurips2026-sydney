import {describe,it,expect} from 'vitest';
import {conflicts,dateLabel,filterEvents,incompleteTiming,itineraryEvents,overviewItineraryEvents,topicTags,parseRoute,sydneyDate,timeRange} from './conference';
import {readPreferences,savePreferences,STORAGE_KEY} from './storage';
import type {ConferenceEvent,Recommendation} from '../types';
const event=(id:string,start:number|null=600,end:number|null=660,extra:Partial<ConferenceEvent>={}):ConferenceEvent=>({id,title:id,date:'2026-12-08',type:'Workshop',start,end,room:null,poster:null,people:[],description:null,session:null,parentId:null,site:'Sydney',status:'confirmed',officialUrl:'https://neurips.cc/',projectUrl:null,paperUrl:null,topics:[],sources:[],detailChecked:false,timingNote:null,...extra});

describe('Sydney dates and times',()=>{
 it('switches Today at Sydney midnight even while Toronto is on the prior date',()=>{expect(sydneyDate(new Date('2026-12-07T13:00:00Z'))).toBe('2026-12-08');expect(sydneyDate(new Date('2026-12-07T12:59:59Z'))).toBe('2026-12-07');});
 it('formats the conference day independently of the process timezone',()=>{expect(dateLabel('2026-12-08')).toBe('Tuesday 8 December');});
 it('does not invent an end time',()=>{expect(timeRange(event('x',930,null))).toBe('15:30 · end TBC');expect(incompleteTiming([event('x',null,null)])).toHaveLength(1);});
 it('accepts valid deep links and recovers from invalid dates',()=>{expect(parseRoute('#/day/2026-12-11')).toEqual({view:'day',date:'2026-12-11'});expect(parseRoute('#/day/2026-12-99').date).toBe('2026-12-08');expect(parseRoute('#/today').view).toBe('today');});
});
describe('scheduling',()=>{
 it('detects true overlaps but allows touching intervals and different dates',()=>{expect(conflicts([event('a'),event('b',650,700)])).toHaveLength(1);expect(conflicts([event('a'),event('b',660,700)])).toHaveLength(0);expect(conflicts([event('a'),event('b',600,660,{date:'2026-12-09'})])).toHaveLength(0);});
 it('keeps unknown intervals separate from reliable conflict detection',()=>{const a=event('a'),b=event('b',600,null);expect(conflicts([a,b])).toHaveLength(0);expect(incompleteTiming([a,b])).toEqual([b]);});
 it('excludes workshop and contained talk overlaps even through ancestors',()=>{const parent=event('p',480,1020),session=event('s',600,700,{parentId:'p'}),talk=event('t',610,640,{parentId:'s'});expect(conflicts([parent,talk],[parent,session,talk])).toHaveLength(0);});
 it('allows multiple posters in the same session and labels competing session windows',()=>{const a=event('a',600,780,{type:'Poster',parentId:'s'}),b=event('b',600,780,{type:'Poster',parentId:'s'}),c=event('c',600,660);expect(conflicts([a,b])).toHaveLength(0);expect(conflicts([a,c])[0].kind).toBe('session overlap');});
});
describe('search and filtering',()=>{
 const a=event('a',600,660,{title:'Visual memory',people:['Jane Smith'],description:'Persistent representations for occluded objects',type:'Poster',topics:['Video']}),b=event('b');
 const r=new Map<string,Recommendation>([['a',{eventId:'a',priority:'Must see',reason:'Long-horizon visual persistence',topics:['Video']}]]);
 const blank={query:'',topic:'',type:'',priority:''};
 it('combines terms across title, author, abstract and specific rationale',()=>{expect(filterEvents([a,b],{...blank,query:'SMITH occluded persistence'},r)).toEqual([a]);});
 it('intersects topic, type and priority and does not rank unreviewed records',()=>{expect(filterEvents([a,b],{...blank,topic:'Video',type:'Poster',priority:'Must see'},r)).toEqual([a]);expect(filterEvents([a,b],{...blank,topic:'Video',type:'Workshop'},r)).toEqual([]);});
});
describe('device-local preferences',()=>{
 it('handles corrupt or blocked storage',()=>{expect(readPreferences({getItem:()=>'{broken'}).bookmarks).toEqual([]);expect(readPreferences({getItem:()=>{throw Error('blocked');}}).version).toBe(1);expect(savePreferences(readPreferences({getItem:()=>null}),{setItem:()=>{throw Error('blocked');}})).toBe(false);});
 it('retains stable bookmarks across data refreshes, including temporarily absent IDs',()=>{const value=readPreferences({getItem:key=>key===STORAGE_KEY?JSON.stringify({version:1,bookmarks:['old-id','old-id','current-id',42],theme:'dark'}):null});expect(value.bookmarks).toEqual(['old-id','current-id']);expect(value.theme).toBe('dark');});
});

describe('personal daily itinerary',()=>{
 it('includes uncurated saved posters and orals without changing recommendation priorities',()=>{
  const curated=event('curated',600,660),poster=event('poster',1020,1200,{type:'Poster'}),oral=event('oral',930,1020,{type:'Oral'}),other=event('other');
  const recs=new Map<string,Recommendation>([['curated',{eventId:'curated',priority:'Must see',topics:[],reason:'Relevant'}]]);
  expect(itineraryEvents([poster,other,curated,oral],recs,['poster','oral'])).toEqual([curated,oral,poster]);
  expect(recs.has('poster')).toBe(false);
  expect(itineraryEvents([poster,curated],recs,[])).toEqual([curated]);
 });
 it('keeps every saved event in the overview even after seven earlier suggestions',()=>{
  const suggestions=Array.from({length:9},(_,i)=>event('s'+i,480+i*30,500+i*30));
  const saved=event('late',1080,1200,{type:'Poster'});
  expect(overviewItineraryEvents([...suggestions,saved],['late'])).toEqual([...suggestions.slice(0,7),saved]);
  expect(overviewItineraryEvents([saved],[])).toEqual([]);
 });
});

describe('generative modeling discovery',()=>{
 it('adds the new topic without losing existing explicit tags',()=>{
  expect(topicTags(event('g',600,660,{title:'Diffusion for video generation',topics:['Video']}))).toEqual(['Video','Generative modeling']);
  expect(topicTags(event('i',600,660,{title:'Sparse circuit discovery',topics:['Interpretability']}))).toEqual(['Interpretability']);
 });
});
