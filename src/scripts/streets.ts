// A plain link always owns navigation. The illustration can lag or fail
// without delaying the visitor, the filter, or the next keyboard stop.
import { motionEnabled } from './motion';

export function connectStreets(directory: HTMLElement) {
  const preview = directory.querySelector<HTMLElement>('[data-city-preview]');
  const picture = preview?.querySelector<HTMLElement>('[data-city-frame]');
  const caption = preview?.querySelector('figcaption');
  if (!preview || !picture || !caption) return () => {};
  const choices = Array.from(directory.querySelectorAll<HTMLAnchorElement>('a[data-street]'));
  const desktop = matchMedia('(min-width:48.01rem) and (min-height:39rem)');
  const connection = (navigator as Navigator & {connection?:{effectiveType?:string; saveData?:boolean}}).connection;
  const spare = connection?.saveData || /2g|3g/.test(connection?.effectiveType||'');
  let desired: HTMLAnchorElement | undefined;
  let latest = 0;
  let frame: number | undefined;
  let current: HTMLImageElement | undefined;
  let previous: HTMLImageElement | undefined;
  let exposure: Animation | undefined;

  function finish() {
    previous?.remove();
    previous = undefined;
    exposure?.cancel();
    exposure = undefined;
  }
  function clear() {
    latest++;
    cancelAnimationFrame(frame ?? 0);
    finish();
    current?.remove();
    current = undefined;
    if (preview) preview.hidden = true;
  }
  async function show(choice?: HTMLAnchorElement) {
    desired = choice;
    if (!choice || !preview || !caption || !picture || !desktop.matches || spare) return clear();
    const key=choice.dataset.street;
    const serial=++latest;
    if (current && current.dataset.engraving===key) return;
    if (!key) return clear();
    const img = new Image(480,384);
    img.dataset.engraving = key;
    img.alt = '';
    img.decoding = 'async';
    img.src = '/streets/'+key+'-480.webp';
    try { await img.decode(); } catch {
      if (serial===latest) clear();
      return;
    }
    if (serial!==latest || choice.closest('[hidden]')) return;
    finish();
    preview.hidden=false;
    caption.textContent=choice.querySelector('.directory-city')?.textContent || '';
    previous=current;
    current=img;
    picture.append(img);
    if (previous && motionEnabled() && img.animate) {
      previous.animate([
        { opacity:1, transform:'translateY(0)' },
        { opacity:0, transform:'translateY(-9%)' }
      ], { duration:240, fill:'forwards', easing:'ease-out' });
      exposure=img.animate([
        { clipPath:'inset(100% 0 0 0)', transform:'translateY(6%)' },
        { clipPath:'inset(0% 0 0 0)', transform:'translateY(0)' }
      ], {duration:465,easing:'cubic-bezier(.28,.06,.16,1)'});
      exposure.onfinish = finish;
    } else finish();
  }
  function refresh() {
    cancelAnimationFrame(frame ?? 0);
    frame=requestAnimationFrame(()=>void show(choices.find(a=>!a.closest('[hidden]'))));
  }
  for (const a of choices) {
    const choose = () => {
      cancelAnimationFrame(frame ?? 0);
      void show(a);
    };
    a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')choose()});
    a.addEventListener('focus',choose);
  }
  desktop.addEventListener('change',()=>void show(desired));
  window.addEventListener('prestige:motion',finish);
  window.addEventListener('pagehide',()=>{ latest++; finish(); });
  return refresh;
}
