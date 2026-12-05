import type {Preferences} from '../types';
import {DATES} from './conference';
export const STORAGE_KEY='neurips-sydney-v1';
export function readPreferences(storage?:Pick<Storage,'getItem'>):Preferences {
 const fallback:Preferences={version:1,bookmarks:[],theme:typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',topic:'',type:'',priority:'',lastDay:'2026-12-08'};
 try{
  const value=JSON.parse((storage||globalThis.localStorage)?.getItem(STORAGE_KEY)||'null');
  if(value?.version!==1)return fallback;
  return {...fallback,bookmarks:Array.isArray(value.bookmarks)?[...new Set(value.bookmarks.filter((x:unknown)=>typeof x==='string'))] as string[]:[],theme:['light','dark'].includes(value.theme)?value.theme:fallback.theme,topic:typeof value.topic==='string'?value.topic:'',type:typeof value.type==='string'?value.type:'',priority:typeof value.priority==='string'?value.priority:'',lastDay:DATES.includes(value.lastDay)?value.lastDay:fallback.lastDay};
 }catch{return fallback;}
}
export function savePreferences(value:Preferences,storage?:Pick<Storage,'setItem'>):boolean {
 try{(storage||globalThis.localStorage).setItem(STORAGE_KEY,JSON.stringify(value));return true;}catch{return false;}
}
