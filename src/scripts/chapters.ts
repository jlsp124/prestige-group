import { motionEnabled } from './motion';

// Reading follows the document. Only the three numbered points need to
// know where the reader is. Stop tracking as soon as the example is gone.
for (const story of document.querySelectorAll<HTMLOListElement>('[data-journey]')) {
  if (!('IntersectionObserver' in window)) continue;
  const stops = Array.from(story.querySelectorAll(':scope > li')) as HTMLLIElement[];
  let visible = false;
  let frame = 0;
  const paint = () => {
    frame = 0;
    const y = stops.map(stop=>stop.getBoundingClientRect().top);
    const eye = Math.min(innerHeight*.66, innerHeight-82);
    for (const [i,stop] of stops.entries()) {
      stop.toggleAttribute('data-reached', eye>=y[i]);
      if (i<stops.length-1) {
        const ratio = (eye-y[i]-32) / Math.max(1,y[i+1]-y[i]-32);
        stop.style.setProperty('--read',Math.min(1,Math.max(0,ratio)).toFixed(3));
      }
    }
  };
  const queue = () => { if (!frame) frame=requestAnimationFrame(paint); };
  const connect = () => {
    if (visible && motionEnabled() && !document.hidden) {
      addEventListener('scroll',queue,{passive:true});
      addEventListener('resize',queue,{passive:true});
      paint();
    } else {
      removeEventListener('scroll',queue);
      removeEventListener('resize',queue);
      cancelAnimationFrame(frame);
      frame=0;
      if (!motionEnabled()) for (const stop of stops) {
        stop.style.removeProperty('--read');
        stop.removeAttribute('data-reached');
      }
    }
  };
  const observer = new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; connect(); });
  observer.observe(story);
  addEventListener('prestige:motion',connect);
  document.addEventListener('visibilitychange',connect);
}

// The page starts readable. Set a short exposure only at the leading edge
// of a new section. Deep links, reverse scroll and restored pages skip it.
if ('IntersectionObserver' in window) {
  const pieces = document.querySelectorAll<HTMLElement>('[data-reveal]');
  const seen = new WeakSet<Element>();
  const observer = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting,boundingClientRect:box} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (seen.has(target)) continue;
      seen.add(target);
      if (!motionEnabled() || document.hidden || box.top<innerHeight*.45 ||
          target.matches(':focus-within,:target') || target.closest(':target')) continue;
      const el=target as HTMLElement;
      el.dataset.exposed='';
      const done = () => el.removeAttribute('data-exposed');
      setTimeout(done,1600);
    }
  },{rootMargin:'0px 0px -5% 0px'});
  for (const piece of pieces) observer.observe(piece);
  addEventListener('pagehide',()=>{
    observer.disconnect();
    for (const piece of pieces) piece.removeAttribute('data-exposed');
  });
  addEventListener('pageshow',e=>{
    if (e.persisted) for (const piece of pieces) if (!seen.has(piece)) observer.observe(piece);
  });
}
