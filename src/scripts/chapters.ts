import { motionEnabled } from './motion';

// The document owns scrolling. Snap the contents of the frame, never wheel
// or touch input. Browsers can coast past either end and restore positions.
for (const section of document.querySelectorAll<HTMLElement>('.after-hours')) {
  const frame = section.querySelector<HTMLElement>('.after-frame')!;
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
  let travel = 0;
  let inset = 0;
  let request = 0;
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
  const read = () => {
    request = 0;
    if (!travel) return;
    const distance = inset - section.getBoundingClientRect().top;
    const position = Math.max(0, Math.min(last, last * distance / travel));
    // A little tolerance at each midpoint filters trackpad bounce.
    if (Math.abs(position - current) > .54) select(Math.round(position));
  };
  const queue = () => { if (!request) request = requestAnimationFrame(read); };
  const measure = () => {
    inset = parseFloat(getComputedStyle(frame).top);
    const fits = frame.offsetHeight + inset <= innerHeight + 1;
    const pin = fits && motionEnabled() && matchMedia('(height > 31rem)').matches;
    section.toggleAttribute('data-pinned', pin);
    travel = pin ? section.offsetHeight - frame.offsetHeight : 0;
    if (travel) addEventListener('scroll', queue, { passive: true });
    else removeEventListener('scroll', queue);
    read();
  };
  const go = (index: number) => {
    if (index < 0 || index > last) return;
    if (!travel) return select(index);
    const start = scrollY + section.getBoundingClientRect().top - inset;
    // The image and indicator carry the motion while the frame is pinned.
    // Completing that invisible scroll immediately lets the next gesture
    // leave the frame, even on a rapid click followed by a wheel event.
    const pinned = scrollY >= start - 1 && scrollY <= start + travel + 1;
    if (pinned) select(index);
    window.scrollTo({ top: start + travel * index / last, behavior: pinned ? 'instant' : 'smooth' });
  };
  for (const button of arrows) button.onclick = () => go(current + Number(button.dataset.move));
  markers.forEach((marker, i) => marker.onclick = () => go(i));
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  select(0);
  controls.hidden = false;
  section.dataset.ready = '';
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(frame);
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  addEventListener('prestige:motion', measure);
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
