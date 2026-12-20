// Light follows a pointer while the studio is in view. There is no idle render loop.
const art = document.querySelector<HTMLElement>('[data-glass][data-responsive]');
const piece = art?.querySelector<HTMLElement>('.glass-piece');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(any-hover:hover) and (any-pointer:fine)');

if (art && piece && 'IntersectionObserver' in window) {
  const opening = art.parentElement!;
  let onScreen = false;
  let session: AbortController | undefined;

  const activate = () => {
    session?.abort();
    session = undefined;
    piece.removeAttribute('style');
    if (!onScreen || reduced.matches || document.hidden) return;
    session = new AbortController();
    const { signal } = session;
    const passive = { passive:true, signal };
    let x = 0;
    let y = 0;
    let frame = 0;
    let height = opening.offsetHeight;
    let width = innerWidth;
    const paint = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, scrollY / height));
      // Separate individual transforms keep the dolly, scroll and pointer independent.
      piece.style.translate = '0 ' + (progress * Math.min(68, height * .075)).toFixed(2) + 'px';
      piece.style.opacity = (1 - progress * .52).toFixed(3);
      piece.style.setProperty('--look-x', (x * -7).toFixed(2) + 'px');
      piece.style.setProperty('--look-y', (y * -4).toFixed(2) + 'px');
      piece.style.setProperty('--shine', (.36 * Math.hypot(x, y)).toFixed(2));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const reset = () => { x = y = 0; schedule(); };
    signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once:true });
    window.addEventListener('scroll', schedule, passive);
    window.addEventListener('resize', () => {
      height = opening.offsetHeight;
      width = innerWidth;
      reset();
    }, passive);
    if (fine.matches) {
      opening.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        x = 2 * (event.clientX / width - .5);
        y = 2 * ((event.clientY + scrollY) / height - .5);
        schedule();
      }, passive);
      opening.addEventListener('pointerleave', reset, passive);
      opening.addEventListener('pointercancel', reset, passive);
    }
    paint();
  };

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    activate();
  });
  observer.observe(art);
  reduced.addEventListener('change', activate);
  fine.addEventListener('change', activate);
  document.addEventListener('visibilitychange', activate);
  addEventListener('pagehide', () => {
    observer.disconnect();
    onScreen = false;
    activate();
  });
  addEventListener('pageshow', event => { if (event.persisted) observer.observe(art); });
}
export {};
