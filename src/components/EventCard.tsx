import {Bookmark, Check, Clock3, MapPin, Sparkles} from 'lucide-react';
import type {ConferenceEvent, Recommendation} from '../types';
import {timeRange, topicTags} from '../lib/conference';

interface Props {event:ConferenceEvent; recommendation?:Recommendation; saved:boolean; onSave:()=>void; onOpen:()=>void; featured?:boolean; conflict?:string; searchQuery?:string}
export default function EventCard({event:e,recommendation:r,saved,onSave,onOpen,featured=false,conflict,searchQuery=''}:Props) {
 const terms=searchQuery.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
 const matchingHiddenPeople=e.people.slice(3).filter(p=>terms.some(t=>p.toLocaleLowerCase().includes(t))).slice(0,3);
 const priorityClass=r?.priority==='Must see'?'must':r?.priority==='Highly recommended'?'high':'explore';
 return <article className={`event-card ${featured?'featured':''} ${priorityClass}`}>
  <div className="card-topline"><span className="event-type">{e.type}{e.status!=='confirmed'?' · '+e.status:''}</span><button className={`save-button ${saved?'saved':''}`} onClick={onSave} aria-label={`${saved?'Unsave':'Save'} ${e.title}`} aria-pressed={saved} title={saved?'Remove from My Schedule':'Save to My Schedule'}>{saved?<Check size={18}/>:<Bookmark size={18}/>}</button></div>
  {r&&<div className={`priority ${priorityClass}`}>{r.priority==='Must see'&&<Sparkles size={13}/>} {r.priority}</div>}
  <h3><button className="title-button" onClick={onOpen}>{e.title}</button></h3>
  {e.people.length>0&&<p className="people-line">{e.people.slice(0,3).join(' · ')}{e.people.length>3?` +${e.people.length-3}`:''}</p>}
  {matchingHiddenPeople.length>0&&<p className="people-line">{matchingHiddenPeople.length===1?'Matched author':'Matched authors'}: {matchingHiddenPeople.join(' · ')}</p>}
  <div className="event-meta"><span><Clock3 size={14}/>{timeRange(e)}</span><span><MapPin size={14}/>{e.room||'Room to be confirmed'}{e.poster?` · #${e.poster}`:''}</span></div>
  {r&&<p className="reason">{r.reason}</p>}
  <div className="card-bottom"><div className="tags">{(r?.topics||topicTags(e)).slice(0,2).map(t=><span key={t}>{t}</span>)}</div><button onClick={onOpen} className="text-button details-button">Details</button></div>
  {conflict&&<div className="card-conflict">{conflict}</div>}
 </article>;
}
