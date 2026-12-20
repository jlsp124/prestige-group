import { turnOnScroll } from './turn';
import { motionEnabled } from './motion';

const face = document.querySelector<HTMLElement>('[data-shield]');
const view = face?.querySelector('video');
if (face && view) {
  const slim=matchMedia('(max-width:50rem)');
  turnOnScroll({
    face,view,frames:41,src:'/optics/shield.mp4',
    measure() {
      const box=face.getBoundingClientRect();
      const start=slim.matches ? Math.max(8,box.top+scrollY-innerHeight*.62) : 5;
      return (scrollY-start)/Math.max(150,box.height*(slim.matches ? .86 : .43));
    },
    settle(t) { face.style.setProperty('--progress',t.toFixed(4)); }
  });
}

// A two-digit counter resolves to the date. Leave the full year in both the
// sentence and DOM throughout. A partial year is never presented as a fact.
if ('IntersectionObserver' in window) {
  const active=new Map<HTMLElement, number>();
  const finish=(date:HTMLElement)=>{
    const frame=active.get(date);
    if (frame !== undefined) cancelAnimationFrame(frame);
    active.delete(date);
    date.removeAttribute('data-count');
  };
  const observer=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const date=entry.target as HTMLElement;
      if (!entry.isIntersecting) continue;
      observer.unobserve(date);
      if (!motionEnabled() || document.hidden || entry.boundingClientRect.top < innerHeight*.35) continue;
      const end=Number(date.textContent?.slice(-2));
      const start=performance.now();
      const count=(now:number)=>{
        const t=Math.min(1,Math.max(0,(now-start)/820));
        if(t===1 || !motionEnabled()) return finish(date);
        // Match the two-digit source cadence even for a larger span.
        const step=Math.round(t*20)/20;
        const digits=String(Math.floor(end*step*(2-step))).padStart(2,'0');
        if (date.dataset.count!==digits) date.dataset.count=digits;
        active.set(date,requestAnimationFrame(count));
      };
      count(start);
    }
  },{rootMargin:'0px 0px 7px 0px'});
  for(const date of document.querySelectorAll('[data-year]')) observer.observe(date);
  const settle=()=>{ for(const date of active.keys()) finish(date); };
  addEventListener('prestige:motion',settle);
  addEventListener('pagehide',settle);
  document.addEventListener('visibilitychange',settle);
}
