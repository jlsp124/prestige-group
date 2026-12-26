import { motionEnabled } from './motion';
import { followFrames } from './frames';

for (const section of document.querySelectorAll<HTMLElement>('.after-hours')) {
  const controls = section.querySelector<HTMLElement>('.story-controls')!;
  const chapters = Array.from(section.querySelectorAll<HTMLElement>('[data-journey] li'));
  // Avoid downloading both alternate scenes while visitors compare services.
  const template = section.querySelector('template')!;
  const images = [section.querySelector('.after-scene picture')!, ...template.content.querySelectorAll('picture')];
  const load = () => template.replaceWith(template.content);
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      load();
      near.disconnect();
    }, { rootMargin: '240px' });
    near.observe(section);
  } else load();
  const markers = section.querySelectorAll<HTMLButtonElement>('[data-stage]');
  const arrows = section.querySelectorAll<HTMLButtonElement>('[data-move]');
  const last = chapters.length - 1;
  let current = -1;
  const select = (index: number) => {
    if (current === index) return;
    if (index && template.isConnected) load();
    current = index;
    controls.style.setProperty('--stage', String(index));
    chapters.forEach((chapter, i) => {
      chapter.toggleAttribute('data-current', i === index);
      images[i].toggleAttribute('data-current', i === index);
      images[i].toggleAttribute('data-past', i < index);
      markers[i].setAttribute('aria-current', String(i === index));
    });
    // Keep focus on a control even when it reaches the end of the story.
    arrows[0].setAttribute('aria-disabled', String(index === 0));
    arrows[1].setAttribute('aria-disabled', String(index === last));
  };
  select(0);
  controls.hidden = false;
  section.dataset.ready = '';
  const go = followFrames(section, chapters.length, select);
  for (const button of arrows) button.onclick = () => go(current + Number(button.dataset.move));
  markers.forEach((marker, i) => marker.onclick = () => go(i));
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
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
