const video = document.querySelector<HTMLVideoElement>('[data-property-motion]');
if (video && 'IntersectionObserver' in window) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  let visible = false;
  const sync = () => {
    if (reduced.matches || connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? '') || document.hidden || !visible) {
      video.pause();
      if (reduced.matches) video.hidden = true;
      return;
    }
    if (video.ended || video.error) return;
    if (!video.getAttribute('src')) {
      video.muted = true;
      video.src = '/optics/property.mp4';
    }
    void video.play().catch(() => { if (video.paused) video.hidden = true; });
  };
  video.addEventListener('playing', () => { if (!reduced.matches) video.hidden = false; });
  video.addEventListener('error', () => { video.hidden = true; });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(video.parentElement!);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('pagehide', () => video.pause());
}

const topics = Array.from(document.querySelectorAll<HTMLAnchorElement>('.guide-topics a'));
if (topics.length && 'IntersectionObserver' in window) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-topic]'));
  let current = -1;
  let frame = 0;
  const track = () => {
    frame = 0;
    const line = Math.max(innerHeight * .39, 132);
    const next = Math.max(0,sections.filter(el => el.getBoundingClientRect().top <= line).length-1);
    if (current === next) return;
    topics[current]?.removeAttribute('aria-current');
    topics[next]?.setAttribute('aria-current','location');
    current = next;
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(track); };
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      queue();
      window.addEventListener('scroll', queue, { passive:true });
    } else window.removeEventListener('scroll', queue);
  }).observe(document.querySelector('.guide-steps')!);
  window.addEventListener('resize', queue);
  track();
}
export {};
