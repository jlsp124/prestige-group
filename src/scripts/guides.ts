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
