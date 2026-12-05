export function dissolveTheme(next:'light'|'dark',commit:()=>void) {
 const apply=()=>{document.documentElement.dataset.theme=next;commit();};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){apply();return;}
 const doc=document as Document & {startViewTransition?:(update:()=>void)=>{finished:Promise<void>}};
 if(doc.startViewTransition){doc.startViewTransition(apply).finished.catch(()=>{});return;}
 // Older browsers receive the same full-page dissolve using an inert snapshot.
 const root=document.getElementById('root');
 if(!root){apply();return;}
 const snapshot=document.createElement('div');
 snapshot.className='theme-snapshot';snapshot.dataset.theme=document.documentElement.dataset.theme;
 snapshot.setAttribute('aria-hidden','true');snapshot.inert=true;
 const clone=root.cloneNode(true) as HTMLElement;
 clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 clone.style.transform=`translateY(-${window.scrollY}px)`;
 snapshot.appendChild(clone);document.body.appendChild(snapshot);apply();
 requestAnimationFrame(()=>requestAnimationFrame(()=>snapshot.classList.add('dissolving')));
 setTimeout(()=>snapshot.remove(),550);
}
