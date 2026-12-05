import {useEffect,useRef} from 'react';
import {Bookmark,Check,Clock3,ExternalLink,MapPin,X} from 'lucide-react';
import type {ConferenceEvent,Recommendation} from '../types';
import {dateLabel,timeRange,topicTags} from '../lib/conference';
interface Props {event:ConferenceEvent;recommendation?:Recommendation;saved:boolean;onSave:()=>void;onClose:()=>void}
export default function EventDetail({event:e,recommendation:r,saved,onSave,onClose}:Props){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>dialog?.close();},[]);
 return <dialog ref={ref} className="event-dialog" onCancel={onClose} onClick={event=>{if(event.target===event.currentTarget)onClose();}} aria-labelledby="detail-title">
  <div className="dialog-inner"><div className="dialog-top"><span className="eyebrow">{e.type} · Sydney</span><button className="icon-button" aria-label="Close event details" onClick={onClose}><X size={20}/></button></div>
   {r&&<span className="priority must">{r.priority}</span>}
   <h2 id="detail-title">{e.title}</h2>
   {e.people.length>0&&<p className="dialog-people">{e.people.join(' · ')}</p>}
   <div className="detail-logistics"><span><Clock3 size={18}/>{dateLabel(e.date)} · {timeRange(e)} AEDT</span><span><MapPin size={18}/>{e.room||'Room to be confirmed'}{e.poster?` · Poster #${e.poster}`:''}</span></div>
   <div className="tags">{topicTags(e).map(t=><span key={t}>{t}</span>)}</div>
   {e.timingNote&&<p className="information-note">{e.timingNote}</p>}
   {r&&<section className="why-box"><h3>Why it’s on your list</h3><p>{r.reason}</p><small>Editorial recommendation · {e.status} event</small></section>}
   <section className="detail-description"><h3>About this {e.type.toLowerCase()}</h3><p>{e.description||'The public Sydney calendar confirms this listing. Further details have not been collected or may require conference registration. Check the official listing before attending.'}</p></section>
   {e.session&&<p className="information-note">Part of {e.session}</p>}
   <div className="detail-actions"><button className="primary-button" onClick={onSave}>{saved?<Check size={17}/>:<Bookmark size={17}/>} {saved?'Saved to My Schedule':'Save to My Schedule'}</button><a className="secondary-button" href={e.officialUrl} target="_blank" rel="noreferrer">Official listing <ExternalLink size={14}/></a>{e.paperUrl&&<a className="secondary-button" href={e.paperUrl} target="_blank" rel="noreferrer">Paper <ExternalLink size={14}/></a>}{e.projectUrl&&<a className="secondary-button" href={e.projectUrl} target="_blank" rel="noreferrer">Project & agenda <ExternalLink size={14}/></a>}</div>
   <details className="source-details"><summary>Sources & verification</summary><p>{e.status==='confirmed'?'Confirmed in the Sydney program.':`${e.status} event.`} {e.detailChecked?'Official detail page inspected.':'Detail coverage is incomplete.'}</p><ul>{e.sources.map((s,i)=><li key={`${s.url}-${i}`}><a href={s.url} target="_blank" rel="noreferrer">{new URL(s.url).hostname}{s.sydneyEvidence?' · Organizer agenda':' · Official source'}</a><small>Retrieved {new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',dateStyle:'medium',timeStyle:'short'}).format(new Date(s.retrievedAt))} AEDT</small></li>)}</ul></details>
  </div>
 </dialog>;
}
