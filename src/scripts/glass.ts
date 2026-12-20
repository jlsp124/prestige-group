import { motionEnabled } from './motion';

const art = document.querySelector<HTMLElement>('[data-glass][data-responsive]');
const piece = art?.querySelector<HTMLElement>('.glass-piece');
const fine = matchMedia('(any-hover:hover) and (any-pointer:fine)');

type Stroke = [number, number, boolean];
type Light = (...point: Stroke) => void;

if (art && piece && 'IntersectionObserver' in window) {
  const opening = art.parentElement!;
  let onScreen = false;
  let session: AbortController | undefined;

  const activate = () => {
    session?.abort();
    session = undefined;
    piece.removeAttribute('style');
    if (!onScreen || !motionEnabled() || document.hidden) return;
    session = new AbortController();
    const { signal } = session;
    const passive = { passive:true, signal };
    let frame = 0;
    let height = opening.offsetHeight;
    let stroke: Stroke | undefined;
    let cast: Light | undefined;
    let preparing = false;
    let scrollChanged = true;
    let pointer: [number, number, boolean] | undefined;

    // A registered reflection plate still works in a browser without WebGL.
    const sweep = () => {
      if (piece.hasAttribute('data-sweep')) return;
      piece.setAttribute('data-sweep', '');
    };
    piece.addEventListener('animationend', e => {
      if (e.animationName==='sweep-light') piece.removeAttribute('data-sweep');
    }, {signal});

    const light: Light = (...point) => {
      if (cast) return cast(...point);
      stroke = point;
      if (preparing) return;
      preparing = true;
      const usePlate = () => { cast = sweep; };
      import('./relight').then(m => m.prepareLight(piece,signal,usePlate)).catch(()=>undefined).then(render => {
        if (signal.aborted) return;
        cast = render ?? sweep;
        if (stroke) cast(...stroke);
      });
    };

    const paint = () => {
      frame = 0;
      if (pointer) {
        const [x,y,press] = pointer;
        pointer = undefined;
        const rect = piece.getBoundingClientRect();
        const u = (x-rect.left)/rect.width;
        const v = (y-rect.top)/rect.height;
        if (u>.19 && u<1 && v>.08 && v<.91) light(u,v,press);
      }
      if (!scrollChanged) return;
      const progress = Math.min(1, Math.max(0, scrollY / height));
      piece.style.translate = '0 ' + (progress * Math.min(68, height * .075)).toFixed(2) + 'px';
      piece.style.opacity = (1 - progress * .52).toFixed(3);
      scrollChanged = false;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const reflect = (e:PointerEvent) => {
      if (e.type==='pointermove' && e.pointerType==='touch') return;
      if (e.target instanceof Element && e.target.closest('a,button')) return;
      pointer = [e.clientX, e.clientY, e.type==='pointerdown'];
      schedule();
    };
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(frame);
      piece.removeAttribute('data-sweep');
    }, { once:true });
    window.addEventListener('scroll', () => { scrollChanged = true; schedule(); }, passive);
    window.addEventListener('resize', () => {
      height = opening.offsetHeight;
      scrollChanged = true;
      schedule();
    }, passive);
    if (fine.matches) opening.addEventListener('pointermove', reflect, passive);
    opening.addEventListener('pointerdown', reflect, passive);
    // Four windows in the sculpture. Each link catches a different edge.
    const facets = [[.31,.58],[.48,.41],[.59,.32],[.78,.46]];
    opening.querySelectorAll<HTMLElement>('.service-index a').forEach((link,i) => {
      const catchLight = () => {
        pointer = undefined;
        const point = facets[i];
        if (point) light(point[0],point[1],true);
      };
      if (fine.matches) link.addEventListener('pointerenter', catchLight, passive);
      link.addEventListener('focus', () => { if (link.matches(':focus-visible')) catchLight(); }, passive);
    });
    paint();
  };

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    activate();
  });
  observer.observe(art);
  window.addEventListener('prestige:motion', activate);
  fine.addEventListener('change', activate);
  document.addEventListener('visibilitychange', activate);
  addEventListener('pagehide', () => {
    observer.disconnect();
    onScreen = false;
    activate();
  });
  addEventListener('pageshow', event => { if (event.persisted) observer.observe(art); });
}
