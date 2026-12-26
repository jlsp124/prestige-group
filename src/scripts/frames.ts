import { motionEnabled } from './motion';

// One complete view per subject. If the view grows beyond the window
// (zoom, large text or a small screen), leave it in ordinary document flow.
export function followFrames(section: HTMLElement, count: number, select: (i: number) => void, desktopOnly = false) {
  const frame = section.firstElementChild as HTMLElement;
  const media = matchMedia(desktopOnly
    ? '(width > 54rem) and (height > 31rem) and (hover: hover)'
    : '(height > 31rem)');
  const last = count - 1;
  let current = 0;
  let travel = 0;
  let inset = 0;
  let request = 0;
  const read = () => {
    request = 0;
    if (!travel) return;
    const distance = inset - section.getBoundingClientRect().top;
    const position = Math.max(0, Math.min(last, last * distance / travel));
    // Cross each midpoint with a little tolerance for trackpad bounce.
    if (Math.abs(position - current) > .54) {
      current = Math.round(position);
      select(current);
    }
  };
  const queue = () => { if (!request) request = requestAnimationFrame(read); };
  const measure = () => {
    inset = parseFloat(getComputedStyle(frame).top);
    const pin = media.matches && motionEnabled() && frame.offsetHeight + inset <= innerHeight + 1;
    section.toggleAttribute('data-pinned', pin);
    travel = pin ? section.offsetHeight - frame.offsetHeight : 0;
    if (travel) addEventListener('scroll', queue, { passive: true });
    else removeEventListener('scroll', queue);
    read();
  };
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(frame);
  media.addEventListener('change', measure);
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  addEventListener('prestige:motion', measure);

  // Controls remain usable even when the section has not reached the top.
  // Moving within a stationary frame needs no visible page animation.
  return function go(index: number) {
    if (index < 0 || index > last) return;
    if (!travel) return select(index);
    const start = scrollY + section.getBoundingClientRect().top - inset;
    const pinned = scrollY >= start - 1 && scrollY <= start + travel + 1;
    if (pinned) {
      current = index;
      select(index);
    }
    window.scrollTo({ top: start + travel * index / last, behavior: pinned ? 'instant' : 'smooth' });
  };
}
